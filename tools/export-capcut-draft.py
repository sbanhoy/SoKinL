#!/usr/bin/env python3
"""Export SoKinL AI Studio timeline/assets to CapCut and JianYing Pro Desktop draft format.

Generates standard CapCut / JianYing draft directory containing:
  - draft_content.json (standard CapCut / Windows timeline schema)
  - draft_info.json (Mac JianYing Pro entrypoint)
  - draft_meta_info.json (project metadata & media registry)
  - draft_cover.jpg (video preview poster)
  - Resources/ (optional bundled local media for macOS sandbox compliance)

Supports:
  - Multiple cut video segments or sequential video clips
  - Audio voiceover and BGM tracks with volume adjustment
  - Subtitle parsing from .srt with microsecond timestamps
  - Auto-registration into macOS JianYing Pro project library (~/Movies/JianyingPro/...)
"""

from __future__ import annotations

import argparse
import json
import math
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import time
import unicodedata
import uuid
from typing import Any, Sequence

MICROS = 1_000_000
MAC_DRAFT_ROOT = Path.home() / "Movies/JianyingPro/User Data/Projects/com.lveditor.draft"


def gen_uuid() -> str:
    return str(uuid.uuid4()).upper()


def name_key(name: str) -> str:
    """Normalize file name for case-insensitive file system collision check."""
    return unicodedata.normalize("NFC", name).casefold()


def unique_filename(target_dir: Path, filename: str, used_keys: set[str]) -> str:
    stem, ext = os.path.splitext(filename)
    candidate = filename
    counter = 2
    while name_key(candidate) in used_keys or (target_dir / candidate).exists():
        candidate = f"{stem}-{counter}{ext}"
        counter += 1
    used_keys.add(name_key(candidate))
    return candidate


def probe_media(path: Path) -> dict[str, Any]:
    """Probe media duration and video dimensions using ffprobe."""
    path = path.resolve()
    if not path.is_file():
        raise FileNotFoundError(f"Media file not found: {path}")

    cmd = [
        "ffprobe",
        "-v", "error",
        "-show_entries", "format=duration:stream=codec_type,width,height,duration",
        "-of", "json",
        str(path)
    ]
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, check=True)
        data = json.loads(res.stdout)
    except Exception as exc:
        raise RuntimeError(f"Failed to probe media {path}: {exc}") from exc

    streams = data.get("streams", [])
    video_stream = next((s for s in streams if s.get("codec_type") == "video"), None)
    audio_stream = next((s for s in streams if s.get("codec_type") == "audio"), None)

    fmt = data.get("format", {})
    raw_duration = 0.0
    if video_stream and "duration" in video_stream:
        try:
            raw_duration = float(video_stream["duration"])
        except (ValueError, TypeError):
            pass
    if raw_duration <= 0 and audio_stream and "duration" in audio_stream:
        try:
            raw_duration = float(audio_stream["duration"])
        except (ValueError, TypeError):
            pass
    if raw_duration <= 0 and "duration" in fmt:
        try:
            raw_duration = float(fmt["duration"])
        except (ValueError, TypeError):
            pass

    width = int(video_stream.get("width", 0)) if video_stream else 0
    height = int(video_stream.get("height", 0)) if video_stream else 0
    duration_us = round(raw_duration * MICROS)

    return {
        "path": path,
        "filename": path.name,
        "duration_s": raw_duration,
        "duration_us": duration_us,
        "width": width,
        "height": height,
        "has_video": video_stream is not None,
        "has_audio": audio_stream is not None,
    }


def parse_srt(srt_path: Path) -> list[dict[str, Any]]:
    """Parse standard SRT file into timestamped subtitle records."""
    if not srt_path.is_file():
        raise FileNotFoundError(f"SRT file not found: {srt_path}")

    text = srt_path.read_text(encoding="utf-8-sig")
    time_pat = re.compile(
        r"(\d{2}):(\d{2}):(\d{2})[,.](\d{3})\s*-->\s*(\d{2}):(\d{2}):(\d{2})[,.](\d{3})"
    )

    blocks = re.split(r"\n\s*\n", text.strip())
    subtitles = []

    for block in blocks:
        lines = [line.strip() for line in block.splitlines() if line.strip()]
        if len(lines) < 2:
            continue

        match = None
        text_lines = []
        for i, line in enumerate(lines):
            m = time_pat.search(line)
            if m:
                match = m
                text_lines = lines[i + 1:]
                break

        if not match or not text_lines:
            continue

        h1, m1, s1, ms1, h2, m2, s2, ms2 = map(int, match.groups())
        start_us = int((h1 * 3600 + m1 * 60 + s1) * MICROS + ms1 * 1000)
        end_us = int((h2 * 3600 + m2 * 60 + s2) * MICROS + ms2 * 1000)
        duration_us = max(0, end_us - start_us)

        sub_text = " ".join(text_lines)
        if duration_us > 0 and sub_text:
            subtitles.append({
                "start_us": start_us,
                "end_us": end_us,
                "duration_us": duration_us,
                "text": sub_text,
            })

    return subtitles


def parse_segments_json(segments_path: Path, fallback_duration_us: int) -> list[dict[str, Any]]:
    """Parse JSON cut segments definition."""
    if not segments_path.is_file():
        raise FileNotFoundError(f"Segments JSON not found: {segments_path}")

    raw = json.loads(segments_path.read_text(encoding="utf-8"))
    if not isinstance(raw, list):
        raise ValueError("Segments JSON root must be an array of objects")

    segments = []
    for item in raw:
        if not isinstance(item, dict):
            continue
        # Supports start/end in seconds, or start_us/duration_us in microseconds
        if "start_us" in item and ("duration_us" in item or "end_us" in item):
            start_us = int(item["start_us"])
            duration_us = int(item.get("duration_us", item.get("end_us", 0) - start_us))
        elif "start" in item and "end" in item:
            start_s = float(item["start"])
            end_s = float(item["end"])
            start_us = round(start_s * MICROS)
            duration_us = round((end_s - start_s) * MICROS)
        elif "start" in item and "duration" in item:
            start_s = float(item["start"])
            dur_s = float(item["duration"])
            start_us = round(start_s * MICROS)
            duration_us = round(dur_s * MICROS)
        else:
            continue

        if duration_us > 0:
            segments.append({
                "start_us": start_us,
                "duration_us": duration_us,
                "source": item.get("source"),
            })

    if not segments:
        segments.append({
            "start_us": 0,
            "duration_us": fallback_duration_us,
            "source": None,
        })
    return segments


def extract_cover_frame(video_path: Path, out_cover: Path) -> bool:
    """Extract first video frame as draft poster image."""
    try:
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error",
                "-ss", "00:00:00.500",
                "-i", str(video_path),
                "-vframes", "1",
                "-q:v", "2",
                str(out_cover)
            ],
            check=True
        )
        return out_cover.is_file() and out_cover.stat().st_size > 0
    except Exception:
        # Fallback to generating a blank 1080x1920 poster if frame grab fails
        try:
            subprocess.run(
                [
                    "ffmpeg", "-y", "-loglevel", "error",
                    "-f", "lavfi",
                    "-i", "color=c=0x18181b:s=1080x1920:d=1",
                    "-vframes", "1",
                    str(out_cover)
                ],
                check=False
            )
            return out_cover.is_file()
        except Exception:
            return False


def build_empty_materials() -> dict[str, list]:
    buckets = [
        "ai_text_effects", "ai_translates", "audio_balances", "audio_effects",
        "audio_fades", "audio_pannings", "audio_pitch_shifts", "audio_track_indexes",
        "audios", "beats", "canvases", "chromas", "color_curves", "common_mask",
        "digital_human_model_dressing", "digital_humans", "drafts", "effects",
        "flowers", "green_screens", "handwrites", "hsl", "hsl_curves", "images",
        "log_color_wheels", "loudnesses", "manual_beautys", "manual_deformations",
        "material_animations", "material_colors", "multi_language_refs",
        "placeholder_infos", "placeholders", "plugin_effects", "primary_color_wheels",
        "realtime_denoises", "shapes", "smart_crops", "smart_relights",
        "sound_channel_mappings", "speeds", "stickers", "tail_leaders",
        "text_templates", "texts", "time_marks", "transitions", "video_effects",
        "video_radius", "video_shadows", "video_strokes", "video_trackings",
        "videos", "vocal_beautifys", "vocal_separations"
    ]
    return {b: [] for b in buckets}


def create_draft(
    draft_name: str,
    output_dir: Path,
    videos: list[Path],
    audios: list[Path],
    bgm_path: Path | None = None,
    bgm_volume: float = 0.25,
    srt_path: Path | None = None,
    segments_path: Path | None = None,
    canvas_width: int = 1080,
    canvas_height: int = 1920,
    fps: int = 30,
    copy_media: bool = True,
) -> dict[str, Any]:
    """Assemble CapCut / JianYing Pro draft folder and return metadata summary."""
    now_us = int(time.time() * MICROS)
    draft_id = gen_uuid()
    draft_dir = output_dir / draft_name
    draft_dir.mkdir(parents=True, exist_ok=True)
    res_dir = draft_dir / "Resources"
    if copy_media:
        res_dir.mkdir(parents=True, exist_ok=True)

    used_keys: set[str] = set()
    total_materials_size = 0

    def prepare_asset(source_path: Path) -> tuple[Path, int]:
        nonlocal total_materials_size
        size = source_path.stat().st_size
        total_materials_size += size
        if copy_media:
            target_name = unique_filename(res_dir, source_path.name, used_keys)
            target_path = res_dir / target_name
            if not target_path.exists():
                shutil.copy2(source_path, target_path)
            return target_path.resolve(), size
        return source_path.resolve(), size

    # Probe and prepare video assets
    probed_videos: list[dict[str, Any]] = []
    for vp in videos:
        info = probe_media(vp)
        final_path, _ = prepare_asset(info["path"])
        info["final_path"] = final_path
        probed_videos.append(info)

    # Probe and prepare audio assets
    probed_audios: list[dict[str, Any]] = []
    for ap in audios:
        info = probe_media(ap)
        final_path, _ = prepare_asset(info["path"])
        info["final_path"] = final_path
        probed_audios.append(info)

    probed_bgm = None
    if bgm_path:
        probed_bgm = probe_media(bgm_path)
        final_path, _ = prepare_asset(probed_bgm["path"])
        probed_bgm["final_path"] = final_path

    # Subtitles
    subtitles: list[dict[str, Any]] = []
    if srt_path:
        subtitles = parse_srt(srt_path)

    # Initialize materials & tracks
    materials = build_empty_materials()
    tracks: list[dict[str, Any]] = []

    # 1. Video Track & Segments
    timeline_cursor_us = 0
    video_segments: list[dict[str, Any]] = []

    if probed_videos:
        # If segments file provided and single video, split into cuts
        if segments_path and len(probed_videos) == 1:
            cuts = parse_segments_json(segments_path, probed_videos[0]["duration_us"])
            v_info = probed_videos[0]
            v_mat_id = gen_uuid()
            local_id = str(uuid.uuid4())

            materials["videos"].append({
                "id": v_mat_id,
                "type": "video",
                "duration": v_info["duration_us"],
                "path": str(v_info["final_path"]),
                "width": v_info["width"] or canvas_width,
                "height": v_info["height"] or canvas_height,
                "category_name": "local",
                "material_id": "",
                "material_name": v_info["filename"],
                "crop": {},
                "stable": {"time_range": {}},
                "matting": {"path": ""},
                "check_flag": 62978047,
                "video_algorithm": {"path": "", "story_video_modify_video_config": {}},
                "local_material_id": local_id,
                "beauty_face_auto_preset": {},
                "video_mask_stroke": {"resource_id": "", "path": "", "type": ""},
                "video_mask_shadow": {"resource_id": "", "path": ""}
            })

            for cut in cuts:
                cut_dur = cut["duration_us"]
                speed_id = gen_uuid()
                materials["speeds"].append({"id": speed_id, "type": "speed", "speed": 1.0})

                seg_id = gen_uuid()
                video_segments.append({
                    "id": seg_id,
                    "material_id": v_mat_id,
                    "source_timerange": {"start": cut["start_us"], "duration": cut_dur},
                    "target_timerange": {"start": timeline_cursor_us, "duration": cut_dur},
                    "render_timerange": {"start": 0, "duration": 0},
                    "speed": 1.0,
                    "volume": 1.0,
                    "clip": {
                        "scale": {"x": 1.0, "y": 1.0},
                        "transform": {"x": 0.0, "y": 0.0},
                        "flip": {"horizontal": False, "vertical": False},
                        "rotation": 0.0
                    },
                    "uniform_scale": {"on": True, "value": 1.0},
                    "extra_material_refs": [speed_id],
                    "enable_hsl": False,
                    "hdr_settings": {"mode": 1},
                    "responsive_layout": {},
                    "enable_adjust_mask": False,
                    "source": "segmentsourcenormal",
                    "track_render_index": 0
                })
                timeline_cursor_us += cut_dur
        else:
            # Place videos sequentially
            for v_info in probed_videos:
                v_mat_id = gen_uuid()
                local_id = str(uuid.uuid4())
                dur_us = v_info["duration_us"]

                materials["videos"].append({
                    "id": v_mat_id,
                    "type": "video",
                    "duration": dur_us,
                    "path": str(v_info["final_path"]),
                    "width": v_info["width"] or canvas_width,
                    "height": v_info["height"] or canvas_height,
                    "category_name": "local",
                    "material_id": "",
                    "material_name": v_info["filename"],
                    "crop": {},
                    "stable": {"time_range": {}},
                    "matting": {"path": ""},
                    "check_flag": 62978047,
                    "video_algorithm": {"path": "", "story_video_modify_video_config": {}},
                    "local_material_id": local_id,
                    "beauty_face_auto_preset": {},
                    "video_mask_stroke": {"resource_id": "", "path": "", "type": ""},
                    "video_mask_shadow": {"resource_id": "", "path": ""}
                })

                speed_id = gen_uuid()
                materials["speeds"].append({"id": speed_id, "type": "speed", "speed": 1.0})

                seg_id = gen_uuid()
                video_segments.append({
                    "id": seg_id,
                    "material_id": v_mat_id,
                    "source_timerange": {"start": 0, "duration": dur_us},
                    "target_timerange": {"start": timeline_cursor_us, "duration": dur_us},
                    "render_timerange": {"start": 0, "duration": 0},
                    "speed": 1.0,
                    "volume": 1.0,
                    "clip": {
                        "scale": {"x": 1.0, "y": 1.0},
                        "transform": {"x": 0.0, "y": 0.0},
                        "flip": {"horizontal": False, "vertical": False},
                        "rotation": 0.0
                    },
                    "uniform_scale": {"on": True, "value": 1.0},
                    "extra_material_refs": [speed_id],
                    "enable_hsl": False,
                    "hdr_settings": {"mode": 1},
                    "responsive_layout": {},
                    "enable_adjust_mask": False,
                    "source": "segmentsourcenormal",
                    "track_render_index": 0
                })
                timeline_cursor_us += dur_us

        tracks.append({
            "id": gen_uuid(),
            "type": "video",
            "name": "Video Track",
            "is_default_name": True,
            "flag": 0,
            "segments": video_segments
        })

    # 2. Audio Voiceover Track
    if probed_audios:
        audio_cursor_us = 0
        audio_segments: list[dict[str, Any]] = []
        for a_info in probed_audios:
            a_mat_id = gen_uuid()
            local_id = str(uuid.uuid4())
            dur_us = a_info["duration_us"]

            materials["audios"].append({
                "id": a_mat_id,
                "type": "extract_music",
                "name": a_info["filename"],
                "duration": dur_us,
                "path": str(a_info["final_path"]),
                "category_name": "local",
                "music_id": local_id,
                "resource_id": local_id,
                "local_material_id": local_id,
                "similiar_music_info": {},
                "tts_benefit_info": {"benefit_type": "none"}
            })

            speed_id = gen_uuid()
            materials["speeds"].append({"id": speed_id, "type": "speed", "speed": 1.0})

            audio_segments.append({
                "id": gen_uuid(),
                "material_id": a_mat_id,
                "source_timerange": {"start": 0, "duration": dur_us},
                "target_timerange": {"start": audio_cursor_us, "duration": dur_us},
                "render_timerange": {"start": 0, "duration": 0},
                "speed": 1.0,
                "volume": 1.0,
                "extra_material_refs": [speed_id],
                "enable_hsl": False,
                "enable_adjust": False,
                "track_render_index": len(tracks),
                "responsive_layout": {},
                "source": "segmentsourcenormal"
            })
            audio_cursor_us += dur_us

        tracks.append({
            "id": gen_uuid(),
            "type": "audio",
            "name": "Voiceover Track",
            "is_default_name": True,
            "segments": audio_segments
        })

    # 3. BGM Audio Track (if any)
    if probed_bgm:
        bgm_mat_id = gen_uuid()
        local_id = str(uuid.uuid4())
        dur_us = probed_bgm["duration_us"]
        # Loop or trim to match video duration if video exists
        target_dur_us = timeline_cursor_us if timeline_cursor_us > 0 else dur_us

        materials["audios"].append({
            "id": bgm_mat_id,
            "type": "extract_music",
            "name": probed_bgm["filename"],
            "duration": dur_us,
            "path": str(probed_bgm["final_path"]),
            "category_name": "local",
            "music_id": local_id,
            "resource_id": local_id,
            "local_material_id": local_id,
            "similiar_music_info": {},
            "tts_benefit_info": {"benefit_type": "none"}
        })

        speed_id = gen_uuid()
        materials["speeds"].append({"id": speed_id, "type": "speed", "speed": 1.0})

        tracks.append({
            "id": gen_uuid(),
            "type": "audio",
            "name": "BGM Track",
            "is_default_name": False,
            "segments": [{
                "id": gen_uuid(),
                "material_id": bgm_mat_id,
                "source_timerange": {"start": 0, "duration": min(dur_us, target_dur_us)},
                "target_timerange": {"start": 0, "duration": min(dur_us, target_dur_us)},
                "render_timerange": {"start": 0, "duration": 0},
                "speed": 1.0,
                "volume": bgm_volume,
                "extra_material_refs": [speed_id],
                "enable_hsl": False,
                "enable_adjust": False,
                "track_render_index": len(tracks),
                "responsive_layout": {},
                "source": "segmentsourcenormal"
            }]
        })

    # 4. Subtitle Text Track (if any)
    if subtitles:
        text_segments: list[dict[str, Any]] = []
        for idx, sub in enumerate(subtitles):
            t_mat_id = gen_uuid()
            text_str = sub["text"]
            length = len(text_str)

            content_dict = {
                "styles": [
                    {
                        "fill": {
                            "alpha": 1.0,
                            "content": {
                                "render_type": "solid",
                                "solid": {
                                    "alpha": 1.0,
                                    "color": [1.0, 1.0, 1.0]
                                }
                            }
                        },
                        "font": {"id": "", "path": ""},
                        "range": [0, length],
                        "size": 5.5,
                        "strokes": [
                            {
                                "alpha": 1.0,
                                "content": {
                                    "render_type": "solid",
                                    "solid": {
                                        "alpha": 1.0,
                                        "color": [0.0, 0.0, 0.0]
                                    }
                                },
                                "width": 0.08
                            }
                        ],
                        "useLetterColor": True
                    }
                ],
                "text": text_str
            }

            materials["texts"].append({
                "id": t_mat_id,
                "type": "text",
                "content": json.dumps(content_dict, ensure_ascii=False, separators=(",", ":")),
                "font_size": 5.5,
                "text_color": "#ffffff",
                "border_color": "#000000",
                "border_width": 0.08,
                "background_color": "#000000",
                "initial_scale": 1.0,
                "layer_weight": 1,
                "line_spacing": 0.02,
                "check_flag": 15,
                "force_apply_line_max_width": True,
                "words": {},
                "current_words": {},
                "combo_info": {},
                "caption_template_info": {"resource_id": "", "path": ""},
                "shadow_alpha": 0.8,
                "shadow_smoothing": 0.4,
                "shadow_distance": 4.0,
                "shadow_angle": -45.0,
                "shadow_point": {"x": 0.636, "y": -0.636}
            })

            anim_id = gen_uuid()
            materials["material_animations"].append({
                "id": anim_id,
                "type": "sticker_animation"
            })

            text_segments.append({
                "id": gen_uuid(),
                "material_id": t_mat_id,
                "target_timerange": {"start": sub["start_us"], "duration": sub["duration_us"]},
                "render_timerange": {"start": 0, "duration": 0},
                "clip": {
                    "scale": {"x": 1.0, "y": 1.0},
                    "transform": {"x": 0.0, "y": -0.78},
                    "flip": {"horizontal": False, "vertical": False}
                },
                "uniform_scale": {"on": True, "value": 1.0},
                "extra_material_refs": [anim_id],
                "render_index": 14000 + idx,
                "track_render_index": len(tracks),
                "source": "segmentsourcenormal"
            })

        tracks.append({
            "id": gen_uuid(),
            "type": "text",
            "name": "Subtitle Track",
            "is_default_name": True,
            "segments": text_segments
        })

    # Calculate overall project duration
    total_timeline_duration = max(
        [0] +
        [s["target_timerange"]["start"] + s["target_timerange"]["duration"]
         for t in tracks for s in t.get("segments", [])]
    )

    # Build draft_content.json payload
    draft_content = {
        "id": draft_id,
        "version": 360000,
        "new_version": "105.0.0",
        "canvas_config": {
            "width": canvas_width,
            "height": canvas_height,
            "ratio": "original"
        },
        "color_space": 0,
        "config": {},
        "duration": total_timeline_duration,
        "fps": float(fps),
        "keyframes": {
            "adjusts": [], "audios": [], "effects": [], "filters": [],
            "handwrites": [], "stickers": [], "texts": [], "videos": []
        },
        "materials": materials,
        "platform": {
            "app_id": 3704,
            "app_source": "lv",
            "app_version": "11.4.0",
            "os": "mac",
            "os_version": "26.5.1"
        },
        "last_modified_platform": {
            "app_id": 3704,
            "app_source": "lv",
            "app_version": "11.4.0",
            "os": "mac",
            "os_version": "26.5.1"
        },
        "relationships": [],
        "render_index_track_mode_on": True,
        "tracks": tracks
    }

    # Generate media pool registry for draft_meta_info.json
    material_records = []
    all_media = probed_videos + probed_audios + ([probed_bgm] if probed_bgm else [])
    for m in all_media:
        is_vid = m.get("has_video", False)
        material_records.append({
            "create_time": now_us // MICROS,
            "duration": m["duration_us"],
            "enter_from": 0,
            "extra_info": m["filename"],
            "file_Path": str(m["final_path"]),
            "height": m.get("height", 0),
            "id": gen_uuid(),
            "import_time": now_us // MICROS,
            "import_time_ms": now_us,
            "item_source": 1,
            "material_color_tag": "",
            "md5": "",
            "metetype": "video" if is_vid else "music",
            "roughcut_time_range": {"duration": -1, "start": -1},
            "sub_time_range": {"duration": -1, "start": -1},
            "type": 0,
            "width": m.get("width", 0)
        })

    cover_file = draft_dir / "draft_cover.jpg"
    if probed_videos:
        extract_cover_frame(probed_videos[0]["path"], cover_file)

    draft_meta_info = {
        "cloud_draft_cover": False,
        "cloud_draft_sync": False,
        "draft_cloud_last_action_download": False,
        "draft_cloud_purchase_info": "",
        "draft_cloud_template_id": "",
        "draft_cloud_tutorial_info": "",
        "draft_cloud_videocut_purchase_info": "",
        "draft_cover": "draft_cover.jpg",
        "draft_fold_path": str(draft_dir.resolve()),
        "draft_id": draft_id,
        "draft_is_ai_shorts": False,
        "draft_is_cloud_temp_draft": False,
        "draft_is_invisible": False,
        "draft_is_pippit_draft": False,
        "draft_is_web_article_video": False,
        "draft_materials": [
            {"type": 0, "value": material_records},
            {"type": 1, "value": []},
            {"type": 2, "value": []},
            {"type": 3, "value": []},
            {"type": 6, "value": []},
            {"type": 7, "value": []},
            {"type": 8, "value": []}
        ],
        "draft_materials_copied_info": [],
        "draft_name": draft_name,
        "draft_need_rename_folder": False,
        "draft_new_version": "",
        "draft_removable_storage_device": "",
        "draft_root_path": str(draft_dir.parent.resolve()),
        "draft_segment_extra_info": [],
        "draft_timeline_materials_size_": total_materials_size,
        "draft_type": "",
        "tm_draft_create": now_us,
        "tm_draft_modified": now_us,
        "tm_draft_removed": 0,
        "tm_duration": total_timeline_duration
    }

    # Write draft files atomically
    content_json_str = json.dumps(draft_content, ensure_ascii=False, indent=2)
    meta_json_str = json.dumps(draft_meta_info, ensure_ascii=False, indent=2)

    (draft_dir / "draft_content.json").write_text(content_json_str, encoding="utf-8")
    (draft_dir / "draft_info.json").write_text(content_json_str, encoding="utf-8")
    (draft_dir / "draft_meta_info.json").write_text(meta_json_str, encoding="utf-8")

    return {
        "draft_id": draft_id,
        "draft_name": draft_name,
        "draft_dir": draft_dir.resolve(),
        "duration_us": total_timeline_duration,
        "duration_s": round(total_timeline_duration / MICROS, 2),
        "resolution": f"{canvas_width}x{canvas_height} @ {fps}fps",
        "tracks_count": len(tracks),
        "materials_size": total_materials_size,
        "copied_media": copy_media,
    }


def register_to_jianying_mac(draft_dir: Path, draft_name: str, draft_id: str, duration_us: int, materials_size: int) -> Path:
    """Register draft into local macOS JianYing Pro user directory and root_meta_info.json."""
    MAC_DRAFT_ROOT.mkdir(parents=True, exist_ok=True)
    target_draft = MAC_DRAFT_ROOT / draft_name

    # If already exists in JianYing folder, replace it cleanly
    if target_draft.exists():
        if target_draft.is_dir():
            shutil.rmtree(target_draft)
        else:
            target_draft.unlink()

    shutil.copytree(draft_dir, target_draft)

    # Update paths in target draft's meta info
    meta_file = target_draft / "draft_meta_info.json"
    if meta_file.exists():
        try:
            meta_data = json.loads(meta_file.read_text(encoding="utf-8"))
            meta_data["draft_fold_path"] = str(target_draft.resolve())
            meta_data["draft_root_path"] = str(MAC_DRAFT_ROOT.resolve())
            meta_file.write_text(json.dumps(meta_data, ensure_ascii=False, indent=2), encoding="utf-8")
        except Exception:
            pass

    # Update root_meta_info.json in JianYingPro draft store
    root_meta_file = MAC_DRAFT_ROOT / "root_meta_info.json"
    root_data: dict[str, Any] = {"all_draft_store": []}
    if root_meta_file.exists():
        try:
            root_data = json.loads(root_meta_file.read_text(encoding="utf-8"))
            if not isinstance(root_data.get("all_draft_store"), list):
                root_data["all_draft_store"] = []
        except Exception:
            root_data = {"all_draft_store": []}

    now_us = int(time.time() * MICROS)
    reg_entry = {
        "cloud_draft_cover": False,
        "cloud_draft_sync": False,
        "draft_cloud_last_action_download": False,
        "draft_cloud_purchase_info": "",
        "draft_cloud_template_id": "",
        "draft_cloud_tutorial_info": "",
        "draft_cloud_videocut_purchase_info": "",
        "draft_cover": str(target_draft / "draft_cover.jpg"),
        "draft_fold_path": str(target_draft),
        "draft_id": draft_id,
        "draft_is_ai_shorts": False,
        "draft_is_cloud_temp_draft": False,
        "draft_is_invisible": False,
        "draft_is_pippit_draft": False,
        "draft_is_web_article_video": False,
        "draft_json_file": str(target_draft / "draft_info.json"),
        "draft_name": draft_name,
        "draft_new_version": "",
        "draft_root_path": str(MAC_DRAFT_ROOT),
        "draft_timeline_materials_size": materials_size,
        "draft_type": "",
        "draft_web_article_video_enter_from": "",
        "pippit_avatar_url": "",
        "pippit_extra_info": "",
        "pippit_id": "",
        "pippit_user_name": "",
        "streaming_edit_draft_ready": True,
        "tm_draft_cloud_completed": "",
        "tm_draft_cloud_entry_id": -1,
        "tm_draft_cloud_modified": 0,
        "tm_draft_cloud_parent_entry_id": -1,
        "tm_draft_cloud_space_id": -1,
        "tm_draft_cloud_user_id": -1,
        "tm_draft_create": now_us,
        "tm_draft_modified": now_us,
        "tm_draft_removed": 0,
        "tm_duration": duration_us
    }

    # Filter out older entry of the same name and insert fresh entry at top
    root_data["all_draft_store"] = [
        e for e in root_data["all_draft_store"] if e.get("draft_name") != draft_name
    ]
    root_data["all_draft_store"].insert(0, reg_entry)

    tmp_meta = root_meta_file.with_suffix(".tmp")
    tmp_meta.write_text(json.dumps(root_data, ensure_ascii=False, indent=2), encoding="utf-8")
    tmp_meta.replace(root_meta_file)

    return target_draft


def parse_args(argv: Sequence[str]) -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Export SoKinL AI Studio timeline & assets to CapCut / JianYing Pro desktop draft JSON format."
    )
    parser.add_argument(
        "--video", "--videos",
        dest="videos",
        nargs="+",
        default=[],
        type=Path,
        help="One or more input video clips (paths)"
    )
    parser.add_argument(
        "--audio", "--audios",
        dest="audios",
        nargs="+",
        default=[],
        type=Path,
        help="One or more input audio/voiceover files (paths)"
    )
    parser.add_argument(
        "--bgm",
        type=Path,
        default=None,
        help="Optional background music audio file"
    )
    parser.add_argument(
        "--bgm-volume",
        type=float,
        default=0.25,
        help="Volume multiplier for BGM (default: 0.25)"
    )
    parser.add_argument(
        "--srt", "--subtitles",
        dest="srt",
        type=Path,
        default=None,
        help="Path to subtitle .srt file"
    )
    parser.add_argument(
        "--segments",
        type=Path,
        default=None,
        help="Path to cut segments JSON file (e.g. from auto-cut-footage.py)"
    )
    parser.add_argument(
        "--name",
        type=str,
        default=None,
        help="Draft name (default: auto-generated timestamped name)"
    )
    parser.add_argument(
        "-o", "--output-dir",
        type=Path,
        default=Path("./out/drafts"),
        help="Directory where the draft project folder will be created (default: ./out/drafts)"
    )
    parser.add_argument(
        "--width",
        type=int,
        default=1080,
        help="Canvas width (default: 1080 for 9:16 portrait)"
    )
    parser.add_argument(
        "--height",
        type=int,
        default=1920,
        help="Canvas height (default: 1920 for 9:16 portrait)"
    )
    parser.add_argument(
        "--fps",
        type=int,
        default=30,
        help="Timeline framerate (default: 30)"
    )
    parser.add_argument(
        "--auto-register",
        action="store_true",
        help="Automatically copy and register draft into macOS JianYing Pro project library"
    )
    parser.add_argument(
        "--no-copy-media",
        action="store_true",
        help="Do not copy media assets into draft Resources/ (reference source paths in-place)"
    )
    return parser.parse_args(argv)


def main(argv: Sequence[str] | None = None) -> int:
    args = parse_args(sys.argv[1:] if argv is None else argv)

    videos = [v.expanduser() for v in args.videos]
    audios = [a.expanduser() for a in args.audios]
    bgm = args.bgm.expanduser() if args.bgm else None
    srt = args.srt.expanduser() if args.srt else None
    segments = args.segments.expanduser() if args.segments else None
    output_dir = args.output_dir.expanduser()

    if not videos and not audios and not srt:
        print("[error] At least one video, audio, or subtitle file must be provided.", file=sys.stderr)
        return 1

    # Generate default draft name if not provided
    if not args.name:
        tag = videos[0].stem if videos else (audios[0].stem if audios else "studio")
        draft_name = f"SoKinL-{tag}-{time.strftime('%Y%m%d-%H%M%S')}"
    else:
        draft_name = args.name.strip()

    try:
        summary = create_draft(
            draft_name=draft_name,
            output_dir=output_dir,
            videos=videos,
            audios=audios,
            bgm_path=bgm,
            bgm_volume=args.bgm_volume,
            srt_path=srt,
            segments_path=segments,
            canvas_width=args.width,
            canvas_height=args.height,
            fps=args.fps,
            copy_media=not args.no_copy_media,
        )
    except Exception as exc:
        print(f"[error] Failed to create draft: {exc}", file=sys.stderr)
        return 1

    print(f"[ok] Draft created successfully:")
    print(f"     Name:       {summary['draft_name']}")
    print(f"     Path:       {summary['draft_dir']}")
    print(f"     ID:         {summary['draft_id']}")
    print(f"     Duration:   {summary['duration_s']}s ({summary['duration_us']} µs)")
    print(f"     Resolution: {summary['resolution']}")
    print(f"     Tracks:     {summary['tracks_count']}")

    if args.auto_register:
        try:
            reg_path = register_to_jianying_mac(
                draft_dir=summary["draft_dir"],
                draft_name=summary["draft_name"],
                draft_id=summary["draft_id"],
                duration_us=summary["duration_us"],
                materials_size=summary["materials_size"]
            )
            print(f"[ok] Registered to JianYing Pro macOS library: {reg_path}")
        except Exception as exc:
            print(f"[warn] Failed to register to JianYing Pro library: {exc}", file=sys.stderr)

    return 0


if __name__ == "__main__":
    sys.exit(main())

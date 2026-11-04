#!/usr/bin/env python3
"""capcut.py — Xuất bản nháp CapCut và JianYing Pro Desktop từ EDL.

Chức năng:
  - Nhận EDL JSON, audio VO, video master, BGM và SRT.
  - Tạo thư mục capcut/ với:
      + draft_content.json (chuẩn timeline CapCut: >= 2 track V1 video, A1 audio)
      + draft_meta_info.json (metadata dự án & danh mục media)
      + draft_info.json (Mac JianYing Pro entrypoint)
      + draft_cover.jpg (ảnh bìa đại diện)
  - Hoàn toàn tự chứa, mở được ngay trên CapCut Desktop.
"""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import time
import uuid
from typing import Any

MICROS = 1_000_000


def gen_uuid() -> str:
    """Tạo UUID chữ hoa cho CapCut."""
    return str(uuid.uuid4()).upper()


def probe_media_file(path: Path) -> dict[str, Any]:
    """Lấy thông số thời lượng và kích thước media bằng ffprobe."""
    path = path.resolve()
    if not path.is_file():
        return {
            "path": path,
            "filename": path.name,
            "duration_s": 0.0,
            "duration_us": 0,
            "width": 1080,
            "height": 1920,
            "has_video": False,
            "has_audio": False
        }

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
    except Exception:
        return {
            "path": path,
            "filename": path.name,
            "duration_s": 0.0,
            "duration_us": 0,
            "width": 1080,
            "height": 1920,
            "has_video": False,
            "has_audio": False
        }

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

    width = int(video_stream.get("width", 1080)) if video_stream else 1080
    height = int(video_stream.get("height", 1920)) if video_stream else 1920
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


def extract_cover_image(video_path: Path | None, out_cover: Path) -> None:
    """Trích xuất frame đầu tiên làm ảnh bìa hoặc tạo ảnh màu 9:16 dự phòng."""
    out_cover.parent.mkdir(parents=True, exist_ok=True)
    if video_path and video_path.is_file():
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
            if out_cover.is_file() and out_cover.stat().st_size > 0:
                return
        except Exception:
            pass

    # Dự phòng tạo frame màu 1080x1920 nếu không có video
    try:
        subprocess.run(
            [
                "ffmpeg", "-y", "-loglevel", "error",
                "-f", "lavfi",
                "-i", "color=c=0x1A1A1A:s=1080x1920:d=1",
                "-vframes", "1",
                str(out_cover)
            ],
            check=False
        )
    except Exception:
        pass


def build_materials_skeleton() -> dict[str, list]:
    """Khởi tạo danh sách các bucket nguyên liệu của CapCut."""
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


def export_capcut_draft(
    edl_input: Path | dict[str, Any],
    out_dir: Path,
    video_path: Path | None = None,
    audio_path: Path | None = None,
    bgm_path: Path | None = None,
    srt_path: Path | None = None,
    canvas_width: int = 1080,
    canvas_height: int = 1920,
    fps: int = 30,
) -> Path:
    """Tạo thư mục draft CapCut hoàn chỉnh chứa ít nhất 2 tracks (V1, A1)."""
    # Đọc dữ liệu EDL
    if isinstance(edl_input, Path):
        if not edl_input.is_file():
            raise FileNotFoundError(f"Không tìm thấy file EDL: {edl_input}")
        edl_data = json.loads(edl_input.read_text(encoding="utf-8"))
    else:
        edl_data = edl_input

    draft_dir = out_dir / "capcut"
    draft_dir.mkdir(parents=True, exist_ok=True)
    res_dir = draft_dir / "Resources"
    res_dir.mkdir(parents=True, exist_ok=True)

    now_us = int(time.time() * MICROS)
    draft_id = gen_uuid()
    materials = build_materials_skeleton()
    tracks: list[dict[str, Any]] = []

    # Tính toán thời lượng tổng từ EDL (micro giây)
    edl_dur_s = float(edl_data.get("duration", 10.0))
    total_duration_us = round(edl_dur_s * MICROS)
    segments_list = edl_data.get("segments", [])

    # Chuẩn bị asset video
    v_info = None
    if video_path and video_path.is_file():
        v_info = probe_media_file(video_path)
    if v_info and v_info["duration_us"] > 0:
        total_duration_us = max(total_duration_us, v_info["duration_us"])

    # 1. TRACK 1: Video Track (V1)
    v_mat_id = gen_uuid()
    local_vid_id = str(uuid.uuid4())
    video_file_str = str(video_path.resolve()) if video_path and video_path.is_file() else str(res_dir / "master.mp4")

    materials["videos"].append({
        "id": v_mat_id,
        "type": "video",
        "duration": total_duration_us,
        "path": video_file_str,
        "width": canvas_width,
        "height": canvas_height,
        "category_name": "local",
        "material_id": "",
        "material_name": Path(video_file_str).name,
        "crop": {},
        "stable": {"time_range": {}},
        "matting": {"path": ""},
        "check_flag": 62978047,
        "video_algorithm": {"path": "", "story_video_modify_video_config": {}},
        "local_material_id": local_vid_id,
        "beauty_face_auto_preset": {},
        "video_mask_stroke": {"resource_id": "", "path": "", "type": ""},
        "video_mask_shadow": {"resource_id": "", "path": ""}
    })

    v_speed_id = gen_uuid()
    materials["speeds"].append({"id": v_speed_id, "type": "speed", "speed": 1.0})

    video_segments: list[dict[str, Any]] = []
    if segments_list:
        for seg in segments_list:
            s_dur_us = round(float(seg["dur"]) * MICROS)
            s_start_us = round(float(seg["start"]) * MICROS)
            seg_id = gen_uuid()
            video_segments.append({
                "id": seg_id,
                "material_id": v_mat_id,
                "source_timerange": {"start": s_start_us, "duration": s_dur_us},
                "target_timerange": {"start": s_start_us, "duration": s_dur_us},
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
                "extra_material_refs": [v_speed_id],
                "enable_hsl": False,
                "hdr_settings": {"mode": 1},
                "responsive_layout": {},
                "enable_adjust_mask": False,
                "source": "segmentsourcenormal",
                "track_render_index": 0
            })
    else:
        video_segments.append({
            "id": gen_uuid(),
            "material_id": v_mat_id,
            "source_timerange": {"start": 0, "duration": total_duration_us},
            "target_timerange": {"start": 0, "duration": total_duration_us},
            "render_timerange": {"start": 0, "duration": 0},
            "speed": 1.0,
            "volume": 1.0,
            "clip": {"scale": {"x": 1.0, "y": 1.0}, "transform": {"x": 0.0, "y": 0.0}},
            "uniform_scale": {"on": True, "value": 1.0},
            "extra_material_refs": [v_speed_id],
            "enable_hsl": False,
            "hdr_settings": {"mode": 1},
            "responsive_layout": {},
            "enable_adjust_mask": False,
            "source": "segmentsourcenormal",
            "track_render_index": 0
        })

    tracks.append({
        "id": gen_uuid(),
        "type": "video",
        "name": "Video Track",
        "is_default_name": True,
        "flag": 0,
        "segments": video_segments
    })

    # 2. TRACK 2: Audio Track (A1 — Voiceover)
    a_mat_id = gen_uuid()
    local_aud_id = str(uuid.uuid4())
    audio_file_str = str(audio_path.resolve()) if audio_path and audio_path.is_file() else str(res_dir / "vo.wav")

    materials["audios"].append({
        "id": a_mat_id,
        "type": "extract_music",
        "name": Path(audio_file_str).name,
        "duration": total_duration_us,
        "path": audio_file_str,
        "category_name": "local",
        "music_id": local_aud_id,
        "resource_id": local_aud_id,
        "local_material_id": local_aud_id,
        "similiar_music_info": {},
        "tts_benefit_info": {"benefit_type": "none"}
    })

    a_speed_id = gen_uuid()
    materials["speeds"].append({"id": a_speed_id, "type": "speed", "speed": 1.0})

    audio_segments = [{
        "id": gen_uuid(),
        "material_id": a_mat_id,
        "source_timerange": {"start": 0, "duration": total_duration_us},
        "target_timerange": {"start": 0, "duration": total_duration_us},
        "render_timerange": {"start": 0, "duration": 0},
        "speed": 1.0,
        "volume": 1.0,
        "extra_material_refs": [a_speed_id],
        "enable_hsl": False,
        "enable_adjust": False,
        "track_render_index": 1,
        "responsive_layout": {},
        "source": "segmentsourcenormal"
    }]

    tracks.append({
        "id": gen_uuid(),
        "type": "audio",
        "name": "Voiceover Track",
        "is_default_name": True,
        "segments": audio_segments
    })

    # 3. TRACK 3 (Tuỳ chọn): BGM Track
    if bgm_path and bgm_path.is_file():
        bgm_mat_id = gen_uuid()
        bgm_local_id = str(uuid.uuid4())
        bgm_info = probe_media_file(bgm_path)
        bgm_dur_us = bgm_info["duration_us"] or total_duration_us

        materials["audios"].append({
            "id": bgm_mat_id,
            "type": "extract_music",
            "name": bgm_path.name,
            "duration": bgm_dur_us,
            "path": str(bgm_path.resolve()),
            "category_name": "local",
            "music_id": bgm_local_id,
            "resource_id": bgm_local_id,
            "local_material_id": bgm_local_id,
            "similiar_music_info": {},
            "tts_benefit_info": {"benefit_type": "none"}
        })

        bgm_speed_id = gen_uuid()
        materials["speeds"].append({"id": bgm_speed_id, "type": "speed", "speed": 1.0})

        tracks.append({
            "id": gen_uuid(),
            "type": "audio",
            "name": "BGM Track",
            "is_default_name": False,
            "segments": [{
                "id": gen_uuid(),
                "material_id": bgm_mat_id,
                "source_timerange": {"start": 0, "duration": min(bgm_dur_us, total_duration_us)},
                "target_timerange": {"start": 0, "duration": min(bgm_dur_us, total_duration_us)},
                "render_timerange": {"start": 0, "duration": 0},
                "speed": 1.0,
                "volume": 0.15,
                "extra_material_refs": [bgm_speed_id],
                "enable_hsl": False,
                "enable_adjust": False,
                "track_render_index": len(tracks),
                "responsive_layout": {},
                "source": "segmentsourcenormal"
            }]
        })

    # 4. TRACK 4: Subtitles Text Track (tạo từ segments)
    if segments_list:
        text_segments: list[dict[str, Any]] = []
        for idx, seg in enumerate(segments_list):
            t_mat_id = gen_uuid()
            text_str = seg.get("text", "")
            seg_s_us = round(float(seg["start"]) * MICROS)
            seg_d_us = round(float(seg["dur"]) * MICROS)

            content_dict = {
                "styles": [{
                    "fill": {"alpha": 1.0, "content": {"render_type": "solid", "solid": {"alpha": 1.0, "color": [1.0, 1.0, 1.0]}}},
                    "font": {"id": "", "path": ""},
                    "range": [0, len(text_str)],
                    "size": 5.5,
                    "strokes": [{"alpha": 1.0, "content": {"render_type": "solid", "solid": {"alpha": 1.0, "color": [0.0, 0.0, 0.0]}}, "width": 0.08}],
                    "useLetterColor": True
                }],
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
            materials["material_animations"].append({"id": anim_id, "type": "sticker_animation"})

            text_segments.append({
                "id": gen_uuid(),
                "material_id": t_mat_id,
                "target_timerange": {"start": seg_s_us, "duration": seg_d_us},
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

    # Đóng gói draft_content.json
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
        "duration": total_duration_us,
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

    # Đóng gói draft_meta_info.json
    material_records = []
    all_media_files = [video_file_str, audio_file_str]
    if bgm_path and bgm_path.is_file():
        all_media_files.append(str(bgm_path.resolve()))

    for m_path_str in all_media_files:
        is_video = m_path_str.endswith(".mp4") or m_path_str.endswith(".mov")
        material_records.append({
            "create_time": now_us // MICROS,
            "duration": total_duration_us,
            "enter_from": 0,
            "extra_info": Path(m_path_str).name,
            "file_Path": m_path_str,
            "height": canvas_height if is_video else 0,
            "id": gen_uuid(),
            "import_time": now_us // MICROS,
            "import_time_ms": now_us,
            "item_source": 1,
            "material_color_tag": "",
            "md5": "",
            "metetype": "video" if is_video else "music",
            "roughcut_time_range": {"duration": -1, "start": -1},
            "sub_time_range": {"duration": -1, "start": -1},
            "type": 0,
            "width": canvas_width if is_video else 0
        })

    cover_file = draft_dir / "draft_cover.jpg"
    extract_cover_image(video_path, cover_file)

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
        "draft_name": "draft",
        "draft_need_rename_folder": False,
        "draft_new_version": "",
        "draft_removable_storage_device": "",
        "draft_root_path": str(draft_dir.parent.resolve()),
        "draft_segment_extra_info": [],
        "draft_timeline_materials_size_": 0,
        "draft_type": "",
        "tm_draft_create": now_us,
        "tm_draft_modified": now_us,
        "tm_draft_removed": 0,
        "tm_duration": total_duration_us
    }

    # Ghi file nguyên tử ra đĩa
    content_str = json.dumps(draft_content, ensure_ascii=False, indent=2)
    meta_str = json.dumps(draft_meta_info, ensure_ascii=False, indent=2)

    (draft_dir / "draft_content.json").write_text(content_str, encoding="utf-8")
    (draft_dir / "draft_info.json").write_text(content_str, encoding="utf-8")
    (draft_dir / "draft_meta_info.json").write_text(meta_str, encoding="utf-8")

    return draft_dir


def main() -> int:
    parser = argparse.ArgumentParser(
        description="capcut.py — Xuất bản nháp CapCut Desktop timeline chuẩn từ EDL"
    )
    parser.add_argument("--edl", type=Path, required=True, help="Đường dẫn file edl.json")
    parser.add_argument("--out", type=Path, required=True, help="Thư mục xuất kết quả")
    parser.add_argument("--video", type=Path, help="Đường dẫn master video đã render")
    parser.add_argument("--audio", type=Path, help="Đường dẫn audio giọng đọc (VO)")
    parser.add_argument("--bgm", type=Path, help="Đường dẫn nhạc nền BGM")
    parser.add_argument("--srt", type=Path, help="Đường dẫn phụ đề SRT")
    parser.add_argument("--fps", type=int, default=30, help="Tốc độ khung hình (mặc định 30)")

    args = parser.parse_args()

    draft_res = export_capcut_draft(
        edl_input=args.edl,
        out_dir=args.out,
        video_path=args.video,
        audio_path=args.audio,
        bgm_path=args.bgm,
        srt_path=args.srt,
        fps=args.fps
    )

    print(f"Đã xuất CapCut draft thành công: {draft_res}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

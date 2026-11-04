# tools/ — local ffmpeg shim (machine workaround)

This machine's Homebrew ffmpeg 8.1.1 links against **libx265 ABI 216**, but
`/opt/homebrew/opt/x265` now only ships ABI 217 (x265 4.3), so a plain
`ffmpeg`/`ffprobe` invocation dies at startup with
`Library not loaded: /opt/homebrew/opt/x265/lib/libx265.216.dylib`.

`bin/ffmpeg` and `bin/ffprobe` are thin wrappers that export
`DYLD_LIBRARY_PATH=tools/lib` and exec the real Homebrew binaries.
`lib/libx265.216.dylib` is a symlink to PyAV's bundled ABI-216 library
(`/opt/homebrew/lib/python3.11/site-packages/av/.dylibs/libx265.216.dylib`),
which is the same soname ffmpeg was built against.

Use them by putting `scripts-local/tools/bin` in front of `PATH` for any pipeline step:

```bash
export PATH="$PWD/scripts-local/tools/bin:$PATH"
ffprobe -v error -show_entries format=duration assets/audio/music/bgm-raw.mp3
```

`scripts-local/make-music.py` already calls these wrappers directly, so the audio
generator works without any shell setup. Remove this folder once Homebrew's ffmpeg
is rebuilt against x265 4.3 (`brew reinstall ffmpeg`).

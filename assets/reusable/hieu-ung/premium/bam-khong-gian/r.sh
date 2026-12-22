#!/bin/zsh
exec uv run -q --no-project --python 3.11 --with pycolmap --with numpy --with scipy --with opencv-python-headless --with pillow python "$@"

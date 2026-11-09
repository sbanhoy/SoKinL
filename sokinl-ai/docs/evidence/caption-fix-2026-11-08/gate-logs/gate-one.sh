#!/bin/bash
cd "/Users/luongthanhvanlong/VScode/Content Creater"
tag="$1"; kit="$2"
node tools/kit-style-contrast.mjs --only "$kit" --both-styles > "tmp/caption-fix/gate/${tag}__${kit}.log" 2>&1
echo "done $tag $kit"

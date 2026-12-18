#!/bin/sh
# build แล้ว push ตัวเว็บที่ build แล้วขึ้น branch gh-pages (GitHub Pages ใช้ branch นี้)
# ใช้โดเมน gh.natthaya.online (ไฟล์ public/CNAME) จึง build ด้วย base "/"
set -e
cd "$(dirname "$0")/.."
BASE_PATH="${BASE_PATH:-/}" npx vite build
cd dist
touch .nojekyll
git init -q -b gh-pages
git add -A
git commit -q -m "deploy $(date '+%Y-%m-%d %H:%M')"
git push -q -f "$(git -C .. remote get-url origin)" gh-pages
rm -rf .git
echo "อัปเดตแล้ว https://gh.natthaya.online/ (รอ 1-2 นาที)"

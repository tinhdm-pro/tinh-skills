#!/usr/bin/env bash
# Dong bo plugin `watch` trong cho tinh-plugins theo ban moi nhat cua
# bradautomates/claude-video (MIT). Chay tay: bash scripts/dong-bo-watch.sh
# Hoac de cron goi dinh ky (xem README). Push thang len nhanh main.
set -uo pipefail

REPO_DIR="$(cd "$(dirname "$0")/.." && pwd)"
UP_DIR="$(mktemp -d)"
trap 'rm -rf "$UP_DIR"' EXIT

git clone --depth 1 https://github.com/bradautomates/claude-video.git "$UP_DIR/up" >/dev/null 2>&1 \
  || { echo "LOI: khong clone duoc upstream bradautomates/claude-video"; exit 1; }

NEW_VER=$(python3 -c "import json;print(json.load(open('$UP_DIR/up/.claude-plugin/plugin.json'))['version'])")
CUR_VER=$(python3 -c "import json;print(json.load(open('$REPO_DIR/plugins/watch/.claude-plugin/plugin.json'))['version'])")
echo "upstream=$NEW_VER  dang co=$CUR_VER"

if [ "$NEW_VER" = "$CUR_VER" ]; then
  echo "Da la ban moi nhat ($CUR_VER), khong can dong bo."
  exit 0
fi

P="$REPO_DIR/plugins/watch"
rm -rf "$P/skills" "$P/hooks"
mkdir -p "$P/skills" "$P/.claude-plugin"
cp -a "$UP_DIR/up/skills/watch" "$P/skills/watch"
rm -f "$P/skills/watch/scripts/build-skill.sh" "$P/skills/watch/.gitattributes" "$P/skills/watch/.skillignore"
cp -a "$UP_DIR/up/hooks" "$P/hooks"
cp -a "$UP_DIR/up/LICENSE" "$P/LICENSE"
cp -a "$UP_DIR/up/.claude-plugin/plugin.json" "$P/.claude-plugin/plugin.json"

# cap nhat dong "Ban vendor v<ver>" trong README goc
python3 - "$REPO_DIR/README.md" "$NEW_VER" <<'PY'
import re, sys
path, ver = sys.argv[1], sys.argv[2]
s = open(path, encoding='utf-8').read()
s2 = re.sub(r'B.n vendor v[\d.]+', 'Bản vendor v' + ver, s)
if s2 != s:
    open(path, 'w', encoding='utf-8').write(s2)
PY

cd "$REPO_DIR" || exit 1
git add -A
git -c user.name="tinh-bot" -c user.email="tinh-bot@users.noreply.github.com" \
    commit -m "dong bo watch len v$NEW_VER tu bradautomates/claude-video" >/dev/null || true
git push origin main
echo "DA DAY watch v$NEW_VER len tinh-skills"

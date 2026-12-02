#!/usr/bin/env bash
# 同步上游 AIHOT 引擎，保留本站的财经行业包。
#
# 用法：
#   scripts/sync-upstream.sh --check    只看上游改了什么，不动工作区
#   scripts/sync-upstream.sh            真正合并（要求工作区干净）
#
# 文件归属（这是合并时唯一要记住的规则）：
#   site/、industry/        本站所有：站名、文案、分类、标签、主题、信源、提示词、门槛、品牌。
#                           冲突时保留本站（git checkout --ours <路径>），
#                           但上游若给 site.ts 加了新的必填字段或新的配置机制，要手动补进来，
#                           typecheck 会指出缺什么。
#   tests/、apps/web/tests/  也已经是本站资产：夹具里的分类、标签、实体都换成了财经行业。
#                           冲突时保留本站；上游新增的测试文件整套取上游，但要在本站行业上重跑，
#                           把示例行业的数据换掉（docs/customize.md 的做法）。
#   apps/ packages/ scripts/ database/ modules/ docs/ deploy/ Dockerfile docker-compose.yml
#                           引擎：取上游（git checkout --theirs <路径>）。
#   industry/english.ts     跟 CATEGORIES 的 key 强绑定，上游加类别时两边都要改，
#                           冲突后按新 key 补齐英文名，跑 tests/industry-english.standalone.test.ts。
#
# 合并完成、typecheck 通过后再提交，并打一个基线 tag：
#   git tag -f "upstream-merged-$(date +%Y%m%d)"
set -euo pipefail

cd "$(git rev-parse --show-toplevel)"

if ! git remote get-url upstream >/dev/null 2>&1; then
  echo "缺少 upstream remote。先运行："
  echo "  git remote add upstream https://github.com/KKKKhazix/AIHOT.git"
  exit 1
fi

if [ "${1:-}" != "--check" ] && [ -n "$(git status --porcelain)" ]; then
  echo "工作区不干净。先提交或 stash，再同步："
  git status --short
  exit 1
fi

echo "== 拉取上游 =="
git fetch upstream --prune --tags

BASE="$(git merge-base HEAD upstream/main)"
echo
echo "== 上游新增的提交 =="
git --no-pager log --oneline "$BASE..upstream/main" | head -40
COUNT="$(git rev-list --count "$BASE..upstream/main")"
echo "（共 $COUNT 个提交）"

echo
echo "== 上游改了哪些文件 =="
CHANGED="$(git --no-pager diff --name-only "$BASE..upstream/main")"
if [ -z "$CHANGED" ]; then
  echo "（上游没有新改动）"
  exit 0
fi
echo "$CHANGED" | head -60
echo "（共 $(echo "$CHANGED" | wc -l | tr -d ' ') 个文件）"

OURS_RE='^(site/|industry/|tests/|apps/web/tests/)'
OURS="$(echo "$CHANGED" | grep -E "$OURS_RE" || true)"
ENGINE="$(echo "$CHANGED" | grep -vE "$OURS_RE" || true)"
echo
echo "-- 本站资产（合并时留住我们的版本：site/ industry/ tests/）--"
[ -n "$OURS" ] && echo "$OURS" || echo "（无）"
echo
echo "-- 引擎（直接取上游）--"
[ -n "$ENGINE" ] && echo "$ENGINE" | head -40 || echo "（无）"

if [ "${1:-}" = "--check" ]; then
  echo
  echo "只检查，不做合并。上面出现本站资产的改动时，合并后要逐个人工确认。"
  exit 0
fi

echo
echo "== 合并 upstream/main =="
if ! git merge --no-edit upstream/main; then
  echo
  echo "有冲突。按下面的顺序处理："
  echo "  1) 冲突在 apps/ packages/ scripts/ database/ tests/ docs/ deploy/："
  echo "       git checkout --theirs -- <路径> && git add <路径>"
  echo "  2) 冲突在 site/ industry/："
  echo "       git checkout --ours -- <路径> && git add <路径>"
  echo "     然后打开文件，把上游新加的字段或机制补进我们的版本（typecheck 会提示缺什么）。"
  echo "  3) 冲突在 site/site.ts：先 --ours，再对照上游 diff 补新增字段："
  echo "       git --no-pager diff $BASE..upstream/main -- site/site.ts"
  echo "  4) 处理完：git add -A && git commit --no-edit"
  echo
  echo "全部解决后再跑：npm run typecheck && npm run test:standalone"
  exit 1
fi

echo
echo "合并完成。下一步："
echo "  npm run typecheck"
echo "  npm run test:standalone"
echo "  git tag -f \"upstream-merged-$(date +%Y%m%d)\""
echo "  docker compose up -d --build"

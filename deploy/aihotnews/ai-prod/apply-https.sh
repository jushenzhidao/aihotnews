#!/usr/bin/env bash
# 给 caijing.1task.cn 签证书、投 :443 vhost 并验证。
# 前置条件：A 记录 caijing.1task.cn -> 210.121.44.245 已经生效（权威 NS 即刻，公共解析几分钟）。
# 在 ai-prod 上以 root 运行；脚本可重复执行（--force 重签）。
set -euo pipefail

HOST=caijing.1task.cn
IP=210.121.44.245
WEBROOT=/www/wwwroot/acme
CERTDIR="/www/server/panel/vhost/cert/$HOST"
NGINX=/www/server/nginx/sbin/nginx
VHOSTDIR=/www/server/panel/vhost/nginx
PENDING=/opt/aihotnews/caijing.1task.cn-ssl.conf.pending

echo "== DNS 预检（任一解析器命中即继续）=="
ok=0
for ns in dns13.hichina.com 223.5.5.5 8.8.8.8; do
  got="$(dig +short "$HOST" @"$ns" 2>/dev/null | grep -E '^[0-9.]+$' | tail -1 || true)"
  echo "  $ns -> ${got:-<空>}"
  [ "$got" = "$IP" ] && ok=1
done
if [ "$ok" != 1 ]; then
  echo "DNS 还没指向 $IP；先加 A 记录再跑本脚本"
  exit 1
fi

echo "== 签发证书 =="
/root/.acme.sh/acme.sh --issue -d "$HOST" --webroot "$WEBROOT" --keylength 2048 --force

mkdir -p "$CERTDIR"
/root/.acme.sh/acme.sh --install-cert -d "$HOST" \
  --key-file "$CERTDIR/privkey.pem" \
  --fullchain-file "$CERTDIR/fullchain.pem" \
  --reloadcmd "$NGINX -s reload"

echo "== 投 :443 vhost =="
install -m 644 "$PENDING" "$VHOSTDIR/$HOST-ssl.conf"

# nginx -t 与 reload 必须分两行：set -e 对 AND-OR 列表的首命令不生效，失败会被吞掉
$NGINX -t
$NGINX -s reload
sleep 2

echo "== 验证 =="
fail=0
check() { local label="$1" want="$2" got="$3"; echo "  $label -> $got（期望 $want）"; [ "$got" = "$want" ] || fail=1; }
check "https /" 200 "$(curl -s -o /dev/null -w '%{http_code}' --resolve "$HOST:443:127.0.0.1" "https://$HOST/")"
check "https /feed.xml" 200 "$(curl -s -o /dev/null -w '%{http_code}' --resolve "$HOST:443:127.0.0.1" "https://$HOST/feed.xml")"
check "http 301" 301 "$(curl -s -o /dev/null -w '%{http_code}' -H "Host: $HOST" http://127.0.0.1/)"
check "证书链" 0 "$(curl -s -o /dev/null -w '%{ssl_verify_result}' --resolve "$HOST:443:$IP" "https://$HOST/")"

if [ "$fail" = 0 ]; then echo "✅ 全部通过"; else echo "❌ 有断言失败"; exit 1; fi

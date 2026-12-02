# 财经热点（aihotnews）· ai-prod

| 项 | 值 |
|---|---|
| 机器 | ai-prod（210.121.44.245，x86_64） |
| 服务目录 | `/opt/aihotnews/` |
| 镜像 | `ghcr.io/jushenzhidao/aihotnews:0.1.3`（由 GitHub Release 产出，钉版本） |
| 容器 | db / setup（迁移+导入信源，跑完退出）/ api / worker / web |
| 宿主端口 | `127.0.0.1:39700`（只绑回环，公网走宿主机 nginx） |
| 公网入口 | `https://caijing.1task.cn`（:80 一律 301） |
| 日志 | `/www/wwwlogs/caijing.1task.cn.log`、`.error.log` |

## 文件

| 文件 | 作用 |
|---|---|
| `docker-compose.yml` | 编排；镜像钉版本，不构建、不用 latest |
| `nginx/caijing.1task.cn.conf` | :80 vhost，ACME 验证 + 301 |
| `nginx/caijing.1task.cn-ssl.conf` | :443 vhost，反代 39700 |
| `apply-https.sh` | DNS 就绪后签证书、投 :443、跑验证矩阵 |

`.env` 只在服务器上（`/opt/aihotnews/.env`，600），不入库。包含 `POSTGRES_PASSWORD`、
`ADMIN_PASSWORD`、`SESSION_SECRET`、`IMG_PROXY_SIGN_SECRET`、`LLM_*`。

## 首次部署

```bash
mkdir -p /opt/aihotnews && cd /opt/aihotnews
# 上传 docker-compose.yml 与 .env（chmod 600）
docker compose up -d          # 首次 db 会 initdb 并重启，setup 可能因此失败一次；再跑一次即可
docker compose ps             # 五个服务：db/api/web/worker 常驻，setup 应为 Exited (0)
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:39700/
```

> 首次 `docker compose up -d` 时，`db` 容器在 initdb 后会重启一次；`setup` 若正好在重启中间连接，
> 会得到 `ECONNREFUSED`。等 `db` healthy 后重跑 `docker compose up -d` 即可。

## 域名与证书

1. A 记录：`caijing.1task.cn -> 210.121.44.245`（阿里云 DNS，TTL 600）。权威 NS 即刻生效。
2. 证书：`./apply-https.sh`（acme.sh，webroot `/www/wwwroot/acme`，签发后 `install-cert` 到
   `/www/server/panel/vhost/cert/caijing.1task.cn/`，并把 `*-ssl.conf.pending` 投到 vhost 目录）。

## 更新

```bash
cd /opt/aihotnews
sed -i 's#aihotnews:[0-9.]*#aihotnews:0.1.3#' docker-compose.yml   # 或直接编辑
docker compose pull && docker compose up -d
docker compose exec -T db psql -U aihot -d aihot -c 'select count(*) from sources;'
```

回滚：把镜像 tag 改回上一版，`docker compose up -d`。数据库迁移是向前的，回滚镜像不回滚 schema。

## 运维要点

- 模型调用开关在 `.env`：`MODEL_CALLS_ENABLED`。没有 LLM key 时保持 `false`，只采集不分析。
  补 key 后改成 `true` 并 `docker compose up -d`。
- 采集开关 `COLLECT_ENABLED=true`；单源频率在后台“信源”里调。
- 容器时区统一 `Asia/Shanghai`，日报 07:30 按北京时间排。
- **`NODE_OPTIONS=--no-network-family-autoselection` 不能删**：ai-prod 没有 IPv6 出口，而
  央行、统计局、东方财富等站点的 DNS 同时返回 A/AAAA。Node 默认的双栈自动选择会挂在 IPv6 上
  直到 connect timeout（表现为 `fetch failed` / `UND_ERR_CONNECT_TIMEOUT`，17 个源里挂 3 个）。
  关掉自动选择后按解析顺序走 IPv4，17/17 全部抓取成功（实测 15/15/93 条）。
- `web` 只绑 `127.0.0.1:39700`；不要改成 `0.0.0.0`，公网入口一律走宿主机 nginx。
- worker 的 `stop_grace_period` 是 515s：`docker compose down` 会等它把备份和付费调用排完。

<a href="https://xkcd.com/949/"><img src="http://imgs.xkcd.com/comics/file_transfer.png" alt="XKCD 949" width="30%" align="right" /></a> <img src="public/images/wordmark.png" alt="fileTransfer 字标" width="50%" /> <h3>在你的浏览器中直接点对点传输文件</h3>

_本项目基于 [Alex Kern](https://kern.io) 与 [Neeraj Baid](https://github.com/neerajbaid) 创建的 FilePizza 改造而来。_

借助 [WebRTC](http://www.webrtc.org)，fileTransfer 省去了其他网页文件分享服务必需的「先上传到服务器」环节。由于文件数据从不经过中间服务器存储或转发，传输既快速又私密、安全。

上游项目的托管实例见 [file.pizza](https://file.pizza)。

## fileTransfer 相对上游的定制说明

- 品牌更名为 `fileTransfer`，并更换了图标、字标与首页插画。
- 新增上传 / 下载实时速度、近 5 分钟网速曲线、累计总流量与峰值展示，单位按 B / KB / MB / GB / TB 自适应。
- 将检测拆分为「当前网络检测」与「中继网络检测」，并在选好上传文件后提供「内置 / 自定义」中继与信令服务选择。
- **数据面硬约束**：`/api/ice` 只下发 `stun:` 地址，绝不下发 `turn:`；文件字节流只在双方浏览器之间端到端直连，不会经过任何中继服务器转发。TURN 仅出现在「中继网络检测」的状态探测中，不承载文件数据。
- 定制逻辑集中放在 `custom/` 目录，对上游文件的改动尽量用 `fileTransfer:begin` / `fileTransfer:end` 标记包裹，被替换的上游原件备份在 `custom/upstream-original/`。同步上游时请参照 [CUSTOM.md](CUSTOM.md)。

## FilePizza v2 的新特性

- 全新的界面，支持深色模式，基于现代浏览器技术构建。
- 兼容大多数移动浏览器，包括 Mobile Safari。
- 传输直接在上传方与下载方浏览器之间进行（WebRTC，不使用 WebTorrent），握手更快。
- 上传方可以实时监控传输进度并随时停止。
- 更完善的安全与合规措施：密码保护与违规举报。
- 支持一次上传多个文件，下载方以 zip 形式接收。
- 借助 Service Worker 实现流式下载。
- 通过 Redis 在进程外存储服务器状态。
- 提供用于终端收发的[命令行客户端](#command-line-client)。

## 开发

需要 [Node.js](https://nodejs.org/) 24 或更高版本（CI 与 Docker 镜像使用 26）以及 [pnpm](https://pnpm.io/)。

```
$ git clone https://github.com/kern/filepizza.git
$ pnpm install
$ pnpm dev        # development server on http://localhost:3000
$ pnpm build      # production build into .output/
$ pnpm start      # run the production build
```

在提交 Pull Request 之前，请运行 `pnpm lint:check`、`pnpm format:check`、`pnpm type:check`、`pnpm test:coverage` 与 `pnpm test:e2e`（在 `pnpm build` 之后），或直接运行 `pnpm ci` 执行全部检查。项目目录结构详见 [AGENTS.md](AGENTS.md)。

## 使用 Docker 运行

```
$ pnpm docker:build
$ pnpm docker:up
$ pnpm docker:down
```

## 命令行客户端

`filepizza` 可在终端发送和接收文件，并与网页端互通：`filepizza send` 生成的链接可在任意浏览器打开，`filepizza receive` 可接收网页端生成的链接。它由 TypeScript 编写，并通过 [Bun](https://bun.sh) 编译为单个可执行文件。

```
$ pnpm install
$ pnpm build:cli                   # needs Bun; writes dist/filepizza
$ ./dist/filepizza send photo.jpg notes/
Share link: https://file.pizza/download/abcd1234
$ ./dist/filepizza receive https://file.pizza/download/abcd1234
```

- `send <file or folder>...` 分享指定的文件或文件夹（包含其中所有内容），直到按下 Ctrl-C。`--once` 会在一次下载完成后退出，适合脚本使用。
- `receive <link>` 将文件保存到当前目录，或 `--output` 指定的目录；也可以只传链接末尾的短码，并用 `--server` 指定站点。除非传入 `--force`，否则不会覆盖已有文件。
- `--server <url>` 指定 FilePizza 服务器（默认 `https://file.pizza`，或读取 `$FILEPIZZA_SERVER`），因此可配合[自托管](#self-hosting)实例使用。
- `--password <text>` 为分享设置密码或回答密码提示。条件允许时建议改用 `$FILEPIZZA_PASSWORD`：命令行参数对同一台机器上的其他用户可见。

Docker 镜像中同样包含该客户端，位于 `/usr/local/bin/filepizza`：`docker exec <container> filepizza send --server http://localhost:3000 file`（容器内服务器监听 3000 端口）。

与网页端一样，传输期间发送方需要保持在线，文件直接在两台机器之间传输。Linux（x64、arm64）、macOS（Apple silicon 与 Intel）和 Windows（x64）的可执行文件随每个 [GitHub release](https://github.com/kern/filepizza/releases) 附带 `SHA256SUMS` 文件；解压后即可运行（这些文件未做代码签名，macOS 可能需要允许来自浏览器的下载：`xattr -d com.apple.quarantine filepizza`）。自行构建会得到适用于当前构建机器的可执行文件，因为其 WebRTC 库为每个平台提供了原生插件。发布可通过[发布工作流](https://github.com/kern/filepizza/actions/workflows/release.yml)（可先提升版本号），或推送与 `package.json` 中版本一致的标签（`git tag v2.1.0 && git push origin v2.1.0`）。开发期间可直接运行 `pnpm cli send ...`，无需编译。

### 安全说明

- 分享链接本身就是唯一的凭据：除非设置了密码，否则任何持有链接的人都可以下载。短码为 8 位 `a-z0-9`（约 2.8 万亿种可能），长链接为 98 个词表中的 5 个词（约 90 亿种可能）。针对猜测链接的行为，请启用[限流](#rate-limiting)，或在反向代理层对相同路径限流。
- 密码由上传方校验，且不按下载方单独限流；如果链接可能被他人看到，请使用足够长的密码。
- 客户端将发送方提供的内容视为不可信：仅在下载目录内保存文件（不跟随越出目录的链接，且未经 `--force` 绝不覆盖），拒绝包含控制字符的文件名，也不会在终端中未转义地输出发送方提供的文本。但与浏览器下载一样，客户端信任发送方声明的数据量；若体积超过剩余磁盘空间则会拒绝。
- `send` 只分享你明确指定的文件和文件夹（文件夹内的符号链接会被跳过）。在你停止之前，任何持有链接的人都可以获取它们。

## 保护 TURN 的安全

`/api/ice` 会向任何请求者下发 TURN 凭据，因此使用这些凭据的 TURN 服务器（coturn）实际上向所有访问者开放了中继。以下三项措施用于加以约束：

- **限制凭据。** `RATE_LIMIT_ICE`（默认每分钟每个客户端 20 次，见[限流](#rate-limiting)）限制单个客户端获取凭据的次数。在默认配置中，每个凭据也是 Redis 中存储 `TURN_CREDENTIAL_TTL`（24 小时）的键；设置 `TURN_SECRET` 后，凭据改为由共享密钥派生且不写入存储，公共实例建议采用该方式：在 `.env` 中设置 `TURN_SECRET`，并让 coturn 使用 `--use-auth-secret --static-auth-secret=<the same secret>` 运行，而不是 `--redis-userdb`。
- **限制 coturn 可中继的范围。** `docker-compose.production.yml` 使用 `--denied-peer-ip` 禁止私有、回环与链路本地网段，并启用 `--no-multicast-peers` 与 `--no-tcp-relay`，同时限制分配数与带宽：`TURN_USER_QUOTA`（每个凭据 12 个并发分配）、`TURN_TOTAL_QUOTA`（总计 1000）、`TURN_MAX_BPS`（每会话 12,500,000 字节/秒，约 100 Mbit/s）与 `TURN_BPS_CAPACITY`（0 表示不设总上限；若想设置，可填你的上行带宽）。可在 `.env` 中修改这些值。
- **让凭据保持短有效期。** 如果传输通常较短，可调低 `TURN_CREDENTIAL_TTL`；代价是凭据过期时正在中继的传输会被中断。

已对照真实的 coturn 镜像检查过上述 compose 配置：使用默认 coturn（不加这些限制）时，持有凭据者可要求其向 `10.x`、`172.16-31.x`、`192.168.x` 等私网地址中继；加上这些参数后，所有私有网段都会被拒绝，而公网对端仍可正常通信，且单个凭据只能占用配额允许的分配数。位于同一局域网、彼此可达的对端通常直连而不使用中继；但如果你把 FilePizza 与所有对端都部署在同一个私有网络中并依赖 TURN 互通，则需要从 `denied-peer-ip` 列表中移除相应私网网段。

> 注意：`fileTransfer` 部署已通过 `/api/ice` 硬守卫禁用 TURN 下发，上述内容仅面向上游 FilePizza 的原版配置说明。

## 限流

分享链接是保护分享内容的唯一凭据，因此凡是允许客户端大量试探链接、创建通道或获取 TURN 凭据的接口都值得限流。默认关闭，以免开发与未配置代理的场景感到意外；`docker-compose.production.yml` 会将其开启（在该文件中设置 `RATE_LIMIT_ENABLED=false` 可关闭）。启用 `RATE_LIMIT_ENABLED=true` 后，FilePizza 按客户端地址与时间窗口统计以下请求：

| 配置项              | 统计范围                                                     | 默认值 |
| -------------------- | ------------------------------------------------------------ | ------- |
| `RATE_LIMIT_LOOKUPS` | 下载页、`GET /api/channel/*`、`POST /api/destroy` | 60      |
| `RATE_LIMIT_CREATES` | `POST /api/create`                                           | 30      |
| `RATE_LIMIT_ICE`     | `POST /api/ice`                                              | 60      |

超出限额的客户端会收到 `429 Too Many Requests` 和 `Retry-After` 响应头，下载页会提示等待，命令行客户端也会给出相应提示。各项限额独立计数，窗口从客户端的首次请求开始计算。

- **存储。** 设置 `REDIS_URL` 后计数保存在 Redis 中（键为 `ratelimit:<kind>:<client>`，带过期时间），多个实例可共享；计数通过 Redis 内的单个脚本原子执行。未设置时保存在内存中，适用于单实例。Redis 故障时请求会被放行而非拒绝。
- **客户端标识。** 默认取建立连接的地址。位于反向代理之后时该地址是代理本身，所有访客会共享一个计数：请将 `RATE_LIMIT_PROXY_HOPS` 设为向 `X-Forwarded-For` 追加地址的代理层数（nginx 或单个负载均衡器为 1，CDN 加负载均衡器为 2）。随后从右侧倒数相应层数取客户端地址，忽略客户端自己在头部左侧伪造的内容。仅在代理确实会追加时才设置；设置后若没有该头部，则使用建立连接的地址。IPv6 地址按 /64 计数，因为一个人可能拥有整个 /64。
- **选择限额。** 同一网络（如办公室）中的用户共享同一地址，因此默认限额较为宽松：约每秒一次查询，足以让猜测链接不可行，而普通访问只会产生一两次请求。若发现滥用可进一步收紧。

## 技术栈

- [TanStack Start](https://tanstack.com/start)（TanStack Router、Vite 与 Nitro）
- React 19 与 Tailwind CSS v4
- TypeScript
- PeerJS（用于 WebRTC）
- View Transitions
- Oxlint 与 Oxfmt（代码检查与格式化）
- Vitest 与 Playwright（测试）
- Redis（可选）

## 配置

可通过以下环境变量自定义服务器行为：

- `PORT` – 生产服务器监听的端口。默认 `3000`。
- `REDIS_URL` – 用于存储通道元数据的 Redis 连接串。未设置时回退到内存存储。
- `COTURN_ENABLED` – 设为 `true` 时为 NAT 后的对端启用 TURN 支持。
- `TURN_HOST` – 访问者浏览器可达的 TURN 服务器主机名或 IP。默认与访问者访问 FilePizza 所用的主机一致（遵循 `X-Forwarded-Host`），适用于 coturn 与站点同机的情况；无法确定时回退为 `127.0.0.1`。
- `TURN_PORT` – TURN 服务器端口。默认 `3478`。
- `TURNS_PORT` – TURN-over-TLS 服务器端口。默认 `5349`。
- `TURN_TRANSPORT` – 设为 `udp` 或 `tcp` 可限制 TURN URL 使用的传输方式。默认不指定。
- `TURN_SECRET` – coturn `use-auth-secret` 模式的共享密钥（`static-auth-secret`）。设置后 FilePizza 会由此派生限时凭据且不写入 Redis；未设置时凭据存入 Redis 供 coturn 的 `redis-userdb` 使用。
- `TURN_CREDENTIAL_TTL` – `/api/ice` 下发的 TURN 凭据有效期（秒）。默认 `86400`（24 小时）；小于 60 的值会被忽略。凭据过期时仍在进行的中继传输会被中断，因此不要低于你希望允许的最长传输时长。参见[保护 TURN 的安全](#securing-turn)。
- `TURN_REALM` – 生成 TURN 凭据时使用的 realm。默认 `file.pizza`。
- `STUN_SERVER` – 关闭 `COTURN_ENABLED` 时使用的 STUN 服务器地址。默认 `stun:stun.l.google.com:19302`。
- `RATE_LIMIT_ENABLED` – 设为 `true` 时按客户端地址限制查询与创建链接的频率（见[限流](#rate-limiting)）。默认关闭，`docker-compose.production.yml` 中开启。
- `RATE_LIMIT_WINDOW` – 计数窗口长度（秒）。默认 `60`。
- `RATE_LIMIT_LOOKUPS` – 每个客户端在每个窗口内查询链接（下载页、`/api/channel/*`、`/api/destroy`）的次数。默认 `60`。
- `RATE_LIMIT_CREATES` – 每个客户端在每个窗口内创建通道（`/api/create`）的次数。默认 `30`。
- `RATE_LIMIT_ICE` – 每个客户端在每个窗口内获取 ICE 与 TURN 配置（`/api/ice`）的次数。默认 `20`。
- `RATE_LIMIT_PROXY_HOPS` – FilePizza 前方向 `X-Forwarded-For` 追加地址的反向代理层数。默认 `0`：不信任任何头部，以建立连接者作为客户端。
- `PEERJS_HOST` – 自建 PeerJS 服务器的主机名或 IP。默认 `0.peerjs.com`。
- `PEERJS_PORT` – 自建 PeerJS 服务器的端口。默认使用 PeerJS 自身默认值（`443`）。
- `PEERJS_PATH` – 自建 PeerJS 服务器的路径。默认 `/`。

## 自托管

`docker-compose.production.yml` 会连同 Redis 与 coturn TURN 服务器一起运行 FilePizza。开箱即用场景下，访问者通过同一地址访问 FilePizza 与 coturn。服务器会把 ICE 与信令配置下发到每位访问者的浏览器，因此任何指向「localhost」的配置都会指向访问者自己的电脑。

`scripts/pull-and-run.sh` 从已发布的镜像启动并保持自动更新：每隔一小时（`POLL_INTERVAL`，单位秒）检查 `main` 分支是否有新提交；当该提交的测试通过且镜像已发布时，会以新镜像重启服务。检查过程需要免密 `sudo`。

1. **在防火墙中开放 TURN 端口**：`3478`（TCP 与 UDP）、`5349`（TCP 与 UDP），以及中继端口范围 `60000-60128`（UDP）。

2. **通过 HTTPS 提供服务**，以便下载直接流式落盘。参见下方常见问题。

3. **可选配置**放在 compose 文件旁的 `.env` 文件中（存在时会被读取）：

   ```
   # Only if coturn is reachable at a different address than FilePizza itself.
   TURN_HOST=turn.example.com
   # Realm shared by FilePizza and coturn. Defaults to file.pizza.
   TURN_REALM=turn.example.com
   ```

   `TURN_HOST` 默认为访问者访问站点所用的地址，单机部署无需额外配置。若 coturn 位于另一台主机，请设置该项。如果双方显示已连接但任一处在 NAT 后却没有任何数据传输，请先检查 `TURN_HOST`。

4. **信令服务器：** 默认浏览器使用公共 PeerJS 云（`0.peerjs.com`）互相发现。若要自建，运行 `pnpm start:peerjs`（`bin/peerjs.js`），并将 `PEERJS_HOST`、`PEERJS_PORT` 与 `PEERJS_PATH` 指向其地址。

如果不需要 TURN，可以不设置 `COTURN_ENABLED`：此时 FilePizza 只使用 STUN 服务器（`STUN_SERVER`），适用于对端之间能够直连的场景（例如同一网络内）。

## 常见问题

**我的文件是怎么发送的？** 文件直接从你的浏览器发送到下载方的浏览器，从不经过我们的服务器。FilePizza 使用 WebRTC 传输文件，因此上传方需要保持浏览器窗口打开，直到传输完成。

**可以同时有多个人下载我的文件吗？** 可以！把短链接或长链接发给他们即可。

**文件最大可以多大？** 取决于你的浏览器能够处理的大小。

**为什么自托管时下载会暂存在内存中？** 流式下载（直接写入磁盘，从而支持超大文件）依赖 Service Worker，而浏览器只允许在安全来源下使用：`https://` 或 `http://localhost`。当 FilePizza 部署在纯 HTTP 地址（例如私网 IP `http://192.168.x.x`）或通过 Safari 访问时，下载方浏览器会把整个文件缓存在内存中，结束时再保存，因此大文件可能失败。请通过 HTTPS 提供服务（例如放在带证书的反向代理之后）以启用流式下载。

**关闭浏览器会发生什么？** 在所有接收方完成下载前请保持浏览器页面打开。关闭后分享链接即失效；接收方已完整下载的文件不受影响。

**为什么配合 iCloud 私有中继或 VPN 时无法使用？** WebRTC 需要两个浏览器之间的直连（UDP）路径，或可到达的中继。私有中继与许多 VPN 会把 Safari 的流量经自家代理转发，导致该路径无法建立，双方始终连不上。如果传输卡在「连接中」，请针对该页面关闭私有中继或 VPN（iOS：设置 → 你的姓名 → iCloud → 私有中继）后重试。若你自托管，使用 TCP 上的 TURN（`TURN_TRANSPORT=tcp`）运行 coturn 可能为这些网络提供可用的中继。

**为什么用下载管理器会失败或显示 404？** FilePizza 会把文件从对方浏览器直接流式写入你的下载，所用链接只存在于你的浏览器内部。接管下载的下载管理器或加速器会自行请求该链接，无法取得文件，从而显示「404 Not Found」。请对此站点关闭下载管理器后重试。某些浏览器（例如设置为每次询问保存位置时）会二次请求该链接；128 MB 以内的下载 FilePizza 会保留已发送内容，使第二次请求仍可成功，但更大的下载只能请求一次。

**我的文件是否被加密？** 是的，所有 WebRTC 通信都会因 DTLS 自动使用公钥加密。你还可以为上传设置可选密码，增加一层保护。

## 许可证与致谢

FilePizza 基于 [BSD 3-Clause 许可证](https://github.com/kern/filepizza/blob/main/LICENSE) 发布。感谢 [iblowyourdesign](https://dribbble.com/iblowyourdesign) 绘制的披萨插画。

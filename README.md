# zf-api

个人版正方教务系统信息获取 API。项目用于用户授权后的本人教务信息查询，提供本地可运行的 Fastify + TypeScript 后端服务，可查询个人信息、课表、成绩和考试安排。

当前已内置两类学校配置：

- `demo`：示例正方配置，用于保留通用两段式验证码登录框架。
- `zjut`：浙江工业大学适配，走浙工大统一认证 CAS，再访问正方教务系统。

详细接口调用见 [docs/API.md](docs/API.md)。

## 功能范围

- Fastify API 服务，统一前缀 `/api/v1`。
- TypeScript 严格模式。
- 学校配置和 adapter 分层。
- 正方 HTTP 请求客户端、Cookie 会话维护和编码处理。
- 通用验证码手动输入流程。
- 登录、验证码继续登录、登出接口。
- 个人信息、课表、成绩、考试安排接口。
- SQLite 本地缓存。
- 内存 `SessionStore`、`CaptchaStore`、`RateLimitStore`。
- Cheerio HTML parser，以及浙工大/正方分页 JSON parser。
- Vitest 单元测试。
- Docker 可选部署。

## 禁止事项

本项目不实现自动破解验证码、绕过验证码、绕过访问控制、抢课、退课、批量账号登录、密码爆破、账号枚举、批量扫描学校接口或批量数据采集。

不要在日志或持久化存储中保存明文密码、Cookie、验证码、身份证号、手机号或完整敏感明细。验证码只允许由后端获取图片后返回给调用方，再由用户手动输入。

## 技术栈

Node.js、TypeScript、Fastify、Zod、Cheerio、tough-cookie、undici、iconv-lite、better-sqlite3、Vitest、ESLint、Prettier。

包管理器使用 `pnpm`。

```bash
pnpm install
```

## 本地启动

```bash
pnpm install
copy .env.example .env
pnpm dev
```

PowerShell 也可以使用：

```powershell
Copy-Item .env.example .env
pnpm dev
```

健康检查：

```bash
curl http://localhost:3000/health
```

成功返回：

```json
{"ok":true}
```

## 环境变量

参考 [.env.example](.env.example)。

关键变量：

- `PORT`：服务端口，默认 `3000`。
- `JWT_SECRET`：预留服务密钥；生产环境必须改成强随机字符串。
- `SESSION_ENCRYPTION_KEY`：必须是 32 字节，示例值已满足长度校验。
- `DATABASE_PATH`：SQLite 缓存数据库路径，默认 `./data/zf-api-lite.db`。
- `REQUEST_TIMEOUT_MS`：请求教务系统超时时间。
- `SESSION_TTL_SECONDS`：本地 token 有效期，默认 2 小时。
- `CAPTCHA_TTL_SECONDS`：验证码 pending state 有效期，默认 5 分钟。
- `RATE_LIMIT_LOGIN_PER_MINUTE`：登录接口按 IP 限流。
- `RATE_LIMIT_QUERY_PER_MINUTE`：查询接口按 token 限流。

启动时会自动创建 `data` 目录并初始化 SQLite 表。

## API 示例

见 [docs/API.md](docs/API.md)。

## 缓存说明

SQLite 只用于本地缓存，不用于保存敏感长期数据。

缓存 TTL：

- `profile`：24 小时
- `schedule`：6 小时
- `grades`：1 小时
- `exams`：6 小时

查询接口支持 `refresh=true` 跳过缓存：

```bash
curl "http://localhost:3000/api/v1/schedule?year=2025&term=2&refresh=true" \
  -H "authorization: Bearer <token>"
```

## 会话说明

登录 Cookie 只保存在当前进程内存的 `MemorySessionStore` 中，服务重启后 token 失效，需要重新登录。验证码 pending state 只短暂保存在内存中，不写入 SQLite。

## Docker 启动

```bash
copy .env.example .env
docker compose up --build
```

容器只包含 API 服务，不包含 Redis、PostgreSQL 或其他外部基础设施。

## 测试命令

```bash
pnpm build
pnpm test
pnpm lint
```

开发模式冒烟：

```bash
pnpm dev
```

## AGENTS.md 功能验收

已按 [AGENTS.md](AGENTS.md) 再次核对第一阶段要求：

- 项目初始化、目录结构、TypeScript 严格模式、脚本、ESLint、Prettier 已实现。
- Fastify 服务、统一响应、统一错误码、Zod 参数校验已实现。
- `demo` 学校配置、通用正方 adapter、浙工大 CAS adapter 已实现。
- 正方 HTTP 客户端、CookieJar、手动验证码流程、本地 token 已实现。
- 个人信息、课表、成绩、考试安排接口已实现。
- 内存 Session/Captcha/RateLimit 和 SQLite 缓存已实现。
- HTML parser、浙工大课表 JSON parser、正方分页成绩/考试 JSON parser、核心单元测试已实现。
- Dockerfile、docker-compose、README、API 调用文档已生成。
- 禁止项未实现：无 Redis、PostgreSQL、ORM、抢课、退课、验证码破解、批量账号接口。

## 常见问题

为什么服务重启后要重新登录？

Cookie 和 token 都只保存在进程内存里，这是个人本地工具的安全取舍，避免长期持久化敏感会话。

为什么不用 Redis 或 PostgreSQL？

本项目定位是个人本地使用，内存状态和 SQLite 缓存足够，复杂基础设施会增加维护成本。

## 后续 TODO

- 为 service/route 增加更多集成测试。
- 如新增其他学校，继续通过独立 adapter 接入，不把学校特殊逻辑堆进 route。
- 如果其他学校的成绩或考试 JSON 字段不同，按 fixture 增加字段别名测试后扩展 parser。

## 免责声明

本项目仅用于用户授权后的个人教务信息查询。
不得用于未授权访问、批量账号测试、抢课、退课、绕过验证码或绕过学校风控。
使用者应遵守所在学校教务系统的使用规定。
本项目不是学校官方服务。

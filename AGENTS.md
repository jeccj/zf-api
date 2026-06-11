\# 技术任务书：个人版正方教务系统信息获取 API



你是一名 Node.js + TypeScript 后端工程师。请从零实现一个轻量化的“正方教务系统信息获取 API 服务”。



本项目是个人使用项目，不追求多用户、高并发、多实例部署，也不需要 Redis、PostgreSQL、消息队列、微服务等复杂基础设施。



项目目标是：用 Node.js + TypeScript 实现一个可本地运行的 API 服务，帮助用户在授权登录自己的正方教务系统账号后，获取个人教务信息，例如课表、成绩、考试安排、个人基础信息等。



\---



\## 1. 项目定位



项目名称：



```text

zf-api

```



项目类型：



```text

个人使用

本地部署

轻量后端 API

正方教务系统信息获取工具

```



核心原则：



```text

能跑通优先

结构清晰优先

安全合规优先

不要过度工程化

不要引入 Redis

不要引入 PostgreSQL

```



\---



\## 2. 功能范围



\### 2.1 第一阶段必须实现



```text

1\. Fastify API 服务

2\. TypeScript 严格类型

3\. 学校配置

4\. 正方 HTTP 请求客户端

5\. Cookie 会话维护

6\. 验证码手动输入流程

7\. 登录接口

8\. 个人信息接口

9\. 课表接口

10\. 成绩接口

11\. 考试安排接口

12\. SQLite 本地缓存

13\. 内存 SessionStore

14\. 内存 CaptchaStore

15\. 内存 RateLimitStore

16\. HTML 解析器

17\. 基础单元测试

18\. Docker 可选部署

19\. README

```



\### 2.2 暂不实现



```text

1\. Redis

2\. PostgreSQL

3\. 多实例部署

4\. 管理后台

5\. 多用户系统

6\. Web 页面

7\. 小程序端

8\. OAuth

9\. CAS / WebVPN 复杂适配

10\. 自动识别学校

11\. 自动破解验证码

12\. 抢课

13\. 退课

14\. 批量账号登录

15\. 批量数据采集

```



\---



\## 3. 禁止事项



本项目只允许获取用户本人授权后的教务信息。



禁止实现：



```text

自动破解验证码

绕过验证码

绕过学校统一认证

绕过访问控制

抢课

退课

批量选课

批量登录账号

密码爆破

账号枚举

批量扫描学校接口

保存明文密码

在日志里输出密码

在日志里输出 Cookie

在日志里输出验证码

在日志里输出完整成绩明细

```



如果需要验证码，只允许使用：



```text

后端获取验证码图片

返回给前端或调用方

用户手动输入验证码

后端继续登录

```



\---



\## 4. 技术栈



使用：



```text

Node.js

TypeScript

Fastify

Zod

Cheerio

tough-cookie

iconv-lite

SQLite

Vitest

ESLint

Prettier

Docker，可选

```



包管理器：



```text

pnpm

```



不要使用：



```text

Redis

PostgreSQL

MongoDB

RabbitMQ

Kafka

NestJS

Prisma，第一版可不用

ORM，第一版可不用

```



SQLite 访问建议使用：



```text

better-sqlite3

```



HTTP 请求建议使用：



```text

undici

```



Cookie 管理使用：



```text

tough-cookie

```



HTML 解析使用：



```text

cheerio

```



编码转换使用：



```text

iconv-lite

```



\---



\## 5. TypeScript 配置要求



`tsconfig.json` 必须开启严格模式：



```json

{

&#x20; "compilerOptions": {

&#x20;   "target": "ES2022",

&#x20;   "module": "NodeNext",

&#x20;   "moduleResolution": "NodeNext",

&#x20;   "strict": true,

&#x20;   "noImplicitAny": true,

&#x20;   "strictNullChecks": true,

&#x20;   "noUncheckedIndexedAccess": true,

&#x20;   "esModuleInterop": true,

&#x20;   "skipLibCheck": true,

&#x20;   "outDir": "dist",

&#x20;   "rootDir": "src"

&#x20; }

}

```



\---



\## 6. 推荐目录结构



请按以下目录结构生成项目：



```text

zf-api/

├── src/

│   ├── app.ts

│   ├── server.ts

│   ├── config/

│   │   ├── env.ts

│   │   └── schools.ts

│   ├── api/

│   │   ├── routes.ts

│   │   ├── auth.routes.ts

│   │   ├── profile.routes.ts

│   │   ├── schedule.routes.ts

│   │   ├── grade.routes.ts

│   │   └── exam.routes.ts

│   ├── zf/

│   │   ├── client/

│   │   │   ├── ZFHttpClient.ts

│   │   │   └── ZFSession.ts

│   │   ├── adapters/

│   │   │   ├── BaseZFAdapter.ts

│   │   │   ├── GenericZFAdapter.ts

│   │   │   └── AdapterFactory.ts

│   │   ├── login/

│   │   │   ├── loginStateMachine.ts

│   │   │   └── loginSchemas.ts

│   │   ├── parsers/

│   │   │   ├── profile.parser.ts

│   │   │   ├── schedule.parser.ts

│   │   │   ├── grade.parser.ts

│   │   │   └── exam.parser.ts

│   │   └── types/

│   │       ├── zf.types.ts

│   │       ├── profile.types.ts

│   │       ├── schedule.types.ts

│   │       ├── grade.types.ts

│   │       └── exam.types.ts

│   ├── services/

│   │   ├── AuthService.ts

│   │   ├── ProfileService.ts

│   │   ├── ScheduleService.ts

│   │   ├── GradeService.ts

│   │   └── ExamService.ts

│   ├── store/

│   │   ├── MemorySessionStore.ts

│   │   ├── MemoryCaptchaStore.ts

│   │   ├── MemoryRateLimitStore.ts

│   │   └── SQLiteCacheStore.ts

│   ├── db/

│   │   ├── sqlite.ts

│   │   └── schema.sql

│   ├── security/

│   │   ├── token.ts

│   │   ├── encrypt.ts

│   │   └── sanitizeLog.ts

│   ├── common/

│   │   ├── errors.ts

│   │   ├── response.ts

│   │   ├── logger.ts

│   │   └── decodeResponse.ts

│   └── tests/

│       ├── parsers/

│       ├── store/

│       └── fixtures/

├── data/

│   └── .gitkeep

├── docker-compose.yml

├── Dockerfile

├── package.json

├── tsconfig.json

├── eslint.config.js

├── prettier.config.js

├── .env.example

└── README.md

```



\---



\## 7. 环境变量



生成 `.env.example`：



```env

NODE\_ENV=development

PORT=3000



JWT\_SECRET=replace\_me\_with\_a\_long\_random\_string

SESSION\_ENCRYPTION\_KEY=replace\_me\_32\_bytes\_key



DATABASE\_PATH=./data/zf-api-lite.db



LOG\_LEVEL=info



DEFAULT\_SCHOOL\_CODE=demo

REQUEST\_TIMEOUT\_MS=10000



SESSION\_TTL\_SECONDS=7200

CAPTCHA\_TTL\_SECONDS=300

CACHE\_TTL\_SECONDS=21600



RATE\_LIMIT\_LOGIN\_PER\_MINUTE=5

RATE\_LIMIT\_QUERY\_PER\_MINUTE=30

```



要求：



```text

1\. 生产环境下 JWT\_SECRET 不允许为空。

2\. SESSION\_ENCRYPTION\_KEY 必须校验长度。

3\. DATABASE\_PATH 默认使用 ./data/zf-api-lite.db。

4\. 启动时自动创建 data 目录。

5\. 启动时自动初始化 SQLite 表。

```



\---



\## 8. 学校配置



定义学校配置类型：



```ts

export type SchoolSystemType = 'generic\_zf' | 'new\_zf' | 'old\_zf';



export type LoginType = 'password' | 'password\_captcha';



export interface SchoolConfig {

&#x20; schoolCode: string;

&#x20; schoolName: string;

&#x20; baseUrl: string;

&#x20; systemType: SchoolSystemType;

&#x20; loginType: LoginType;

&#x20; charset: 'utf-8' | 'gbk' | 'gb2312';

&#x20; endpoints: {

&#x20;   loginPage: string;

&#x20;   loginSubmit: string;

&#x20;   captcha?: string;

&#x20;   profile: string;

&#x20;   schedule: string;

&#x20;   grades: string;

&#x20;   exams: string;

&#x20; };

}

```



内置 demo 配置，不要写真实学校地址：



```ts

export const schoolConfigs: Record<string, SchoolConfig> = {

&#x20; demo: {

&#x20;   schoolCode: 'demo',

&#x20;   schoolName: '示例学校',

&#x20;   baseUrl: 'https://jwxt.example.edu.cn',

&#x20;   systemType: 'generic\_zf',

&#x20;   loginType: 'password\_captcha',

&#x20;   charset: 'utf-8',

&#x20;   endpoints: {

&#x20;     loginPage: '/xtgl/login\_slogin.html',

&#x20;     loginSubmit: '/xtgl/login\_slogin.html',

&#x20;     captcha: '/kaptcha',

&#x20;     profile: '/xsxxxggl/xsgrxxwh\_cxXsgrxx.html',

&#x20;     schedule: '/kbcx/xskbcx\_cxXsKb.html',

&#x20;     grades: '/cjcx/cjcx\_cxXsgrcj.html',

&#x20;     exams: '/kwgl/kscx\_cxXsksxx.html'

&#x20;   }

&#x20; }

};

```



\---



\## 9. 统一响应结构



定义：



```ts

export interface ApiResponse<T> {

&#x20; code: number;

&#x20; message: string;

&#x20; data: T | null;

&#x20; requestId: string;

}

```



实现：



```ts

export function ok<T>(data: T, requestId: string): ApiResponse<T>;



export function fail(

&#x20; code: ErrorCode,

&#x20; message: string,

&#x20; requestId: string

): ApiResponse<null>;

```



所有 API 必须返回统一结构。



\---



\## 10. 错误码



```ts

export enum ErrorCode {

&#x20; OK = 0,



&#x20; NEED\_CAPTCHA = 1001,

&#x20; INVALID\_CREDENTIALS = 1002,

&#x20; SESSION\_EXPIRED = 1003,

&#x20; CAPTCHA\_INVALID = 1004,

&#x20; ZF\_SYSTEM\_MAINTENANCE = 1005,

&#x20; ZF\_REQUEST\_TIMEOUT = 1006,

&#x20; SCHOOL\_ADAPTER\_FAILED = 1007,



&#x20; PARAM\_INVALID = 2001,

&#x20; UNAUTHORIZED = 2002,

&#x20; FORBIDDEN = 2003,

&#x20; RATE\_LIMITED = 2004,



&#x20; INTERNAL\_ERROR = 5000

}

```



定义错误类：



```ts

export class AppError extends Error {

&#x20; constructor(

&#x20;   public code: ErrorCode,

&#x20;   message: string,

&#x20;   public statusCode = 500

&#x20; ) {

&#x20;   super(message);

&#x20; }

}

```



错误映射：



```text

NEED\_CAPTCHA -> HTTP 200

INVALID\_CREDENTIALS -> HTTP 401

SESSION\_EXPIRED -> HTTP 401

CAPTCHA\_INVALID -> HTTP 400

ZF\_REQUEST\_TIMEOUT -> HTTP 504

PARAM\_INVALID -> HTTP 400

RATE\_LIMITED -> HTTP 429

INTERNAL\_ERROR -> HTTP 500

```



\---



\## 11. 核心数据类型



\### 11.1 登录



```ts

export interface LoginInput {

&#x20; schoolCode: string;

&#x20; studentId: string;

&#x20; password: string;

}



export interface CaptchaLoginInput {

&#x20; captchaId: string;

&#x20; captcha: string;

}



export type LoginResult =

&#x20; | {

&#x20;     status: 'success';

&#x20;     token: string;

&#x20;     expiresIn: number;

&#x20;   }

&#x20; | {

&#x20;     status: 'need\_captcha';

&#x20;     captchaId: string;

&#x20;     captchaImageBase64: string;

&#x20;   }

&#x20; | {

&#x20;     status: 'failed';

&#x20;     code: ErrorCode;

&#x20;     message: string;

&#x20;   };

```



\### 11.2 个人信息



```ts

export interface StudentProfile {

&#x20; studentId: string;

&#x20; name: string;

&#x20; college?: string;

&#x20; major?: string;

&#x20; className?: string;

&#x20; grade?: string;

&#x20; campus?: string;

}

```



\### 11.3 课表



```ts

export interface CourseScheduleItem {

&#x20; courseName: string;

&#x20; teacher?: string;

&#x20; weekday: number;

&#x20; startSection: number;

&#x20; endSection: number;

&#x20; weeks: number\[];

&#x20; classroom?: string;

&#x20; campus?: string;

&#x20; rawText?: string;

}

```



\### 11.4 成绩



```ts

export interface GradeItem {

&#x20; courseName: string;

&#x20; credit?: number;

&#x20; score: string;

&#x20; gradePoint?: number;

&#x20; courseType?: string;

&#x20; examType?: string;

&#x20; year?: string;

&#x20; term?: string;

}

```



\### 11.5 考试安排



```ts

export interface ExamItem {

&#x20; courseName: string;

&#x20; examTime?: string;

&#x20; location?: string;

&#x20; seatNumber?: string;

&#x20; examType?: string;

}

```



\---



\## 12. 本地状态存储设计



本项目不使用 Redis。



使用：



```text

MemorySessionStore

MemoryCaptchaStore

MemoryRateLimitStore

SQLiteCacheStore

```



\---



\## 13. MemorySessionStore



用于保存当前进程中的登录会话。



要求：



```text

1\. 用 Map 保存 token -> session。

2\. 每个 session 包含 schoolCode、studentIdHash、CookieJar 序列化数据、expiresAt。

3\. 默认 TTL 2 小时。

4\. 服务重启后 session 丢失，这是可以接受的。

5\. 不保存明文密码。

6\. 不在日志中打印 Cookie。

```



类型示例：



```ts

export interface SessionRecord {

&#x20; token: string;

&#x20; schoolCode: string;

&#x20; studentIdHash: string;

&#x20; cookieJarJson: unknown;

&#x20; expiresAt: number;

&#x20; createdAt: number;

}



export class MemorySessionStore {

&#x20; set(record: SessionRecord): void;

&#x20; get(token: string): SessionRecord | null;

&#x20; delete(token: string): void;

&#x20; cleanupExpired(): void;

}

```



\---



\## 14. MemoryCaptchaStore



用于保存验证码登录的临时状态。



要求：



```text

1\. 用 Map 保存 captchaId -> pending login state。

2\. 默认 TTL 5 分钟。

3\. 保存临时 CookieJar、schoolCode、studentId、password。

4\. password 只允许短暂保存在内存中。

5\. captcha 过期后自动清理。

6\. 服务重启后验证码流程失效，这是可以接受的。

```



类型示例：



```ts

export interface CaptchaPendingState {

&#x20; captchaId: string;

&#x20; schoolCode: string;

&#x20; studentId: string;

&#x20; password: string;

&#x20; cookieJarJson: unknown;

&#x20; hiddenFields: Record<string, string>;

&#x20; expiresAt: number;

&#x20; createdAt: number;

}



export class MemoryCaptchaStore {

&#x20; set(state: CaptchaPendingState): void;

&#x20; get(captchaId: string): CaptchaPendingState | null;

&#x20; delete(captchaId: string): void;

&#x20; cleanupExpired(): void;

}

```



注意：



```text

不要把 captcha pending state 写入 SQLite。

不要把 password 写入日志。

不要把 password 写入文件。

```



\---



\## 15. MemoryRateLimitStore



用于轻量限流。



要求：



```text

1\. 登录接口按 IP 限流。

2\. 查询接口按 token 限流。

3\. 使用 Map 记录窗口期计数。

4\. 服务重启后限流计数清空，这是可以接受的。

```



示例：



```ts

export class MemoryRateLimitStore {

&#x20; hit(key: string, limit: number, windowMs: number): boolean;

}

```



返回值：



```text

true 表示允许通过

false 表示触发限流

```



\---



\## 16. SQLiteCacheStore



SQLite 只用于本地缓存，不用于保存敏感长期数据。



缓存表：



```sql

CREATE TABLE IF NOT EXISTS cache\_entries (

&#x20; key TEXT PRIMARY KEY,

&#x20; value TEXT NOT NULL,

&#x20; expires\_at INTEGER NOT NULL,

&#x20; created\_at INTEGER NOT NULL,

&#x20; updated\_at INTEGER NOT NULL

);

```



可选日志表：



```sql

CREATE TABLE IF NOT EXISTS fetch\_logs (

&#x20; id INTEGER PRIMARY KEY AUTOINCREMENT,

&#x20; endpoint TEXT NOT NULL,

&#x20; status\_code INTEGER NOT NULL,

&#x20; duration\_ms INTEGER NOT NULL,

&#x20; created\_at INTEGER NOT NULL

);

```



不要保存：



```text

明文密码

完整 Cookie

验证码

身份证号

手机号

完整成绩明细的长期历史

```



缓存 key：



```text

profile:{studentIdHash}

schedule:{studentIdHash}:{year}:{term}

grades:{studentIdHash}:{year}:{term}

exams:{studentIdHash}:{year}:{term}

```



TTL：



```text

profile: 24 小时

schedule: 6 小时

grades: 1 小时

exams: 6 小时

```



\---



\## 17. ZFHttpClient



实现 `ZFHttpClient`，负责正方教务系统的 HTTP 请求。



要求：



```text

1\. 每个登录会话独立 CookieJar。

2\. 自动保存 Set-Cookie。

3\. 后续请求自动带 Cookie。

4\. 支持 GET。

5\. 支持 POST 表单。

6\. 支持获取验证码图片 Buffer。

7\. 支持请求超时。

8\. 支持 UTF-8、GBK、GB2312 解码。

9\. 不在日志中打印 Cookie。

10\. 能判断是否掉回登录页。

```



接口设计：



```ts

export class ZFHttpClient {

&#x20; constructor(options: {

&#x20;   baseUrl: string;

&#x20;   charset: 'utf-8' | 'gbk' | 'gb2312';

&#x20;   cookieJar: CookieJar;

&#x20;   timeoutMs: number;

&#x20; }) {}



&#x20; async getText(path: string): Promise<string>;



&#x20; async postFormText(

&#x20;   path: string,

&#x20;   form: Record<string, string>

&#x20; ): Promise<string>;



&#x20; async getBuffer(path: string): Promise<Buffer>;

}

```



\---



\## 18. 编码处理



实现：



```ts

export function decodeResponse(

&#x20; buffer: Buffer,

&#x20; charset: 'utf-8' | 'gbk' | 'gb2312'

): string;

```



要求：



```text

1\. 不要默认所有页面都是 UTF-8。

2\. 根据 SchoolConfig.charset 解码。

3\. 后续可以扩展为根据响应头自动判断 charset。

4\. 解码失败时抛 AppError。

```



\---



\## 19. 登录流程



登录必须设计成状态机，不要写成一个巨大函数。



流程：



```text

1\. 获取登录页。

2\. 解析隐藏字段。

3\. 判断学校配置是否需要验证码。

4\. 如果需要验证码：

&#x20;  - 获取验证码图片。

&#x20;  - 创建 captchaId。

&#x20;  - 保存 CaptchaPendingState 到 MemoryCaptchaStore。

&#x20;  - 返回 need\_captcha。

5\. 用户提交 captchaId + captcha。

6\. 读取 CaptchaPendingState。

7\. 提交账号、密码、验证码、隐藏字段。

8\. 判断登录是否成功。

9\. 保存 session 到 MemorySessionStore。

10\. 返回 token。

```



注意：



```text

不要实现 OCR。

不要接入打码平台。

不要绕过验证码。

```



\---



\## 20. Adapter 设计



定义统一接口：



```ts

export interface BaseZFAdapter {

&#x20; login(input: LoginInput): Promise<LoginResult>;



&#x20; continueLoginWithCaptcha(input: CaptchaLoginInput): Promise<LoginResult>;



&#x20; getProfile(session: ZFSession): Promise<StudentProfile>;



&#x20; getSchedule(

&#x20;   session: ZFSession,

&#x20;   input: { year: string; term: string }

&#x20; ): Promise<CourseScheduleItem\[]>;



&#x20; getGrades(

&#x20;   session: ZFSession,

&#x20;   input: { year?: string; term?: string }

&#x20; ): Promise<GradeItem\[]>;



&#x20; getExams(

&#x20;   session: ZFSession,

&#x20;   input: { year: string; term: string }

&#x20; ): Promise<ExamItem\[]>;

}

```



第一版只实现：



```text

GenericZFAdapter

```



保留 TODO：



```text

NewZFAdapter

OldZFAdapter

CasZFAdapter

WebVpnAdapter

```



但不要实现 CAS / WebVPN。



\---



\## 21. HTML Parser 要求



使用 Cheerio。



Parser 必须是纯函数：



```ts

export function parseProfile(html: string): StudentProfile;



export function parseSchedule(html: string): CourseScheduleItem\[];



export function parseGrades(html: string): GradeItem\[];



export function parseExams(html: string): ExamItem\[];

```



要求：



```text

1\. parser 里不要发 HTTP 请求。

2\. parser 只负责 HTML -> 结构化数据。

3\. parser 要容错。

4\. parser 遇到空字段不要直接崩溃。

5\. parser 要能识别登录页并抛 SESSION\_EXPIRED。

6\. parser 返回 rawText 用于排查。

7\. parser 必须有测试。

```



\---



\## 22. API 设计



统一前缀：



```text

/api/v1

```



\---



\### 22.1 登录



```http

POST /api/v1/auth/login

```



请求：



```json

{

&#x20; "schoolCode": "demo",

&#x20; "studentId": "20240001",

&#x20; "password": "password"

}

```



成功：



```json

{

&#x20; "code": 0,

&#x20; "message": "ok",

&#x20; "data": {

&#x20;   "token": "local\_token",

&#x20;   "expiresIn": 7200

&#x20; },

&#x20; "requestId": "xxx"

}

```



需要验证码：



```json

{

&#x20; "code": 1001,

&#x20; "message": "need captcha",

&#x20; "data": {

&#x20;   "captchaId": "uuid",

&#x20;   "captchaImageBase64": "data:image/png;base64,..."

&#x20; },

&#x20; "requestId": "xxx"

}

```



\---



\### 22.2 验证码继续登录



```http

POST /api/v1/auth/login/captcha

```



请求：



```json

{

&#x20; "captchaId": "uuid",

&#x20; "captcha": "abcd"

}

```



成功返回：



```json

{

&#x20; "code": 0,

&#x20; "message": "ok",

&#x20; "data": {

&#x20;   "token": "local\_token",

&#x20;   "expiresIn": 7200

&#x20; },

&#x20; "requestId": "xxx"

}

```



\---



\### 22.3 登出



```http

POST /api/v1/auth/logout

Authorization: Bearer <token>

```



行为：



```text

从 MemorySessionStore 删除当前 token。

```



\---



\### 22.4 个人信息



```http

GET /api/v1/profile

Authorization: Bearer <token>

```



返回：



```json

{

&#x20; "code": 0,

&#x20; "message": "ok",

&#x20; "data": {

&#x20;   "studentId": "20240001",

&#x20;   "name": "张三",

&#x20;   "college": "计算机学院",

&#x20;   "major": "软件工程",

&#x20;   "className": "软工2401"

&#x20; },

&#x20; "requestId": "xxx"

}

```



\---



\### 22.5 课表



```http

GET /api/v1/schedule?year=2025\&term=1

Authorization: Bearer <token>

```



返回：



```json

{

&#x20; "code": 0,

&#x20; "message": "ok",

&#x20; "data": \[

&#x20;   {

&#x20;     "courseName": "数据结构",

&#x20;     "teacher": "李老师",

&#x20;     "weekday": 1,

&#x20;     "startSection": 1,

&#x20;     "endSection": 2,

&#x20;     "weeks": \[1, 2, 3, 4, 5, 6, 7, 8],

&#x20;     "classroom": "A101"

&#x20;   }

&#x20; ],

&#x20; "requestId": "xxx"

}

```



\---



\### 22.6 成绩



```http

GET /api/v1/grades?year=2025\&term=1

Authorization: Bearer <token>

```



返回：



```json

{

&#x20; "code": 0,

&#x20; "message": "ok",

&#x20; "data": \[

&#x20;   {

&#x20;     "courseName": "高等数学",

&#x20;     "credit": 4,

&#x20;     "score": "89",

&#x20;     "gradePoint": 3.7,

&#x20;     "courseType": "必修",

&#x20;     "examType": "正常考试"

&#x20;   }

&#x20; ],

&#x20; "requestId": "xxx"

}

```



\---



\### 22.7 考试安排



```http

GET /api/v1/exams?year=2025\&term=1

Authorization: Bearer <token>

```



返回：



```json

{

&#x20; "code": 0,

&#x20; "message": "ok",

&#x20; "data": \[

&#x20;   {

&#x20;     "courseName": "大学英语",

&#x20;     "examTime": "2026-01-12 09:00-11:00",

&#x20;     "location": "B203",

&#x20;     "seatNumber": "15"

&#x20;   }

&#x20; ],

&#x20; "requestId": "xxx"

}

```



\---



\## 23. 参数校验



所有接口必须使用 Zod。



登录：



```ts

export const loginSchema = z.object({

&#x20; schoolCode: z.string().min(1),

&#x20; studentId: z.string().min(1).max(64),

&#x20; password: z.string().min(1).max(256)

});

```



验证码登录：



```ts

export const captchaLoginSchema = z.object({

&#x20; captchaId: z.string().min(1),

&#x20; captcha: z.string().min(1).max(16)

});

```



学年学期：



```ts

export const termQuerySchema = z.object({

&#x20; year: z.string().regex(/^\\d{4}$/),

&#x20; term: z.enum(\['1', '2', '3'])

});

```



\---



\## 24. Token 设计



个人版不需要复杂 JWT。



可以使用随机 token：



```text

crypto.randomUUID() + random bytes

```



要求：



```text

1\. token 存在 MemorySessionStore。

2\. token 默认 2 小时过期。

3\. 服务重启后 token 失效。

4\. Authorization 使用 Bearer token。

```



不要求实现 refresh token。



\---



\## 25. 日志脱敏



实现：



```ts

export function sanitizeLog(input: unknown): unknown;

```



必须脱敏字段：



```text

password

cookie

set-cookie

authorization

captcha

idCard

phone

email

score

```



注意：



```text

成绩字段 score 默认不进入日志。

如果日志对象中出现 score，也要脱敏。

```



\---



\## 26. 缓存策略



个人版缓存使用 SQLite。



缓存策略：



```text

profile: 24 小时

schedule: 6 小时

grades: 1 小时

exams: 6 小时

```



缓存读取流程：



```text

1\. 请求进入 service。

2\. 根据 token 找到 session。

3\. 生成 cache key。

4\. 如果缓存存在且未过期，直接返回。

5\. 如果缓存不存在或已过期，请求正方系统。

6\. 解析结果。

7\. 写入 SQLite cache。

8\. 返回结果。

```



支持手动刷新参数：



```http

GET /api/v1/schedule?year=2025\&term=1\&refresh=true

```



当 `refresh=true` 时跳过缓存，重新请求正方。



\---



\## 27. 路由层要求



route 只做：



```text

1\. 参数校验

2\. 权限检查

3\. 调用 service

4\. 返回统一响应

```



不要在 route 中写：



```text

HTTP 请求正方

HTML 解析

Cookie 处理

数据库 SQL 细节

业务判断大段逻辑

```



\---



\## 28. Service 层要求



service 负责业务流程：



```text

AuthService:

\- login

\- continueLoginWithCaptcha

\- logout



ProfileService:

\- getProfile



ScheduleService:

\- getSchedule



GradeService:

\- getGrades



ExamService:

\- getExams

```



\---



\## 29. 安全要求



必须满足：



```text

1\. 不保存明文密码。

2\. 不保存验证码。

3\. 不持久化 Cookie。

4\. Cookie 只在当前进程内存中存在。

5\. 服务重启后需要重新登录。

6\. 日志必须脱敏。

7\. 登录接口限流。

8\. 查询接口限流。

9\. 查询接口必须要求 Bearer token。

10\. 不允许批量账号接口。

```



\---



\## 30. 测试要求



使用 Vitest。



必须生成：



```text

src/tests/parsers/profile.parser.test.ts

src/tests/parsers/schedule.parser.test.ts

src/tests/parsers/grade.parser.test.ts

src/tests/parsers/exam.parser.test.ts

src/tests/store/MemorySessionStore.test.ts

src/tests/store/MemoryCaptchaStore.test.ts

src/tests/security/sanitizeLog.test.ts

src/tests/common/response.test.ts

```



测试 fixture：



```text

src/tests/fixtures/profile.html

src/tests/fixtures/schedule.html

src/tests/fixtures/grades.html

src/tests/fixtures/exams.html

src/tests/fixtures/login-page.html

```



测试要求：



```text

1\. parser 能解析正常 HTML。

2\. parser 对缺失字段容错。

3\. parser 遇到登录页能识别 session 失效。

4\. MemorySessionStore 能正确过期。

5\. MemoryCaptchaStore 能正确过期。

6\. sanitizeLog 能脱敏 password、cookie、authorization、captcha。

7\. response 格式稳定。

```



\---



\## 31. package.json scripts



生成：



```json

{

&#x20; "scripts": {

&#x20;   "dev": "tsx watch src/server.ts",

&#x20;   "build": "tsc -p tsconfig.json",

&#x20;   "start": "node dist/server.js",

&#x20;   "lint": "eslint src --ext .ts",

&#x20;   "format": "prettier --write .",

&#x20;   "test": "vitest run",

&#x20;   "test:watch": "vitest"

&#x20; }

}

```



\---



\## 32. Docker 要求



Docker 是可选能力，但请生成。



`docker-compose.yml` 只需要 API 服务，不需要 Redis：



```yaml

services:

&#x20; api:

&#x20;   build: .

&#x20;   ports:

&#x20;     - "3000:3000"

&#x20;   env\_file:

&#x20;     - .env

&#x20;   volumes:

&#x20;     - ./data:/app/data

```



Dockerfile 使用多阶段构建：



```text

builder 阶段：

\- 安装依赖

\- 编译 TypeScript



runner 阶段：

\- 复制 dist

\- 复制 package.json

\- 复制 node\_modules

\- 暴露 3000

\- 启动 node dist/server.js

```



\---



\## 33. README 要求



README 必须包含：



```text

1\. 项目简介

2\. 功能范围

3\. 禁止事项

4\. 技术栈

5\. 本地启动

6\. 环境变量

7\. API 示例

8\. 缓存说明

9\. 会话说明

10\. Docker 启动

11\. 测试命令

12\. 常见问题

13\. 免责声明

```



免责声明必须包含：



```text

本项目仅用于用户授权后的个人教务信息查询。

不得用于未授权访问、批量账号测试、抢课、退课、绕过验证码或绕过学校风控。

使用者应遵守所在学校教务系统的使用规定。

本项目不是学校官方服务。

```



\---



\## 34. 第一阶段实现范围



请第一阶段只完成 MVP，不要过度实现。



必须完成：



```text

1\. 项目初始化

2\. Fastify 服务启动

3\. env 校验

4\. 学校配置

5\. 统一响应

6\. 统一错误

7\. MemorySessionStore

8\. MemoryCaptchaStore

9\. MemoryRateLimitStore

10\. SQLiteCacheStore

11\. ZFHttpClient

12\. GenericZFAdapter

13\. 登录两段式流程框架

14\. parser

15\. service

16\. route

17\. 测试 fixture

18\. 单元测试

19\. README

20\. Dockerfile

21\. docker-compose.yml

```



第一阶段不要求真实学校登录完全可用，但架构必须能接入真实抓包参数。



如果真实正方接口路径不确定，请保留配置项和 TODO，不要硬编码某个学校的真实逻辑。



\---



\## 35. Codex 执行顺序



请严格按顺序实现：



```text

1\. 初始化 package.json、tsconfig、eslint、prettier

2\. 创建目录结构

3\. 实现 common/errors.ts

4\. 实现 common/response.ts

5\. 实现 common/decodeResponse.ts

6\. 实现 config/env.ts

7\. 实现 config/schools.ts

8\. 实现 zf/types

9\. 实现 security/sanitizeLog.ts

10\. 实现 store/MemorySessionStore.ts

11\. 实现 store/MemoryCaptchaStore.ts

12\. 实现 store/MemoryRateLimitStore.ts

13\. 实现 db/sqlite.ts

14\. 实现 db/schema.sql

15\. 实现 store/SQLiteCacheStore.ts

16\. 实现 zf/client/ZFHttpClient.ts

17\. 实现 zf/client/ZFSession.ts

18\. 实现 zf/login/loginStateMachine.ts

19\. 实现 zf/adapters/BaseZFAdapter.ts

20\. 实现 zf/adapters/GenericZFAdapter.ts

21\. 实现 zf/adapters/AdapterFactory.ts

22\. 实现 parsers

23\. 实现 services

24\. 实现 routes

25\. 实现 app.ts

26\. 实现 server.ts

27\. 实现测试 fixtures

28\. 实现 Vitest 测试

29\. 实现 Dockerfile

30\. 实现 docker-compose.yml

31\. 实现 README

32\. 运行 build、lint、test，并修复错误

```



\---



\## 36. 质量门槛



最终必须满足：



```text

pnpm install 成功

pnpm build 通过

pnpm test 通过

pnpm lint 通过

pnpm dev 可以启动服务

TypeScript 严格模式无报错

没有 Redis 依赖

没有 PostgreSQL 依赖

没有明文密码落库

没有 Cookie 日志输出

日志脱敏测试通过

parser 测试通过

README 可指导本地启动

```



\---



\## 37. 重要实现约束



请严格遵守：



```text

1\. 不要使用 Redis。

2\. 不要使用 PostgreSQL。

3\. 不要使用复杂 ORM。

4\. 不要做多用户后台。

5\. 不要实现抢课。

6\. 不要实现退课。

7\. 不要实现验证码破解。

8\. 不要把所有逻辑写进 route。

9\. route 只负责校验和调用 service。

10\. service 负责业务流程。

11\. adapter 负责教务系统差异。

12\. client 负责 HTTP、Cookie、编码。

13\. parser 负责 HTML 解析。

14\. store 负责本地状态和缓存。

15\. security 负责 token、脱敏、加密工具。

16\. common 负责错误、响应、工具函数。

```



\---



\## 38. 生成代码风格



代码风格要求：



```text

函数短小

类型明确

不要滥用 any

不要使用全局变量乱存用户数据

不要吞异常

不要 console.log 敏感信息

优先 async/await

错误统一抛 AppError

返回值使用明确接口

parser 写成纯函数

测试覆盖核心逻辑

```



\---



\## 39. 当前任务



请现在开始生成完整项目代码。



目标是让以下命令可用：



```bash

pnpm install

pnpm build

pnpm test

pnpm dev

```



最终输出：



```text

1\. 完整文件树

2\. 每个文件的代码

3\. 启动方式

4\. 测试方式

5\. 需要后续根据真实学校抓包补充的 TODO 列表

```




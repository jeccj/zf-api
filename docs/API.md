# zf-api API 调用文档

本文档描述 `zf-api` 的 HTTP 调用方式。所有业务接口统一使用 `/api/v1` 前缀，所有响应均为 JSON。

## 基本信息

默认服务地址：

```text
http://localhost:3000
```

健康检查：

```http
GET /health
```

响应：

```json
{
  "ok": true
}
```

## 统一响应

成功响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": {},
  "requestId": "request-id"
}
```

失败响应：

```json
{
  "code": 2001,
  "message": "invalid term query",
  "data": null,
  "requestId": "request-id"
}
```

常用错误码：

| code | 含义 |
| --- | --- |
| `0` | 成功 |
| `1001` | 需要验证码 |
| `1002` | 账号、密码或验证码错误 |
| `1003` | 会话过期 |
| `1004` | 验证码状态无效或过期 |
| `1006` | 教务系统请求超时 |
| `2001` | 参数错误 |
| `2002` | 未认证或缺少 Bearer token |
| `2004` | 请求过于频繁 |
| `5000` | 服务内部错误 |

## 学校代码

| schoolCode | 学校 | 登录方式 |
| --- | --- | --- |
| `demo` | 示例学校 | 通用正方账号密码 + 手动验证码流程 |
| `zjut` | 浙江工业大学 | 浙工大统一认证 CAS |

调用真实学校接口时请控制请求频率，不要循环登录或高频刷新。

浙工大适配说明：

- 课表接口解析正方 JSON `kbList`。
- 成绩接口解析正方分页 JSON `items`。
- 考试接口使用真实页面 action `/jwglxt/kwgl/kscx_cxXsksxxIndex.html?doType=query&gnmkdm=N358105`，解析分页 JSON `items`。
- API 调用方仍然使用 `term=1/2/3`；adapter 内部映射正方学期码。

## 认证流程

### 登录

```http
POST /api/v1/auth/login
Content-Type: application/json
```

请求体：

```json
{
  "schoolCode": "zjut",
  "studentId": "你的学号",
  "password": "你的密码"
}
```

登录成功：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "token": "local-token",
    "expiresIn": 7200
  },
  "requestId": "request-id"
}
```

需要验证码：

```json
{
  "code": 1001,
  "message": "need captcha",
  "data": {
    "captchaId": "uuid",
    "captchaImageBase64": "data:image/png;base64,..."
  },
  "requestId": "request-id"
}
```

curl 示例：

```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "content-type: application/json" \
  -d '{"schoolCode":"zjut","studentId":"你的学号","password":"你的密码"}'
```

### 验证码继续登录

仅当登录接口返回 `code=1001` 时调用。

```http
POST /api/v1/auth/login/captcha
Content-Type: application/json
```

请求体：

```json
{
  "captchaId": "uuid",
  "captcha": "abcd"
}
```

成功响应同登录成功响应。

curl 示例：

```bash
curl -X POST http://localhost:3000/api/v1/auth/login/captcha \
  -H "content-type: application/json" \
  -d '{"captchaId":"uuid","captcha":"abcd"}'
```

### 登出

```http
POST /api/v1/auth/logout
Authorization: Bearer <token>
```

响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "success": true
  },
  "requestId": "request-id"
}
```

## 查询接口

查询接口都需要：

```http
Authorization: Bearer <token>
```

`year` 为四位学年，例如 `2025`。`term` 可取 `1`、`2`、`3`。支持 `refresh=true` 跳过 SQLite 缓存。

### 查询个人信息

```http
GET /api/v1/profile?refresh=false
Authorization: Bearer <token>
```

响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": {
    "studentId": "20240001",
    "name": "张三",
    "college": "计算机学院",
    "major": "软件工程",
    "className": "软工2401",
    "grade": "2024",
    "campus": "主校区"
  },
  "requestId": "request-id"
}
```

curl 示例：

```bash
curl "http://localhost:3000/api/v1/profile" \
  -H "authorization: Bearer <token>"
```

### 查询课表

```http
GET /api/v1/schedule?year=2025&term=2&refresh=false
Authorization: Bearer <token>
```

响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "courseName": "数据结构",
      "teacher": "李老师",
      "weekday": 1,
      "startSection": 1,
      "endSection": 2,
      "weeks": [1, 2, 3, 4, 5, 6, 7, 8],
      "classroom": "A101",
      "campus": "主校区",
      "rawText": "数据结构 李老师 1 1-2 1-8周 A101 主校区"
    }
  ],
  "requestId": "request-id"
}
```

curl 示例：

```bash
curl "http://localhost:3000/api/v1/schedule?year=2025&term=2" \
  -H "authorization: Bearer <token>"
```

强制刷新：

```bash
curl "http://localhost:3000/api/v1/schedule?year=2025&term=2&refresh=true" \
  -H "authorization: Bearer <token>"
```

### 查询成绩

```http
GET /api/v1/grades?year=2025&term=2&refresh=false
Authorization: Bearer <token>
```

响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "courseName": "高等数学",
      "credit": 4,
      "score": "89",
      "gradePoint": 3.7,
      "courseType": "必修",
      "examType": "正常考试",
      "year": "2025",
      "term": "2"
    }
  ],
  "requestId": "request-id"
}
```

正方 JSON 字段映射：

| 输出字段 | 常见原始字段 |
| --- | --- |
| `courseName` | `kcmc` |
| `credit` | `xf` |
| `score` | `cj`、`bfzcj`、`zcj` |
| `gradePoint` | `jd` |
| `courseType` | `kcxzmc`、`kclbmc` |
| `examType` | `ksxz`、`khfsmc` |
| `year` | `xnm`、`xnmc` |
| `term` | `xqm`、`xqmmc` |

curl 示例：

```bash
curl "http://localhost:3000/api/v1/grades?year=2025&term=2" \
  -H "authorization: Bearer <token>"
```

### 查询考试安排

```http
GET /api/v1/exams?year=2025&term=2&refresh=false
Authorization: Bearer <token>
```

响应：

```json
{
  "code": 0,
  "message": "ok",
  "data": [
    {
      "courseName": "大学英语",
      "examTime": "2026-01-12 09:00-11:00",
      "location": "B203",
      "seatNumber": "15",
      "examType": "期末"
    }
  ],
  "requestId": "request-id"
}
```

浙工大考试 JSON 字段映射：

| 输出字段 | 常见原始字段 |
| --- | --- |
| `courseName` | `kcmc` |
| `examTime` | `kssj`、`sksj` |
| `location` | `cdmc`、`jxdd`、`cdjc` |
| `seatNumber` | `zwh` |
| `examType` | `ksmc`、`ksfs`、`khfs` |

curl 示例：

```bash
curl "http://localhost:3000/api/v1/exams?year=2025&term=2" \
  -H "authorization: Bearer <token>"
```

## JavaScript 调用示例

```ts
const baseUrl = 'http://localhost:3000';

const loginResponse = await fetch(`${baseUrl}/api/v1/auth/login`, {
  method: 'POST',
  headers: {
    'content-type': 'application/json'
  },
  body: JSON.stringify({
    schoolCode: 'zjut',
    studentId: '你的学号',
    password: '你的密码'
  })
});

const loginPayload = await loginResponse.json();
if (loginPayload.code !== 0) {
  throw new Error(loginPayload.message);
}

const token = loginPayload.data.token;
const scheduleResponse = await fetch(`${baseUrl}/api/v1/schedule?year=2025&term=2`, {
  headers: {
    authorization: `Bearer ${token}`
  }
});

const schedulePayload = await scheduleResponse.json();
console.log(schedulePayload.data);
```

## 安全建议

- 不要把用户密码写进 `.env`、日志、README、测试或前端仓库。
- 不要循环登录或高频 `refresh=true`，避免触发学校风控。
- token 只代表本地进程内会话，服务重启后需要重新登录。
- 本项目不是学校官方服务，请遵守学校教务系统使用规定。

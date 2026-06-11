export const indexPageHtml = String.raw`<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>zf-api 状态测试台</title>
    <style>
      :root {
        color-scheme: dark;
        --bg: #0b0f14;
        --panel: rgba(18, 27, 38, 0.86);
        --panel-strong: rgba(26, 39, 54, 0.96);
        --line: rgba(151, 181, 210, 0.18);
        --text: #e8f0f7;
        --muted: #8ca1b7;
        --accent: #70e4c8;
        --accent-2: #f6c66e;
        --bad: #ff6b7a;
        --ok: #76e08d;
        --shadow: 0 24px 70px rgba(0, 0, 0, 0.42);
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        color: var(--text);
        font-family: ui-monospace, "Cascadia Code", "SFMono-Regular", Menlo, Consolas, "Liberation Mono", monospace;
        background:
          radial-gradient(circle at 12% 8%, rgba(112,228,200,0.2), transparent 28rem),
          radial-gradient(circle at 92% 16%, rgba(246,198,110,0.15), transparent 30rem),
          linear-gradient(135deg, #080a0f 0%, #0f1a22 52%, #081015 100%);
      }
      main { width: min(1180px, calc(100% - 32px)); margin: 0 auto; padding: 42px 0 56px; }
      .hero { display: grid; grid-template-columns: 1.2fr 0.8fr; gap: 20px; align-items: stretch; margin-bottom: 20px; }
      .card { border: 1px solid var(--line); border-radius: 28px; background: var(--panel); box-shadow: var(--shadow); backdrop-filter: blur(18px); }
      .intro { padding: 32px; position: relative; overflow: hidden; }
      .intro::after { content: ""; position: absolute; inset: auto -80px -140px auto; width: 280px; height: 280px; border-radius: 999px; border: 1px solid rgba(112,228,200,0.25); background: rgba(112,228,200,0.07); }
      h1 { margin: 0 0 12px; font-size: clamp(32px, 5vw, 58px); letter-spacing: -0.08em; line-height: 0.95; }
      .subtitle { margin: 0; max-width: 760px; color: var(--muted); line-height: 1.8; }
      .signal { display: flex; flex-direction: column; justify-content: space-between; padding: 26px; background: var(--panel-strong); }
      .signal strong { color: var(--accent); font-size: 13px; letter-spacing: 0.16em; text-transform: uppercase; }
      .base-line { overflow-wrap: anywhere; color: var(--muted); line-height: 1.6; }
      .signal-stats { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 12px; margin-top: 16px; }
      .stat-box { padding: 12px; border-radius: 14px; background: rgba(5,10,16,0.5); border: 1px solid var(--line); text-align: center; }
      .stat-box .stat-num { font-size: 28px; font-weight: 800; line-height: 1; }
      .stat-box .stat-label { margin-top: 4px; font-size: 11px; color: var(--muted); letter-spacing: 0.08em; text-transform: uppercase; }
      .stat-box.ok .stat-num { color: var(--ok); }
      .stat-box.fail .stat-num { color: var(--bad); }
      .grid { display: grid; grid-template-columns: 380px 1fr; gap: 20px; }
      section { padding: 22px; }
      h2 { margin: 0 0 18px; font-size: 16px; letter-spacing: -0.02em; }
      label { display: block; margin: 14px 0 7px; color: var(--muted); font-size: 12px; }
      input, select {
        width: 100%; height: 42px; border: 1px solid var(--line); border-radius: 14px;
        padding: 0 13px; color: var(--text); background: rgba(5,10,16,0.7); outline: none;
        transition: border-color 0.2s, box-shadow 0.2s;
      }
      input:focus, select:focus { border-color: rgba(112,228,200,0.72); box-shadow: 0 0 0 4px rgba(112,228,200,0.08); }
      .row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
      .actions { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 18px; }
      .actions.row3 { grid-template-columns: 1fr 1fr 1fr; }
      button {
        min-height: 42px; border: 0; border-radius: 14px; padding: 0 14px;
        color: #06100d; font-weight: 800; cursor: pointer;
        background: linear-gradient(135deg, var(--accent), #a9f4d7);
        transition: opacity 0.2s, transform 0.1s;
      }
      button:active:not(:disabled) { transform: scale(0.97); }
      button.secondary { color: var(--text); background: rgba(255,255,255,0.08); border: 1px solid var(--line); }
      button.warn { color: #1c1202; background: linear-gradient(135deg, var(--accent-2), #ffe1a2); }
      button:disabled { cursor: not-allowed; opacity: 0.5; }
      .captcha-box { display: none; margin-top: 16px; padding: 14px; border: 1px dashed rgba(246,198,110,0.5); border-radius: 18px; }
      .captcha-box img { display: block; max-width: 100%; margin-bottom: 10px; border-radius: 10px; background: white; }
      .progress-bar { display: none; height: 4px; margin-top: 16px; border-radius: 2px; background: rgba(255,255,255,0.06); overflow: hidden; }
      .progress-bar.active { display: block; }
      .progress-bar .fill { height: 100%; width: 0%; border-radius: 2px; background: linear-gradient(90deg, var(--accent), var(--accent-2)); transition: width 0.3s ease; }
      .status-list { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
      .status { min-height: 110px; padding: 16px; border: 1px solid var(--line); border-radius: 20px; background: rgba(5,10,16,0.5); transition: border-color 0.3s; }
      .status.running { border-color: rgba(112,228,200,0.35); }
      .status .meta { display: flex; align-items: center; justify-content: space-between; margin-bottom: 6px; }
      .status .meta .label { color: var(--text); font-size: 13px; font-weight: 600; }
      .status .meta .time { color: var(--muted); font-size: 11px; }
      .status .top { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
      .btn-test { min-height: 30px; padding: 4px 12px; font-size: 11px; font-weight: 700; border: 0; border-radius: 10px; cursor: pointer; color: #06100d; background: linear-gradient(135deg, var(--accent), #a9f4d7); transition: opacity 0.2s, transform 0.1s; }
      .btn-test:active { transform: scale(0.95); }
      .btn-test:disabled { cursor: not-allowed; opacity: 0.4; }
      .badge { padding: 4px 8px; border-radius: 999px; color: var(--muted); background: rgba(255,255,255,0.08); font-size: 11px; white-space: nowrap; }
      .badge.ok { color: #07150b; background: var(--ok); }
      .badge.bad { color: #210308; background: var(--bad); }
      .badge.run { color: #06100d; background: var(--accent); animation: pulse 1.2s ease-in-out infinite; }
      @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.5; } }
      .message { color: var(--muted); line-height: 1.6; white-space: pre-wrap; word-break: break-word; font-size: 12px; }
      .output-header { display: flex; align-items: center; justify-content: space-between; margin-top: 18px; margin-bottom: 8px; }
      .output-header strong { font-size: 14px; }
      pre { max-height: 340px; overflow: auto; margin: 0; padding: 16px; border-radius: 18px; color: #d5e7f5; background: rgba(0,0,0,0.38); border: 1px solid var(--line); font-size: 12px; line-height: 1.55; white-space: pre-wrap; word-break: break-word; }
      .tip { margin-top: 14px; padding: 10px 14px; border-radius: 12px; background: rgba(112,228,200,0.06); border: 1px solid rgba(112,228,200,0.15); color: var(--muted); font-size: 12px; line-height: 1.6; }
      @media (max-width: 900px) {
        .hero, .grid { grid-template-columns: 1fr; }
        .status-list { grid-template-columns: 1fr; }
        .actions.row3 { grid-template-columns: 1fr 1fr; }
      }
    </style>
  </head>
  <body>
    <main>
      <div class="hero">
        <section class="card intro">
          <h1>zf-api 状态测试台</h1>
          <p class="subtitle">用一个页面巡检健康检查、登录、个人信息、课表、成绩、考试安排和登出。密码只用于当前页面内存中的一次请求，不写入本地存储。</p>
        </section>
        <section class="card signal">
          <strong>Base URL</strong>
          <div class="base-line" id="basePreview"></div>
          <div class="signal-stats">
            <div class="stat-box" id="statTotal"><div class="stat-num">0</div><div class="stat-label">Total</div></div>
            <div class="stat-box ok" id="statOk"><div class="stat-num">0</div><div class="stat-label">OK</div></div>
            <div class="stat-box fail" id="statFail"><div class="stat-num">0</div><div class="stat-label">Fail</div></div>
          </div>
        </section>
      </div>
      <div class="grid">
        <section class="card">
          <h2>请求参数</h2>
          <label for="baseUrl">API Base URL</label>
          <input id="baseUrl" autocomplete="off" />
          <div class="row">
            <div><label for="schoolCode">schoolCode</label><select id="schoolCode"><option value="zjut">zjut</option><option value="demo">demo</option></select></div>
            <div></div>
          </div>
          <label for="studentId">studentId</label>
          <input id="studentId" autocomplete="username" placeholder="请输入学号" />
          <label for="password">password</label>
          <input id="password" type="password" autocomplete="current-password" placeholder="只保存在当前页面内存" />
          <div class="row">
            <div><label for="year">year</label><input id="year" value="2025" inputmode="numeric" /></div>
            <div><label for="term">term</label><select id="term"><option value="1">1</option><option value="2" selected>2</option><option value="3">3</option></select></div>
          </div>
          <label for="token">Bearer token</label>
          <input id="token" autocomplete="off" placeholder="登录成功后自动填入，也可手动粘贴" />
          <div class="captcha-box" id="captchaBox">
            <img id="captchaImage" alt="验证码图片" />
            <label for="captcha">captcha</label>
            <input id="captcha" autocomplete="off" placeholder="手动输入验证码" />
            <div class="actions">
              <button id="continueLogin" class="warn">提交验证码</button>
              <button id="clearCaptcha" class="secondary">清除验证码</button>
            </div>
          </div>
          <div class="progress-bar" id="progressBar"><div class="fill" id="progressFill"></div></div>
          <div class="actions">
            <button id="runAll">一键巡检</button>
            <button id="health" class="secondary">健康检查</button>
            <button id="login">登录</button>
            <button id="logout" class="secondary">登出</button>
          </div>
          <div class="actions row3">
            <button id="clearOutput" class="secondary">清空输出</button>
            <button id="exportConfig" class="secondary">导出配置</button>
            <button id="importConfig" class="secondary">导入配置</button>
          </div>
          <input type="file" id="importFile" accept=".json" style="display:none" />
          <div class="tip"><strong>提示</strong>：baseUrl、schoolCode、studentId、year、term 会自动保存到本地存储。密码和 token 不会持久化。巡检按顺序执行：health → login → profile → schedule → grades → exams → logout。</div>
        </section>
        <section class="card">
          <h2>API 状态</h2>
          <div class="status-list" id="statusList"></div>
          <div class="output-header"><strong>响应详情</strong></div>
          <pre id="output">等待请求...</pre>
        </section>
      </div>
    </main>
  </body>
</html>`;

const _script = `
var endpoints = [
  { key: "health", label: "GET /health" },
  { key: "login", label: "POST /auth/login" },
  { key: "profile", label: "GET /profile" },
  { key: "schedule", label: "GET /schedule" },
  { key: "grades", label: "GET /grades" },
  { key: "exams", label: "GET /exams" },
  { key: "logout", label: "POST /auth/logout" }
];
var persistKeys = ["baseUrl", "schoolCode", "studentId", "year", "term"];
var state = { token: "", captchaId: "", results: { ok: 0, fail: 0, total: 0 } };

function $(id) { return document.getElementById(id); }

function defaultBaseUrl() {
  if (location.protocol === "http:" || location.protocol === "https:") return location.origin;
  return "https://api.muelsyse.online";
}

function loadPersisted() {
  for (var i = 0; i < persistKeys.length; i++) {
    var key = persistKeys[i];
    var val = localStorage.getItem("zfapi_" + key);
    if (val !== null && $(key)) $(key).value = val;
  }
}

function savePersisted() {
  for (var i = 0; i < persistKeys.length; i++) {
    var key = persistKeys[i];
    if ($(key)) localStorage.setItem("zfapi_" + key, $(key).value);
  }
}

function updateStats() {
  $("statTotal").querySelector(".stat-num").textContent = state.results.total;
  $("statOk").querySelector(".stat-num").textContent = state.results.ok;
  $("statFail").querySelector(".stat-num").textContent = state.results.fail;
}

function resetStats() {
  state.results = { ok: 0, fail: 0, total: 0 };
  updateStats();
}

function setProgress(pct) { $("progressFill").style.width = pct + "%"; }
function showProgress(show) { $("progressBar").className = show ? "progress-bar active" : "progress-bar"; }

function renderStatuses() {
  var html = "";
  for (var i = 0; i < endpoints.length; i++) {
    var ep = endpoints[i];
    html += '<div class="status" id="card-' + ep.key + '">'
      + '<div class="meta"><span class="label">' + ep.label + '</span>'
      + '<span class="time" id="time-' + ep.key + '"></span></div>'
      + '<div class="top"><span class="badge">idle</span>'
      + '<button class="btn-test" data-ep="' + ep.key + '">测试</button></div>'
      + '<div class="message">尚未请求</div></div>';
  }
  $("statusList").innerHTML = html;
  var btns = document.querySelectorAll(".btn-test");
  for (var j = 0; j < btns.length; j++) {
    btns[j].addEventListener("click", function() { testEndpoint(this.getAttribute("data-ep")); });
  }
}

function testEndpoint(key) {
  var map = {
    health: function() { return checkHealth(); },
    login: function() { return login(); },
    profile: function() { return queryEndpoint("profile", "/api/v1/profile?refresh=true"); },
    schedule: function() {
      var y = encodeURIComponent($("year").value.trim());
      var t = encodeURIComponent($("term").value);
      return queryEndpoint("schedule", "/api/v1/schedule?year=" + y + "&term=" + t + "&refresh=true");
    },
    grades: function() {
      var y = encodeURIComponent($("year").value.trim());
      var t = encodeURIComponent($("term").value);
      return queryEndpoint("grades", "/api/v1/grades?year=" + y + "&term=" + t + "&refresh=true");
    },
    exams: function() {
      var y = encodeURIComponent($("year").value.trim());
      var t = encodeURIComponent($("term").value);
      return queryEndpoint("exams", "/api/v1/exams?year=" + y + "&term=" + t + "&refresh=true");
    },
    logout: function() { return logout(); }
  };
  var fn = map[key];
  if (fn) fn();
}

function setStatus(key, status, message) {
  var card = $("card-" + key);
  if (!card) return;
  var badge = card.querySelector(".badge");
  badge.textContent = status;
  badge.className = "badge " + (status === "ok" ? "ok" : status === "fail" ? "bad" : status === "run" ? "run" : "");
  card.className = "status" + (status === "run" ? " running" : "");
  card.querySelector(".message").textContent = message;
}

function setDuration(key, ms) {
  var el = $("time-" + key);
  if (el) el.textContent = ms != null ? ms + " ms" : "";
}

function recordResult(ok) {
  state.results.total++;
  if (ok) state.results.ok++; else state.results.fail++;
  updateStats();
}

function writeOutput(payload) { $("output").textContent = JSON.stringify(payload, null, 2); }

function clearOutput() {
  $("output").textContent = "等待请求...";
  resetStats();
  for (var i = 0; i < endpoints.length; i++) {
    setStatus(endpoints[i].key, "", "尚未请求");
    setDuration(endpoints[i].key, null);
  }
}

function compact(payload) {
  if (!payload || typeof payload !== "object") return payload;
  var data = payload.data;
  var shape;
  if (Array.isArray(data)) shape = { type: "array", count: data.length };
  else if (data && typeof data === "object") shape = { type: "object", keys: Object.keys(data) };
  else shape = data;
  return { code: payload.code, message: payload.message, requestId: payload.requestId, dataShape: shape };
}

async function requestJson(path, options) {
  var t0 = performance.now();
  var response = await fetch(apiBase() + path, options || {});
  var text = await response.text();
  var elapsed = Math.round(performance.now() - t0);
  var payload;
  try { payload = text ? JSON.parse(text) : null; } catch(e) { payload = { raw: text.slice(0, 500) }; }
  return { response: response, payload: payload, elapsed: elapsed };
}

function apiBase() { return $("baseUrl").value.replace(/\\/+$/, ""); }
function authHeaders() { var t = $("token").value.trim() || state.token; return t ? { authorization: "Bearer " + t } : {}; }

async function checkHealth() {
  setStatus("health", "run", "请求中...");
  setDuration("health", null);
  try {
    var r = await requestJson("/health");
    var ok = r.response.ok;
    setStatus("health", ok ? "ok" : "fail", r.response.status + " " + JSON.stringify(r.payload));
    setDuration("health", r.elapsed);
    writeOutput(r.payload);
    recordResult(ok);
    return ok;
  } catch (e) {
    setStatus("health", "fail", e.message);
    setDuration("health", null);
    writeOutput({ error: e.message });
    recordResult(false);
    return false;
  }
}

async function login() {
  setStatus("login", "run", "请求中...");
  setDuration("login", null);
  clearCaptcha(false);
  try {
    var r = await requestJson("/api/v1/auth/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ schoolCode: $("schoolCode").value, studentId: $("studentId").value.trim(), password: $("password").value })
    });
    var p = r.payload;
    if (p && p.code === 0 && p.data && p.data.token) {
      state.token = p.data.token;
      $("token").value = state.token;
      setStatus("login", "ok", "登录成功，token 已写入输入框");
      setDuration("login", r.elapsed);
      recordResult(true);
    } else if (p && p.code === 1001 && p.data) {
      state.captchaId = p.data.captchaId;
      $("captchaImage").src = p.data.captchaImageBase64;
      $("captchaBox").style.display = "block";
      setStatus("login", "run", "需要验证码，请输入后提交");
      setDuration("login", r.elapsed);
    } else {
      setStatus("login", "fail", r.response.status + " " + JSON.stringify(compact(p)));
      setDuration("login", r.elapsed);
      recordResult(false);
    }
    writeOutput(p);
    return p;
  } catch (e) {
    setStatus("login", "fail", e.message);
    setDuration("login", null);
    writeOutput({ error: e.message });
    recordResult(false);
    return null;
  }
}

async function continueLogin() {
  setStatus("login", "run", "提交验证码...");
  setDuration("login", null);
  try {
    var r = await requestJson("/api/v1/auth/login/captcha", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ captchaId: state.captchaId, captcha: $("captcha").value.trim() })
    });
    var p = r.payload;
    if (p && p.code === 0 && p.data && p.data.token) {
      state.token = p.data.token;
      $("token").value = state.token;
      clearCaptcha(false);
      setStatus("login", "ok", "验证码登录成功");
      setDuration("login", r.elapsed);
      recordResult(true);
    } else {
      setStatus("login", "fail", JSON.stringify(compact(p)));
      setDuration("login", r.elapsed);
      recordResult(false);
    }
    writeOutput(p);
  } catch (e) {
    setStatus("login", "fail", e.message);
    setDuration("login", null);
    writeOutput({ error: e.message });
    recordResult(false);
  }
}

function clearCaptcha(resetStatus) {
  state.captchaId = "";
  $("captcha").value = "";
  $("captchaImage").removeAttribute("src");
  $("captchaBox").style.display = "none";
  if (resetStatus !== false) { setStatus("login", "idle", "验证码已清除"); setDuration("login", null); }
}

async function queryEndpoint(key, path) {
  setStatus(key, "run", "请求中...");
  setDuration(key, null);
  try {
    var r = await requestJson(path, { headers: authHeaders() });
    var ok = r.response.ok && r.payload && r.payload.code === 0;
    setStatus(key, ok ? "ok" : "fail", JSON.stringify(compact(r.payload)));
    setDuration(key, r.elapsed);
    writeOutput(r.payload);
    recordResult(ok);
    return ok;
  } catch (e) {
    setStatus(key, "fail", e.message);
    setDuration(key, null);
    writeOutput({ error: e.message });
    recordResult(false);
    return false;
  }
}

async function logout() {
  setStatus("logout", "run", "请求中...");
  setDuration("logout", null);
  try {
    var r = await requestJson("/api/v1/auth/logout", { method: "POST", headers: authHeaders() });
    var ok = r.response.ok && r.payload && r.payload.code === 0;
    if (ok) { state.token = ""; $("token").value = ""; }
    setStatus("logout", ok ? "ok" : "fail", JSON.stringify(compact(r.payload)));
    setDuration("logout", r.elapsed);
    writeOutput(r.payload);
    recordResult(ok);
    return ok;
  } catch (e) {
    setStatus("logout", "fail", e.message);
    setDuration("logout", null);
    writeOutput({ error: e.message });
    recordResult(false);
    return false;
  }
}

async function runAll() {
  resetStats();
  showProgress(true);
  setProgress(0);
  var ok = await checkHealth();
  setProgress(14);
  if (!$("token").value.trim()) {
    var p = await login();
    setProgress(28);
    if (!p || p.code !== 0) { setTimeout(function() { showProgress(false); }, 600); return; }
  } else { setProgress(28); }
  await queryEndpoint("profile", "/api/v1/profile?refresh=true");
  setProgress(42);
  var y = encodeURIComponent($("year").value.trim());
  var t = encodeURIComponent($("term").value);
  await queryEndpoint("schedule", "/api/v1/schedule?year=" + y + "&term=" + t + "&refresh=true");
  setProgress(56);
  await queryEndpoint("grades", "/api/v1/grades?year=" + y + "&term=" + t + "&refresh=true");
  setProgress(70);
  await queryEndpoint("exams", "/api/v1/exams?year=" + y + "&term=" + t + "&refresh=true");
  setProgress(84);
  await logout();
  setProgress(100);
  setTimeout(function() { showProgress(false); }, 600);
}

function exportConfig() {
  var config = {};
  for (var i = 0; i < persistKeys.length; i++) config[persistKeys[i]] = $(persistKeys[i]) ? $(persistKeys[i]).value : "";
  var blob = new Blob([JSON.stringify(config, null, 2)], { type: "application/json" });
  var url = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = url; a.download = "zf-api-config.json"; a.click();
  URL.revokeObjectURL(url);
}

function importConfig(e) {
  var file = e.target.files && e.target.files[0];
  if (!file) return;
  var reader = new FileReader();
  reader.onload = function() {
    try {
      var config = JSON.parse(reader.result);
      for (var i = 0; i < persistKeys.length; i++) {
        if (config[persistKeys[i]] !== undefined && $(persistKeys[i])) $(persistKeys[i]).value = config[persistKeys[i]];
      }
      savePersisted();
      $("basePreview").textContent = $("baseUrl").value;
    } catch(ex) { alert("配置文件解析失败"); }
  };
  reader.readAsText(file);
  e.target.value = "";
}

function init() {
  loadPersisted();
  if (!$("baseUrl").value) $("baseUrl").value = defaultBaseUrl();
  $("basePreview").textContent = $("baseUrl").value;
  $("baseUrl").addEventListener("input", function() { $("basePreview").textContent = $("baseUrl").value; savePersisted(); });
  for (var i = 0; i < persistKeys.length; i++) {
    var el = $(persistKeys[i]);
    if (el) { el.addEventListener("input", savePersisted); el.addEventListener("change", savePersisted); }
  }
  $("health").addEventListener("click", checkHealth);
  $("login").addEventListener("click", login);
  $("continueLogin").addEventListener("click", continueLogin);
  $("clearCaptcha").addEventListener("click", clearCaptcha);
  $("logout").addEventListener("click", logout);
  $("runAll").addEventListener("click", runAll);
  $("clearOutput").addEventListener("click", clearOutput);
  $("exportConfig").addEventListener("click", exportConfig);
  $("importConfig").addEventListener("click", function() { $("importFile").click(); });
  $("importFile").addEventListener("change", importConfig);
  renderStatuses();
}

init();
`;

// Inject script into the HTML
export const finalHtml = indexPageHtml.replace('</body>', '<script>' + _script + '</script></body>');

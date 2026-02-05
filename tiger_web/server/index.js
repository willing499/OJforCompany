const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = process.env.PORT || 8000;
const DATA_PATH = path.join(__dirname, 'data.json');
const LOG_DIR = path.join(__dirname, 'logs');
const LOGIN_LOG = path.join(LOG_DIR, 'login.log');
const CODE_LOG = path.join(LOG_DIR, 'codes.log');
const CONTACT_LOG = path.join(LOG_DIR, 'contact.log');

function ensureStorage() {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_PATH)) {
    const initial = { users: [], codes: {}, sessions: {}, loginEvents: [], contactMessages: [] };
    fs.writeFileSync(DATA_PATH, JSON.stringify(initial, null, 2), 'utf8');
  }
}

function normalizeData(data) {
  let changed = false;
  if (!Array.isArray(data.users)) {
    data.users = [];
    changed = true;
  }
  if (!data.codes || typeof data.codes !== 'object') {
    data.codes = {};
    changed = true;
  }
  if (!data.sessions || typeof data.sessions !== 'object') {
    data.sessions = {};
    changed = true;
  }
  if (!Array.isArray(data.loginEvents)) {
    data.loginEvents = [];
    changed = true;
  }
  if (!Array.isArray(data.contactMessages)) {
    data.contactMessages = [];
    changed = true;
  }
  return changed;
}

function loadData() {
  ensureStorage();
  const raw = fs.readFileSync(DATA_PATH, 'utf8');
  const data = JSON.parse(raw);
  if (normalizeData(data)) {
    saveData(data);
  }
  return data;
}

function saveData(data) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
  });
  res.end(body);
}

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function parseJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1e6) {
        req.destroy();
        reject(new Error('Body too large'));
      }
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch (err) {
        reject(new Error('Invalid JSON'));
      }
    });
  });
}

function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function generateToken() {
  return crypto.randomBytes(24).toString('hex');
}

function logLine(filePath, line) {
  fs.appendFileSync(filePath, line + '\n', 'utf8');
}

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function isValidPhone(phone) {
  return /^1[3-9]\d{9}$/.test(phone);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function findUserByPhone(data, phone) {
  return data.users.find((user) => user.phone === phone);
}

function findUserById(data, id) {
  return data.users.find((user) => user.id === id);
}

function createUser(phone) {
  return {
    id: `user_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
    phone,
    name: '',
    email: '',
    currentStage: 0,
    passwordHash: '',
    passwordSalt: '',
  };
}

function hashPassword(password, salt) {
  return crypto.pbkdf2Sync(password, salt, 100000, 32, 'sha256').toString('hex');
}

function recordLoginEvent(data, event) {
  data.loginEvents.push(event);
  logLine(LOGIN_LOG, JSON.stringify(event));
}

function toPublicUser(user) {
  const { passwordHash, passwordSalt, ...rest } = user;
  return rest;
}

const server = http.createServer(async (req, res) => {
  setCors(res);
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  if (req.method === 'POST' && pathname === '/api/auth/send-code') {
    try {
      const body = await parseJsonBody(req);
      const phone = (body.phone || '').trim();
      if (!isValidPhone(phone)) {
        return sendJson(res, 400, { success: false, message: '手机号格式不正确', code: 'INVALID_PHONE' });
      }

      const data = loadData();
      const code = generateCode();
      data.codes[phone] = { code, expiresAt: Date.now() + 5 * 60 * 1000 };
      saveData(data);

      const logEntry = `${new Date().toISOString()} phone=${phone} code=${code}`;
      logLine(CODE_LOG, logEntry);
      console.log('[send-code]', logEntry);

      return sendJson(res, 200, { success: true, message: '验证码已发送', expiresIn: 300 });
    } catch (err) {
      return sendJson(res, 500, { success: false, message: err.message || '发送验证码失败' });
    }
  }

  if (req.method === 'POST' && pathname === '/api/auth/register') {
    try {
      const body = await parseJsonBody(req);
      const phone = (body.phone || '').trim();
      const password = (body.password || '').trim();

      if (!isValidPhone(phone)) {
        return sendJson(res, 400, { success: false, message: '手机号格式不正确', code: 'INVALID_PHONE' });
      }

      const data = loadData();
      if (password.length < 6) {
        return sendJson(res, 400, { success: false, message: '密码至少 6 位', code: 'INVALID_PASSWORD' });
      }

      const existing = findUserByPhone(data, phone);
      if (existing && existing.passwordHash) {
        return sendJson(res, 400, { success: false, message: '该手机号已被注册', code: 'PHONE_EXISTS' });
      }

      const salt = crypto.randomBytes(16).toString('hex');
      const passwordHash = hashPassword(password, salt);

      let user = existing;
      if (!user) {
        user = createUser(phone);
        data.users.push(user);
      }
      user.passwordSalt = salt;
      user.passwordHash = passwordHash;

      const token = generateToken();
      data.sessions[token] = { userId: user.id, createdAt: Date.now() };

      const event = {
        type: 'register',
        userId: user.id,
        phone: user.phone,
        ip: getClientIp(req),
        time: new Date().toISOString(),
      };
      recordLoginEvent(data, event);

      saveData(data);

      return sendJson(res, 200, {
        success: true,
        message: '注册成功',
        data: { token, user: toPublicUser(user) },
      });
    } catch (err) {
      return sendJson(res, 500, { success: false, message: err.message || '注册失败' });
    }
  }

  if (req.method === 'POST' && pathname === '/api/auth/login') {
    try {
      const body = await parseJsonBody(req);
      const phone = (body.phone || '').trim();
      const password = (body.password || '').trim();

      if (!isValidPhone(phone)) {
        return sendJson(res, 400, { success: false, message: '手机号格式不正确', code: 'INVALID_PHONE' });
      }

      const data = loadData();
      const user = findUserByPhone(data, phone);
      if (!user || !user.passwordHash || !user.passwordSalt) {
        return sendJson(res, 400, { success: false, message: '账号未注册密码', code: 'NO_PASSWORD' });
      }

      const passwordHash = hashPassword(password, user.passwordSalt);
      if (passwordHash !== user.passwordHash) {
        return sendJson(res, 400, { success: false, message: '手机号或密码错误', code: 'INVALID_PASSWORD' });
      }

      const token = generateToken();
      data.sessions[token] = { userId: user.id, createdAt: Date.now() };

      const event = {
        type: 'login',
        userId: user.id,
        phone: user.phone,
        ip: getClientIp(req),
        time: new Date().toISOString(),
      };
      recordLoginEvent(data, event);

      saveData(data);

      return sendJson(res, 200, {
        success: true,
        message: '登录成功',
        data: { token, user: toPublicUser(user) },
      });
    } catch (err) {
      return sendJson(res, 500, { success: false, message: err.message || '登录失败' });
    }
  }

  if (req.method === 'GET' && pathname === '/api/auth/me') {
    try {
      const auth = req.headers.authorization || '';
      const token = auth.startsWith('Bearer ') ? auth.slice(7) : '';
      if (!token) {
        return sendJson(res, 401, { success: false, message: 'Token 已过期', code: 'TOKEN_EXPIRED' });
      }

      const data = loadData();
      const session = data.sessions[token];
      if (!session) {
        return sendJson(res, 401, { success: false, message: 'Token 已过期', code: 'TOKEN_EXPIRED' });
      }

      const user = findUserById(data, session.userId);
      if (!user) {
        return sendJson(res, 401, { success: false, message: 'Token 已过期', code: 'TOKEN_EXPIRED' });
      }

      return sendJson(res, 200, { success: true, data: toPublicUser(user) });
    } catch (err) {
      return sendJson(res, 500, { success: false, message: err.message || '获取用户信息失败' });
    }
  }

  if (req.method === 'GET' && pathname === '/api/admin/logins') {
    const data = loadData();
    return sendJson(res, 200, { success: true, data: data.loginEvents });
  }

  if (req.method === 'POST' && pathname === '/api/contact') {
    try {
      const body = await parseJsonBody(req);
      const name = (body.name || '').trim();
      const email = (body.email || '').trim();
      const phone = (body.phone || '').trim();
      const company = (body.company || '').trim();
      const message = (body.message || '').trim();

      if (!name || !email || !phone || !company || !message) {
        return sendJson(res, 400, { success: false, message: '请完整填写信息' });
      }
      if (!isValidEmail(email)) {
        return sendJson(res, 400, { success: false, message: '邮箱格式不正确' });
      }
      if (!isValidPhone(phone)) {
        return sendJson(res, 400, { success: false, message: '手机号格式不正确' });
      }

      const data = loadData();
      const entry = {
        id: `contact_${Date.now()}_${Math.floor(Math.random() * 1000)}`,
        name,
        email,
        phone,
        company,
        message,
        ip: getClientIp(req),
        time: new Date().toISOString(),
      };
      data.contactMessages.push(entry);
      logLine(CONTACT_LOG, JSON.stringify(entry));
      saveData(data);

      return sendJson(res, 200, { success: true, message: '提交成功' });
    } catch (err) {
      return sendJson(res, 500, { success: false, message: err.message || '提交失败' });
    }
  }

  if (req.method === 'GET' && pathname === '/api/admin/contacts') {
    const data = loadData();
    return sendJson(res, 200, { success: true, data: data.contactMessages });
  }

  return sendJson(res, 404, { success: false, message: 'Not Found' });
});

server.listen(PORT, () => {
  ensureStorage();
  console.log(`Auth API server running at http://localhost:${PORT}/api`);
});

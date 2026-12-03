import { createServer } from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('../', import.meta.url)));
const frontendRoot = join(root, 'frontend');
const dataDir = resolve(process.env.DATA_DIR || join(root, 'backend', 'data'));
const dataFile = join(dataDir, 'content.json');
const sessions = new Map();
const contactAttempts = new Map();
const maxBodyBytes = 1024 * 1024;
const mime = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon' };

async function loadEnv() {
  try {
    const content = await readFile(join(root, '.env'), 'utf8');
    for (const line of content.split(/\r?\n/)) {
      const match = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
      if (match && !match[2].startsWith('#') && process.env[match[1]] === undefined) {
        process.env[match[1]] = match[2].replace(/^(["'])(.*)\1$/, '$2');
      }
    }
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

function seedContent() {
  return {
    profile: {
      name: 'Vikky Podiyam',
      role: 'Full-Stack Developer',
      hero: 'I build full-stack web apps with',
      intro: 'Full-Stack Developer with hands-on experience in HTML, CSS, JavaScript, Node.js, Express.js, MongoDB, and API integration. I build responsive frontend interfaces and database-driven backend applications, and I am currently learning React.js.',
      about: 'I am a Full-Stack Developer with hands-on experience building responsive, user-friendly interfaces and database-driven applications. My work includes backend APIs, CRUD operations, authentication flows, and MongoDB data storage.\n\nI completed frontend fundamentals in HTML, CSS, and JavaScript, and studied backend development with Node.js, Express.js, and MongoDB through practical projects. I am currently learning React.js and enjoy solving problems and creating useful digital products.',
      skills: 'HTML5, CSS3, JavaScript, React.js, Node.js, Express.js, MongoDB, Mongoose, REST APIs',
      email: 'vikkypodiyam25@navgurukul.org',
      phone: '+91 8815191819',
      github: 'https://github.com',
      linkedin: 'https://linkedin.com',
      netlify: 'https://netlify.com'
    },
    projects: [
      { id: 'PX-01', title: 'CampusCare - Complaint Management System', category: 'api', description: 'A campus complaint management system that helps students report issues and track each complaint from submission through resolution.', tags: 'Node.js, Express.js, MongoDB, Mongoose, REST API', liveUrl: 'https://campusmanagementsystem1-1.onrender.com/', details: 'Built student registration, login, and a complaint dashboard.\nAdded complaint submission with category, location, and issue description.\nImplemented pending, in-progress, and resolved status tracking.\nAdded email OTP verification for password resets and account security.' },
      { id: 'PX-02', title: 'Empowering Dantewada Digitally', category: 'frontend', description: 'A community-focused website showcasing local digital initiatives through a responsive, accessible, and user-friendly interface.', tags: 'HTML, CSS, Responsive Design, Accessibility', liveUrl: 'https://tubular-platypus-6d22a4.netlify.app/', details: 'Designed responsive layouts for different screen sizes.\nUsed semantic HTML and modern CSS practices.\nFocused on accessibility and a clear, user-friendly interface.' }
    ]
  };
}

async function readContent() {
  try {
    return JSON.parse(await readFile(dataFile, 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    const initial = seedContent();
    await saveContent(initial);
    return initial;
  }
}

async function saveContent(content) {
  await mkdir(dataDir, { recursive: true });
  const temporary = `${dataFile}.tmp`;
  await writeFile(temporary, `${JSON.stringify(content, null, 2)}\n`, 'utf8');
  const { rename } = await import('node:fs/promises');
  await rename(temporary, dataFile);
}

function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'same-origin', ...headers });
  res.end(body);
}

function json(res, status, value, headers = {}) {
  send(res, status, JSON.stringify(value), { 'Content-Type': 'application/json; charset=utf-8', ...headers });
}

async function readBody(req) {
  let size = 0;
  const chunks = [];
  for await (const chunk of req) {
    size += chunk.length;
    if (size > maxBodyBytes) throw Object.assign(new Error('Request is too large.'), { status: 413 });
    chunks.push(chunk);
  }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8')); }
  catch { throw Object.assign(new Error('Request body must be valid JSON.'), { status: 400 }); }
}

function getSession(req) {
  const cookie = req.headers.cookie?.split(';').map((part) => part.trim()).find((part) => part.startsWith('portfolio_session='));
  const token = cookie?.slice('portfolio_session='.length);
  const expires = token && sessions.get(token);
  if (!expires || expires < Date.now()) {
    if (token) sessions.delete(token);
    return null;
  }
  return token;
}

function sameOrigin(req) {
  const origin = req.headers.origin;
  return !origin || new URL(origin).host === req.headers.host;
}

function validContent(data) {
  if (!data || typeof data !== 'object' || !data.profile || typeof data.profile !== 'object' || !Array.isArray(data.projects)) return false;
  const fields = ['name', 'role', 'hero', 'intro', 'about', 'skills', 'email', 'phone', 'github', 'linkedin', 'netlify'];
  if (fields.some((field) => typeof data.profile[field] !== 'string' || data.profile[field].length > 5000)) return false;
  if (data.projects.length > 30) return false;
  const isSafeUrl = (value) => {
    if (!value) return true;
    try { return new URL(value).protocol === 'https:'; } catch { return false; }
  };
  if (['github', 'linkedin', 'netlify'].some((field) => !isSafeUrl(data.profile[field]))) return false;
  const ids = new Set();
  return data.projects.every((project) => {
    if (!project || !['id', 'title', 'category', 'description', 'tags', 'liveUrl', 'details'].every((field) => typeof project[field] === 'string' && project[field].length <= 3000)) return false;
    if (!project.id.trim() || !project.title.trim() || !project.description.trim() || !['frontend', 'api'].includes(project.category) || ids.has(project.id) || !isSafeUrl(project.liveUrl)) return false;
    ids.add(project.id);
    return true;
  });
}

await loadEnv();
const adminPassword = process.env.ADMIN_PASSWORD;
if (!adminPassword || adminPassword.length < 12 || adminPassword === 'replace-with-a-long-private-password') {
  console.error('Set ADMIN_PASSWORD to a private password of at least 12 characters in .env before starting the server.');
  process.exit(1);
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (url.pathname.startsWith('/api/')) {
      if (req.method === 'GET' && url.pathname === '/api/content') return json(res, 200, await readContent());
      if (req.method === 'GET' && url.pathname === '/api/admin/content') {
        if (!getSession(req)) return json(res, 401, { error: 'Please sign in.' });
        return json(res, 200, await readContent());
      }

      if (!sameOrigin(req)) return json(res, 403, { error: 'Cross-origin request denied.' });

      if (req.method === 'POST' && url.pathname === '/api/contact') {
        const body = await readBody(req);
        if (!body || typeof body !== 'object' || Array.isArray(body)) {
          return json(res, 400, { error: 'Enter your name, a valid email, and a message.' });
        }
        const name = typeof body.name === 'string' ? body.name.trim() : '';
        const email = typeof body.email === 'string' ? body.email.trim() : '';
        const subject = typeof body.subject === 'string' ? body.subject.trim() : '';
        const message = typeof body.message === 'string' ? body.message.trim() : '';
        if (!name || name.length > 100 || /[\r\n]/.test(name) || !email || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || subject.length > 200 || /[\r\n]/.test(subject) || !message || message.length > 5000) {
          return json(res, 400, { error: 'Enter a valid name and email, an optional subject up to 200 characters, and a message up to 5,000 characters.' });
        }
        if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM || !process.env.CONTACT_EMAIL) {
          return json(res, 503, { error: 'Email delivery is not configured on this server. Set RESEND_API_KEY, EMAIL_FROM, and CONTACT_EMAIL, then restart or redeploy it.' });
        }
        const ip = req.socket.remoteAddress || 'unknown';
        const now = Date.now();
        const attempts = (contactAttempts.get(ip) || []).filter((time) => now - time < 60 * 60 * 1000);
        if (attempts.length >= 5) return json(res, 429, { error: 'Too many messages. Please try again in an hour.' });
        attempts.push(now);
        contactAttempts.set(ip, attempts);

        try {
          const delivery = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              from: process.env.EMAIL_FROM,
              to: [process.env.CONTACT_EMAIL],
              reply_to: email,
              subject: subject || `Portfolio message from ${name}`,
              text: `Name: ${name}\nEmail: ${email}\nSubject: ${subject || '(not provided)'}\n\n${message}`
            })
          });
          if (!delivery.ok) {
            const reason = await delivery.text();
            console.error('Contact email delivery failed:', reason);
            let providerMessage = '';
            try {
              const providerError = JSON.parse(reason);
              providerMessage = typeof providerError.message === 'string' ? providerError.message.slice(0, 400) : '';
            } catch {}
            const detail = providerMessage ? ` ${providerMessage}` : '';
            return json(res, 502, { error: `Email provider rejected the message (HTTP ${delivery.status}).${detail}` });
          }
        } catch (error) {
          console.error('Contact email delivery failed:', error.message);
          return json(res, 502, { error: 'This server could not connect to the email provider. Check its network connection and try again.' });
        }
        return json(res, 200, { ok: true });
      }

      if (req.method === 'POST' && url.pathname === '/api/login') {
        const body = await readBody(req);
        const provided = createHash('sha256').update(String(body.password || '')).digest();
        const expected = createHash('sha256').update(adminPassword).digest();
        if (!timingSafeEqual(provided, expected)) return json(res, 401, { error: 'Password is incorrect.' });
        const token = randomBytes(32).toString('hex');
        sessions.set(token, Date.now() + 8 * 60 * 60 * 1000);
        return json(res, 200, { ok: true }, { 'Set-Cookie': `portfolio_session=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=28800${process.env.NODE_ENV === 'production' ? '; Secure' : ''}` });
      }

      if (req.method === 'POST' && url.pathname === '/api/logout') {
        const token = getSession(req);
        if (token) sessions.delete(token);
        return json(res, 200, { ok: true }, { 'Set-Cookie': 'portfolio_session=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0' });
      }

      if (req.method === 'PUT' && url.pathname === '/api/content') {
        if (!getSession(req)) return json(res, 401, { error: 'Please sign in again.' });
        const body = await readBody(req);
        if (!validContent(body)) return json(res, 400, { error: 'Some fields are missing or too long.' });
        await saveContent(body);
        return json(res, 200, { ok: true, savedAt: new Date().toISOString() });
      }
      return json(res, 404, { error: 'API route not found.' });
    }

    let pathname = decodeURIComponent(url.pathname);
    if (pathname === '/') pathname = '/index.html';
    const relative = normalize(pathname.replace(/^[/\\]+/, ''));
    const file = resolve(frontendRoot, relative);
    if (!file.startsWith(frontendRoot + sep) && file !== frontendRoot) return send(res, 403, 'Forbidden');
    let content;
    try { content = await readFile(file); }
    catch (error) { if (error.code === 'ENOENT') return send(res, 404, 'Not found'); throw error; }
    return send(res, 200, content, { 'Content-Type': mime[extname(file)] || 'application/octet-stream' });
  } catch (error) {
    console.error(error);
    return json(res, error.status || 500, { error: error.status ? error.message : 'Server error.' });
  }
});

server.listen(Number(process.env.PORT || 3000), process.env.HOST || '127.0.0.1', () => {
  console.log(`Portfolio is running at http://${process.env.HOST || '127.0.0.1'}:${process.env.PORT || 3000}`);
  console.log(`Content editor: http://${process.env.HOST || '127.0.0.1'}:${process.env.PORT || 3000}/admin.html`);
});

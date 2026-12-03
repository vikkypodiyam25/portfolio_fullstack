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
      image: 'images/vicky.jpeg',
      location: 'Chhattisgarh, India',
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
      { id: 'PX-01', title: 'CampusCare - Complaint Management System', category: 'api', description: 'A campus complaint management system that helps students report issues and track each complaint from submission through resolution.', tags: 'Node.js, Express.js, MongoDB, Mongoose, REST API', liveUrl: 'https://campusmanagementsystem1-1.onrender.com/', details: 'Built student registration, login, and a complaint dashboard.\nAdded complaint submission with category, location, and issue description.\nImplemented pending, in-progress, and resolved status tracking.\nAdded email OTP verification for password resets and account security.', challenge: 'Students need a straightforward way to report campus issues and follow their status.', build: 'Student registration, authentication, complaint submission, and status tracking.', outcome: 'A full-stack workflow for submitting and following campus complaints.' },
      { id: 'PX-02', title: 'Empowering Dantewada Digitally', category: 'frontend', description: 'A community-focused website showcasing local digital initiatives through a responsive, accessible, and user-friendly interface.', tags: 'HTML, CSS, Responsive Design, Accessibility', liveUrl: 'https://tubular-platypus-6d22a4.netlify.app/', details: 'Designed responsive layouts for different screen sizes.\nUsed semantic HTML and modern CSS practices.\nFocused on accessibility and a clear, user-friendly interface.', challenge: 'Present local digital initiatives in a clear and accessible format.', build: 'Semantic HTML and responsive CSS layouts.', outcome: 'A user-friendly community website for different screen sizes.' }
    ]
  };
}

function seedSections() {
  return {
    heroBadges: ['Responsive Websites', 'REST API Integration', 'React.js Learning', 'Node.js + Express'],
    buildSignals: ['Backend APIs with Node.js, Express.js, and MongoDB', 'CRUD workflows, authentication, and database integration', 'Currently learning React.js for frontend development'],
    skillCards: [
      { title: 'HTML and CSS Systems', description: 'Responsive website layouts, clean structure, page sections, styling practice, and user-friendly presentation.', level: 92, points: ['Responsive landing pages and portfolio pages', 'Clean layouts using sections, cards, and spacing', 'Better visual structure for readable websites'] },
      { title: 'JavaScript and APIs', description: 'JavaScript fundamentals, DOM based interaction, and API practice through small web development projects.', level: 84, points: ['Interactive behavior and user-focused project logic', 'API use in learning based web projects', 'Hands-on practice with modern browser features'] },
      { title: 'Backend and Databases', description: 'Backend development with Node.js, Express.js, MongoDB, Mongoose, and REST APIs through practical applications.', level: 76, points: ['REST API development and CRUD operations', 'MongoDB data modeling with Mongoose', 'Authentication and email OTP verification'] },
      { title: 'Productivity and Collaboration', description: 'Alongside technical skills, I focus on documentation, communication, teamwork, and time management.', level: 88, points: ['Git, GitHub, VS Code, and Netlify', 'Communication, teamwork, and leadership', 'Problem-solving, time management, and quick learning'] }
    ],
    insights: [
      { label: 'Technical Skills', title: 'Web development stack I use in practice', description: 'HTML, CSS, JavaScript, React.js, Node.js, Express.js, MongoDB, Mongoose, and REST APIs.' },
      { label: 'Tools', title: 'Useful productivity tools alongside coding', description: 'Git, GitHub, VS Code, and Netlify for development, collaboration, and deployment.' },
      { label: 'Soft Skills', title: 'Work style focused on growth and collaboration', description: 'My strengths include communication, teamwork, time management, problem-solving, a positive attitude, and a strong work ethic.' },
      { label: 'Languages', title: 'Communication and collaboration', description: 'Fluent in Hindi and intermediate in English, with a focus on teamwork, leadership, and clear communication.' }
    ],
    experience: [
      { period: '2026 - Present', organization: 'NavGurukul', title: 'Hackathon Facilitator', description: 'Facilitating hackathon activities and supporting students during the event. Encouraging teamwork, problem-solving, and project collaboration.', tags: 'Facilitation, Teamwork, Problem-Solving' },
      { period: '2025 - 2026', organization: 'NavGurukul', title: 'Life Skill Facilitator', description: 'Conducted sessions to strengthen students communication and confidence. Organized activities that encouraged teamwork, participation, leadership, and collaboration.', tags: 'Communication, Leadership, Student Engagement' },
      { period: '2025', organization: 'NavGurukul', title: 'Discipline Coordinator', description: 'Maintained discipline and supported smooth campus operations. Coordinated with students to address concerns and promote a positive campus environment.', tags: 'Coordination, Campus Operations, Student Support' }
    ],
    education: [
      { title: 'School of Programming', description: 'NavGurukul - 2025 to Present. Completed frontend fundamentals with HTML, CSS, and JavaScript. Currently learning React.js; studied backend development with Node.js, Express.js, and MongoDB through practical projects.' },
      { title: 'Diploma in Computer Application', description: 'Dr. C. V. Raman University, Bilaspur - 2024 to 2025.' },
      { title: 'Higher Secondary Education (Class 12)', description: 'DAV RPS School, Dharampur - 2022 to 2023.' },
      { title: 'Certifications', description: 'Computer Application Certification - Dr. C. V. Raman University. Web Development Learning Program - NavGurukul School of Programming.' }
    ],
    strengths: [
      { title: 'Quick Learner', description: 'I learn new concepts quickly and apply them in projects as part of my ongoing development.' },
      { title: 'Teamwork', description: 'I enjoy contributing positively in group settings and coordinating with others.' },
      { title: 'Problem Solving', description: 'I strengthen my technical thinking by solving coding challenges and practical project problems.' },
      { title: 'Positive and Hardworking', description: 'I focus on long-term growth through consistent effort, time management, and a positive attitude.' }
    ],
    workspaceHighlights: ['Responsive layouts built with semantic HTML', 'Interactive experiences powered by JavaScript', 'Projects deployed with GitHub and Netlify'],
    spotlightPoints: [
      { title: 'Responsive Websites', description: 'Responsive, accessible layouts built with HTML and CSS' },
      { title: 'Full-Stack Development', description: 'Student registration, complaint workflows, and live status tracking' },
      { title: 'Authentication and Security', description: 'Email OTP verification for password resets and account security' }
    ],
    stackProfiles: [
      { key: 'html', label: 'HTML Systems', eyebrow: 'HTML Practice', title: 'Clean page structure for responsive websites', description: 'I use HTML to create clear sections, readable content structures, and organized website layouts.', strength: '92%', tools: ['Semantic sections', 'Readable content structure', 'Organized layouts'], outcomes: ['Responsive websites', 'Accessible page structure', 'Strong frontend foundations'], badges: ['HTML', 'Sections', 'Responsive'], snippet: '<section>\n  <h1>Build a clean website layout</h1>\n</section>' },
      { key: 'css', label: 'CSS Direction', eyebrow: 'CSS Practice', title: 'Responsive styling that improves presentation', description: 'I use CSS to make layouts attractive, readable, and mobile-friendly.', strength: '88%', tools: ['Responsive layouts', 'Cards and typography', 'Color and alignment'], outcomes: ['User-friendly pages', 'Responsive designs', 'Polished visual design'], badges: ['CSS', 'Responsive Design', 'UI Styling'], snippet: '.card {\n  border-radius: 24px;\n}' },
      { key: 'javascript', label: 'JavaScript UX', eyebrow: 'JavaScript Practice', title: 'Interactive behavior and API based learning', description: 'Hands-on experience with DOM interactions, project logic, and API integration.', strength: '84%', tools: ['DOM events', 'API usage', 'Browser interactions'], outcomes: ['Interactive project pages', 'Practical coding confidence', 'Browser programming'], badges: ['JavaScript', 'DOM', 'API'], snippet: 'fetch("/api/data")\n  .then((response) => response.json());' },
      { key: 'react', label: 'React.js', eyebrow: 'React.js Learning', title: 'Building interactive interfaces with React', description: 'Currently learning React.js after completing frontend fundamentals.', strength: 'Learning', tools: ['React components', 'Reusable UI patterns', 'JavaScript fundamentals'], outcomes: ['Modern frontend foundation', 'Reusable UI components', 'Full-stack growth'], badges: ['React.js', 'Frontend', 'Learning'], snippet: 'function ProjectCard({ title }) {\n  return <h2>{title}</h2>;\n}' },
      { key: 'node', label: 'Node.js Backend', eyebrow: 'Backend Development', title: 'Database-driven applications and backend APIs', description: 'Hands-on backend development with Node.js, Express.js, MongoDB, Mongoose, and REST APIs.', strength: '72%', tools: ['Express APIs and CRUD', 'MongoDB with Mongoose', 'Frontend integration'], outcomes: ['Persistent applications', 'Authentication workflows', 'API integrations'], badges: ['Node.js', 'Express.js', 'MongoDB'], snippet: 'app.get("/api/items", async (req, res) => {\n  res.json(await Item.find());\n});' }
    ],
    copy: {
      heroFocus: 'Completed frontend fundamentals; currently learning React.js and building backend apps with Node.js, Express.js, and MongoDB',
      heroStatus: 'Available for collaboration', heroLocation: 'CHHATTISGARH, IN',
      aboutHeading: 'Full-stack developer building useful digital products',
      skillsHeading: 'Real skills and tools from my learning journey',
      labHeading: 'Interactive breakdown of how I use each technology',
      experienceHeading: 'Three years of experience, shaped by people and projects',
      educationHeading: 'Education and certifications', projectsHeading: 'Featured full-stack and community projects',
      spotlightTitle: 'Projects built to solve practical problems', strengthsHeading: 'Personal strengths that support my technical growth',
      workspaceHeading: 'A closer look at how I learn and build', workspaceTitle: 'Full-stack development toolkit',
      workspaceDescription: 'Building web applications across the frontend, backend, and database layers. Currently learning React.js.',
      contactHeading: 'Let’s connect about web development opportunities and project work',
      contactDescription: 'I am open to opportunities, collaborations, and practical projects as I grow in web development.',
      heroExperience: 'Fresher', metricProjectsLabel: 'Featured projects', metricSkillsLabel: 'Core technologies',
      spotlightDescription: 'Explore selected work, the problems each project solves, and the features I built.',
      footerDescription: 'Portfolio showcasing my development journey and projects.',
      codeMission: 'Build useful digital products with a full-stack toolkit'
    }
  };
}

async function readContent() {
  try {
    const content = JSON.parse(await readFile(dataFile, 'utf8'));
    const defaults = seedContent();
    return { ...content, profile: { ...defaults.profile, ...content.profile }, projects: content.projects.map((project) => ({ challenge: '', build: '', outcome: '', ...project })), sections: { ...seedSections(), ...(content.sections || {}) } };
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
    const initial = seedContent();
    await saveContent(initial);
    return { ...initial, sections: seedSections() };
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
  if (!data || typeof data !== 'object' || !data.profile || typeof data.profile !== 'object' || !Array.isArray(data.projects) || !data.sections || typeof data.sections !== 'object') return false;
  const fields = ['name', 'role', 'image', 'location', 'hero', 'intro', 'about', 'skills', 'email', 'phone', 'github', 'linkedin', 'netlify'];
  if (fields.some((field) => typeof data.profile[field] !== 'string' || data.profile[field].length > 5000)) return false;
  if (data.projects.length > 30) return false;
  const isSafeUrl = (value) => {
    if (!value) return true;
    try { return new URL(value).protocol === 'https:'; } catch { return false; }
  };
  if (['github', 'linkedin', 'netlify'].some((field) => !isSafeUrl(data.profile[field]))) return false;
  if (data.profile.image && !isSafeUrl(data.profile.image) && !/^(?![\\/])(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_.-]+\.(?:png|jpe?g|webp|gif)$/i.test(data.profile.image)) return false;
  const sections = data.sections;
  const textLists = ['heroBadges', 'buildSignals', 'workspaceHighlights'];
  if (textLists.some((key) => !Array.isArray(sections[key]) || sections[key].length > 40 || sections[key].some((item) => typeof item !== 'string' || item.length > 1000))) return false;
  const recordLists = {
    skillCards: ['title', 'description', 'level', 'points'], insights: ['label', 'title', 'description'],
    experience: ['period', 'organization', 'title', 'description', 'tags'], education: ['title', 'description'],
    strengths: ['title', 'description'], spotlightPoints: ['title', 'description'],
    stackProfiles: ['key', 'label', 'eyebrow', 'title', 'description', 'strength', 'tools', 'outcomes', 'badges', 'snippet']
  };
  for (const [key, fields] of Object.entries(recordLists)) {
    if (!Array.isArray(sections[key]) || sections[key].length > 40) return false;
    if (!sections[key].every((item) => item && fields.every((field) => field === 'level' ? Number.isFinite(item[field]) && item[field] >= 0 && item[field] <= 100 : ['points', 'tools', 'outcomes', 'badges'].includes(field) ? Array.isArray(item[field]) && item[field].length <= 30 && item[field].every((point) => typeof point === 'string' && point.length <= 1000) : typeof item[field] === 'string' && item[field].length <= 5000))) return false;
  }
  if (!sections.copy || typeof sections.copy !== 'object' || Object.values(sections.copy).some((value) => typeof value !== 'string' || value.length > 5000)) return false;
  const stackKeys = sections.stackProfiles.map((item) => item.key);
  if (stackKeys.some((key) => !key.trim()) || new Set(stackKeys).size !== stackKeys.length) return false;
  const ids = new Set();
  return data.projects.every((project) => {
    if (!project || !['id', 'title', 'category', 'description', 'tags', 'liveUrl', 'details', 'challenge', 'build', 'outcome'].every((field) => typeof project[field] === 'string' && project[field].length <= 3000)) return false;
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

const port = Number(process.env.PORT || 3000);
const host = process.env.NODE_ENV === 'production' ? '0.0.0.0' : (process.env.HOST || '127.0.0.1');

server.listen(port, host, () => {
  console.log(`Portfolio is listening on ${host}:${port}`);
  console.log(`Content editor is available at /admin.html`);
});

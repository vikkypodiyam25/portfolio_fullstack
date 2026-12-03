const loginView = document.querySelector('#loginView');
const editorView = document.querySelector('#editorView');
const loginForm = document.querySelector('#loginForm');
const contentForm = document.querySelector('#contentForm');
const projectsHost = document.querySelector('#projects');
const extraSections = document.querySelector('#extraSections');
let savedContent;
const sectionEditors = [
  { key: 'heroBadges', title: 'Hero badges', kind: 'list', fields: ['text'] },
  { key: 'buildSignals', title: 'Hero build signals', kind: 'list', fields: ['text'] },
  { key: 'skillCards', title: 'Skill cards (add as many as you need)', fields: ['title', 'description', 'level', 'points'] },
  { key: 'insights', title: 'About cards', fields: ['label', 'title', 'description'] },
  { key: 'experience', title: 'Experience and roles', fields: ['period', 'organization', 'title', 'description', 'tags'] },
  { key: 'education', title: 'Education and certifications', fields: ['title', 'description'] },
  { key: 'strengths', title: 'Work style and strengths', fields: ['title', 'description'] },
  { key: 'workspaceHighlights', title: 'Workspace highlights', kind: 'list', fields: ['text'] },
  { key: 'spotlightPoints', title: 'Project showcase points', fields: ['title', 'description'] },
  { key: 'stackProfiles', title: 'Stack Lab tabs and content', fields: ['key', 'label', 'eyebrow', 'title', 'description', 'strength', 'tools', 'outcomes', 'badges', 'snippet'] }
];
const fieldLabels = { text: 'Text', title: 'Title', description: 'Description', label: 'Small label', level: 'Skill level (0–100)', points: 'Skill highlights (one per line)', period: 'Date / period', organization: 'Organization', tags: 'Tags, comma separated', key: 'Tab key (unique, lowercase)', eyebrow: 'Eyebrow', strength: 'Confidence label', tools: 'What I use (one per line)', outcomes: 'What I build (one per line)', badges: 'Badges (one per line)', snippet: 'Code example' };
const copyFields = ['heroFocus', 'heroStatus', 'heroLocation', 'heroExperience', 'metricProjectsLabel', 'metricSkillsLabel', 'aboutHeading', 'skillsHeading', 'labHeading', 'experienceHeading', 'educationHeading', 'projectsHeading', 'spotlightTitle', 'spotlightDescription', 'strengthsHeading', 'workspaceHeading', 'workspaceTitle', 'workspaceDescription', 'contactHeading', 'contactDescription', 'footerDescription', 'codeMission'];
const editorParams = new URLSearchParams(window.location.search);
if (editorParams.has('embed')) document.body.classList.add('embedded');

async function request(url, options = {}) {
  const response = await fetch(url, { credentials: 'same-origin', ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || 'Request failed.');
  return result;
}

function setStatus(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle('error', isError);
}

function addProject(project = {}) {
  if (projectsHost.children.length >= 30) return;
  const wrapper = document.createElement('fieldset');
  wrapper.className = 'project';
  wrapper.dataset.projectId = project.id || '';
  wrapper.innerHTML = `
    <div class="project-head"><div><strong></strong><span class="project-position"></span></div><div class="project-controls"><button class="btn move-up" type="button" aria-label="Move project up" title="Move up">↑</button><button class="btn move-down" type="button" aria-label="Move project down" title="Move down">↓</button><button class="btn danger remove" type="button">Remove</button></div></div>
    <div class="fields">
      <div class="field"><label>Project title</label><input data-field="title" maxlength="180" placeholder="e.g. CampusCare" required></div>
      <div class="field"><label>Category</label><select data-field="category"><option value="frontend">Frontend</option><option value="api">Backend / API</option></select></div>
      <div class="field full"><label>Short description</label><textarea data-field="description" maxlength="1200" placeholder="What does this project do?" required></textarea></div>
      <div class="field full"><label>Technologies / tags, comma separated</label><input data-field="tags" maxlength="300" placeholder="React, Node.js, MongoDB"></div>
      <div class="field full"><label>Case study details, one point per line</label><textarea data-field="details" maxlength="3000" rows="4" placeholder="What you built, key features, and results"></textarea></div>
      <div class="field full"><label>Case study challenge</label><textarea data-field="challenge" maxlength="3000"></textarea></div>
      <div class="field full"><label>Case study build summary</label><textarea data-field="build" maxlength="3000"></textarea></div>
      <div class="field full"><label>Case study outcome</label><textarea data-field="outcome" maxlength="3000"></textarea></div>
      <div class="field full"><label>Live demo URL (optional)</label><input data-field="liveUrl" type="url" placeholder="https://example.com"></div>
    </div>`;
  wrapper.querySelector('.project-head strong').textContent = project.id || 'New project';
  for (const field of ['title', 'category', 'description', 'tags', 'details', 'challenge', 'build', 'outcome', 'liveUrl']) {
    const input = wrapper.querySelector(`[data-field="${field}"]`);
    input.value = project[field] || (field === 'category' ? 'frontend' : '');
  }
  projectsHost.append(wrapper);
  refreshProjectControls();
}

function refreshProjectControls() {
  const cards = Array.from(projectsHost.children);
  cards.forEach((card, index) => {
    card.querySelector('.project-position').textContent = `Project ${index + 1} of ${cards.length}`;
    card.querySelector('.move-up').disabled = index === 0;
    card.querySelector('.move-down').disabled = index === cards.length - 1;
  });
}

function renderExtraSections(sections = {}) {
  extraSections.replaceChildren();
  const copyPanel = document.createElement('section');
  copyPanel.className = 'panel';
  const copyTitle = document.createElement('h2'); copyTitle.textContent = 'Section headings and featured copy'; copyPanel.append(copyTitle);
  const copyFieldsHost = document.createElement('div'); copyFieldsHost.className = 'fields';
  for (const key of copyFields) {
    const wrapper = document.createElement('div'); wrapper.className = 'field full';
    const label = document.createElement('label'); label.textContent = key.replace(/([A-Z])/g, ' $1').replace(/^./, (letter) => letter.toUpperCase());
    const input = ['heroFocus', 'workspaceDescription', 'contactDescription', 'spotlightDescription', 'footerDescription', 'codeMission'].includes(key) ? document.createElement('textarea') : document.createElement('input');
    input.dataset.copyField = key; input.value = sections.copy?.[key] || ''; wrapper.append(label, input); copyFieldsHost.append(wrapper);
  }
  copyPanel.append(copyFieldsHost); extraSections.append(copyPanel);
  for (const config of sectionEditors) {
    const panel = document.createElement('section');
    panel.className = 'panel';
    panel.dataset.sectionKey = config.key;
    const header = document.createElement('div');
    header.className = 'project-head';
    const title = document.createElement('h2');
    title.style.margin = '0';
    title.textContent = config.title;
    const add = document.createElement('button');
    add.type = 'button';
    add.className = 'btn add-section-item';
    add.textContent = '+ Add';
    header.append(title, add);
    const list = document.createElement('div');
    list.className = 'section-items';
    panel.append(header, list);
    extraSections.append(panel);
    const values = Array.isArray(sections[config.key]) ? sections[config.key] : [];
    values.forEach((item) => addSectionItem(list, config, item));
  }
}

function addSectionItem(list, config, item = {}) {
  if (list.children.length >= 40) return;
  const card = document.createElement('fieldset');
  card.className = 'project section-item';
  const head = document.createElement('div');
  head.className = 'project-head';
  const number = document.createElement('strong');
  number.textContent = `Item ${list.children.length + 1}`;
  const remove = document.createElement('button');
  remove.type = 'button';
  remove.className = 'btn danger remove-section-item';
  remove.textContent = 'Remove';
  head.append(number, remove);
  const fields = document.createElement('div');
  fields.className = 'fields';
  for (const field of config.fields) {
    const wrapper = document.createElement('div');
    wrapper.className = 'field full';
    const label = document.createElement('label');
    label.textContent = fieldLabels[field];
    const input = ['description', 'points', 'text', 'tools', 'outcomes', 'badges', 'snippet'].includes(field) ? document.createElement('textarea') : document.createElement('input');
    input.dataset.field = field;
    input.value = ['points', 'tools', 'outcomes', 'badges'].includes(field) && Array.isArray(item[field]) ? item[field].join('\n') : (item[field] ?? '');
    if (field === 'level') { input.type = 'number'; input.min = '0'; input.max = '100'; }
    if (field === 'points' || field === 'description') input.rows = field === 'points' ? 3 : 2;
    label.htmlFor = `section-${config.key}-${field}-${Math.random().toString(36).slice(2)}`;
    input.id = label.htmlFor;
    wrapper.append(label, input);
    fields.append(wrapper);
  }
  card.append(head, fields);
  list.append(card);
}

function collectExtraSections() {
  return Object.fromEntries(sectionEditors.map((config) => {
    const list = extraSections.querySelector(`[data-section-key="${config.key}"] .section-items`);
    const values = Array.from(list.children, (card) => {
      const item = Object.fromEntries(config.fields.map((field) => {
        const value = card.querySelector(`[data-field="${field}"]`).value.trim();
        const isList = ['points', 'tools', 'outcomes', 'badges'].includes(field);
        return [field, field === 'level' ? Number(value || 0) : isList ? value.split(/\r?\n/).map((point) => point.trim()).filter(Boolean) : value];
      }));
      if (config.key === 'stackProfiles' && !item.key) item.key = item.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      return config.kind === 'list' ? item.text : item;
    });
    return [config.key, values];
  }).concat([['copy', Object.fromEntries(copyFields.map((key) => [key, extraSections.querySelector(`[data-copy-field="${key}"]`).value.trim()]))]]));
}

function renderSkills(value = '') {
  const host = document.querySelector('#skillTags');
  host.replaceChildren();
  value.split(',').map((skill) => skill.trim()).filter(Boolean).forEach((skill) => {
    const tag = document.createElement('span'); tag.className = 'skill-tag';
    const text = document.createElement('span'); text.textContent = skill;
    const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'remove-skill'; remove.setAttribute('aria-label', `Remove ${skill}`); remove.textContent = '×';
    tag.append(text, remove); host.append(tag);
  });
  document.querySelector('#skills').value = Array.from(host.children, (tag) => tag.firstElementChild.textContent).join(', ');
}

function addSkill() {
  const input = document.querySelector('#newSkill');
  const skill = input.value.trim();
  const current = Array.from(document.querySelectorAll('#skillTags .skill-tag span:first-child'), (item) => item.textContent);
  if (skill && !current.some((item) => item.toLowerCase() === skill.toLowerCase())) renderSkills([...current, skill].join(', '));
  input.value = '';
  input.focus();
}

document.querySelector('#addSkill').addEventListener('click', addSkill);
document.querySelector('#newSkill').addEventListener('keydown', (event) => { if (event.key === 'Enter') { event.preventDefault(); addSkill(); } });
document.querySelector('#skillTags').addEventListener('click', (event) => {
  if (!event.target.matches('.remove-skill')) return;
  const skills = Array.from(document.querySelectorAll('#skillTags .skill-tag span:first-child'), (item) => item.textContent);
  const removed = event.target.closest('.skill-tag').firstElementChild.textContent;
  renderSkills(skills.filter((skill) => skill !== removed).join(', '));
});

extraSections.addEventListener('click', (event) => {
  const add = event.target.closest('.add-section-item');
  const remove = event.target.closest('.remove-section-item');
  if (add) {
    const panel = add.closest('[data-section-key]');
    const config = sectionEditors.find((item) => item.key === panel.dataset.sectionKey);
    addSectionItem(panel.querySelector('.section-items'), config, config.kind === 'list' ? { text: '' } : {});
  }
  if (remove) remove.closest('.section-item').remove();
});

projectsHost.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  const card = button?.closest('.project');
  if (!button || !card) return;
  if (button.matches('.remove')) card.remove();
  if (button.matches('.move-up') && card.previousElementSibling) projectsHost.insertBefore(card, card.previousElementSibling);
  if (button.matches('.move-down') && card.nextElementSibling) projectsHost.insertBefore(card.nextElementSibling, card);
  refreshProjectControls();
});

function render(content) {
  savedContent = content;
  for (const [key, value] of Object.entries(content.profile)) {
    const input = contentForm.elements.namedItem(key);
    if (input) input.value = value;
  }
  renderSkills(content.profile.skills || '');
  projectsHost.replaceChildren();
  content.projects.forEach(addProject);
  renderExtraSections(content.sections);
  refreshProjectControls();
  loginView.hidden = true;
  editorView.hidden = false;
}

async function loadEditor() {
  try { render(await request('/api/admin/content')); }
  catch { editorView.hidden = true; loginView.hidden = false; }
}

loginForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const status = document.querySelector('#loginStatus');
  setStatus(status, 'Signing in…');
  try {
    await request('/api/login', { method: 'POST', body: JSON.stringify({ password: document.querySelector('#password').value }) });
    loginForm.reset();
    await loadEditor();
  } catch (error) { setStatus(status, error.message, true); }
});

document.querySelector('#addProject').addEventListener('click', () => addProject());

contentForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const status = document.querySelector('#saveStatus');
  setStatus(status, 'Saving…');
  const profile = Object.fromEntries(['name', 'role', 'image', 'location', 'hero', 'intro', 'about', 'skills', 'email', 'phone', 'github', 'linkedin', 'netlify'].map((key) => [key, contentForm.elements.namedItem(key).value.trim()]));
  let nextProjectNumber = Math.max(0, ...savedContent.projects.map((project) => Number(project.id.match(/(\d+)$/)?.[1] || 0))) + 1;
  const projects = Array.from(projectsHost.children, (element) => ({
    id: element.dataset.projectId || `PX-${String(nextProjectNumber++).padStart(2, '0')}`,
    title: element.querySelector('[data-field="title"]').value.trim(),
    category: element.querySelector('[data-field="category"]').value,
    description: element.querySelector('[data-field="description"]').value.trim(),
    tags: element.querySelector('[data-field="tags"]').value.trim(),
    details: element.querySelector('[data-field="details"]').value.trim(),
    challenge: element.querySelector('[data-field="challenge"]').value.trim(),
    build: element.querySelector('[data-field="build"]').value.trim(),
    outcome: element.querySelector('[data-field="outcome"]').value.trim(),
    liveUrl: element.querySelector('[data-field="liveUrl"]').value.trim()
  }));
  if (projects.length > 30) {
    setStatus(status, 'You can save up to 30 projects.', true);
    return;
  }
  const duplicateId = projects.find((project, index) => projects.findIndex((item) => item.id === project.id) !== index);
  if (duplicateId) {
    setStatus(status, `Duplicate project ID: ${duplicateId.id}. Reload the editor and try again.`, true);
    return;
  }
  if (projects.some((project) => !project.title || !project.description)) {
    setStatus(status, 'Add a title and short description to each project, or remove the empty card.', true);
    return;
  }
  try {
    const sections = collectExtraSections();
    const result = await request('/api/content', { method: 'PUT', body: JSON.stringify({ profile, projects, sections }) });
    savedContent = { profile, projects, sections };
    Array.from(projectsHost.children).forEach((element, index) => {
      element.dataset.projectId = projects[index].id;
      element.querySelector('.project-head strong').textContent = projects[index].id;
    });
    refreshProjectControls();
    setStatus(status, `Saved successfully at ${new Date(result.savedAt).toLocaleTimeString()}.`);
    window.parent.postMessage({ type: 'portfolio-content-saved' }, window.location.origin);
  } catch (error) { setStatus(status, error.message, true); }
});

document.querySelector('#logout').addEventListener('click', async () => {
  await request('/api/logout', { method: 'POST', body: '{}' }).catch(() => {});
  editorView.hidden = true;
  loginView.hidden = false;
});

async function initializeEditor() {
  if (editorParams.has('reauth')) {
    await request('/api/logout', { method: 'POST', body: '{}' }).catch(() => {});
    editorView.hidden = true;
    loginView.hidden = false;
    document.querySelector('#password').focus();
    return;
  }
  await loadEditor();
}

initializeEditor();

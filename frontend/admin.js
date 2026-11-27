const loginView = document.querySelector('#loginView');
const editorView = document.querySelector('#editorView');
const loginForm = document.querySelector('#loginForm');
const contentForm = document.querySelector('#contentForm');
const projectsHost = document.querySelector('#projects');
let savedContent;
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
      <div class="field full"><label>Live demo URL (optional)</label><input data-field="liveUrl" type="url" placeholder="https://example.com"></div>
    </div>`;
  wrapper.querySelector('.project-head strong').textContent = project.id || 'New project';
  for (const field of ['title', 'category', 'description', 'tags', 'details', 'liveUrl']) {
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
  projectsHost.replaceChildren();
  content.projects.forEach(addProject);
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
  const profile = Object.fromEntries(['name', 'role', 'hero', 'intro', 'about', 'skills', 'email', 'phone', 'github', 'linkedin', 'netlify'].map((key) => [key, contentForm.elements.namedItem(key).value.trim()]));
  let nextProjectNumber = Math.max(0, ...savedContent.projects.map((project) => Number(project.id.match(/(\d+)$/)?.[1] || 0))) + 1;
  const projects = Array.from(projectsHost.children, (element) => ({
    id: element.dataset.projectId || `PX-${String(nextProjectNumber++).padStart(2, '0')}`,
    title: element.querySelector('[data-field="title"]').value.trim(),
    category: element.querySelector('[data-field="category"]').value,
    description: element.querySelector('[data-field="description"]').value.trim(),
    tags: element.querySelector('[data-field="tags"]').value.trim(),
    details: element.querySelector('[data-field="details"]').value.trim(),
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
    const result = await request('/api/content', { method: 'PUT', body: JSON.stringify({ profile, projects }) });
    savedContent = { profile, projects };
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

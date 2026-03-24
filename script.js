const storageKeys = {
  userName: 'ideaAgent_userName',
  userPhoto: 'ideaAgent_userPhoto',
  tasks: 'ideaAgent_tasks',
  files: 'ideaAgent_files',
  ideas: 'ideaAgent_ideas'
};

const nameInput = document.getElementById('nameInput');
const saveNameBtn = document.getElementById('saveNameBtn');
const displayName = document.getElementById('displayName');
const miniUserName = document.getElementById('miniUserName');
const dynamicGreeting = document.getElementById('dynamicGreeting');
const currentDate = document.getElementById('currentDate');
const photoInput = document.getElementById('photoInput');
const photoPreview = document.getElementById('photoPreview');

const taskTitle = document.getElementById('taskTitle');
const taskDescription = document.getElementById('taskDescription');
const taskDate = document.getElementById('taskDate');
const taskPriority = document.getElementById('taskPriority');
const addTaskBtn = document.getElementById('addTaskBtn');
const clearTasksBtn = document.getElementById('clearTasksBtn');
const taskList = document.getElementById('taskList');

const fileTitle = document.getElementById('fileTitle');
const fileType = document.getElementById('fileType');
const fileLink = document.getElementById('fileLink');
const fileNote = document.getElementById('fileNote');
const addFileBtn = document.getElementById('addFileBtn');
const clearFilesBtn = document.getElementById('clearFilesBtn');
const fileList = document.getElementById('fileList');

const ideaTopic = document.getElementById('ideaTopic');
const ideaMode = document.getElementById('ideaMode');
const generateIdeaBtn = document.getElementById('generateIdeaBtn');
const saveIdeaBtn = document.getElementById('saveIdeaBtn');
const clearIdeasBtn = document.getElementById('clearIdeasBtn');
const ideaOutput = document.getElementById('ideaOutput');
const ideaList = document.getElementById('ideaList');

const taskCounter = document.getElementById('taskCounter');
const ideaCounter = document.getElementById('ideaCounter');
const heroTasks = document.getElementById('heroTasks');
const heroFiles = document.getElementById('heroFiles');
const heroIdeas = document.getElementById('heroIdeas');

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Bom dia';
  if (hour < 18) return 'Boa tarde';
  return 'Boa noite';
}

function formatToday() {
  return new Date().toLocaleDateString('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long'
  });
}

function readStorage(key, fallback) {
  const raw = localStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function updateUserView() {
  const savedName = localStorage.getItem(storageKeys.userName) || 'Usuário';
  displayName.textContent = savedName;
  miniUserName.textContent = savedName;
  dynamicGreeting.textContent = getGreeting();
  nameInput.value = savedName === 'Usuário' ? '' : savedName;
  currentDate.textContent = formatToday();

  const savedPhoto = localStorage.getItem(storageKeys.userPhoto);
  if (savedPhoto) {
    photoPreview.innerHTML = `<img src="${savedPhoto}" alt="Foto do usuário">`;
  } else {
    photoPreview.textContent = 'Foto';
  }
}

function saveName() {
  const value = nameInput.value.trim();
  localStorage.setItem(storageKeys.userName, value || 'Usuário');
  updateUserView();
}

function handlePhotoUpload(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = () => {
    localStorage.setItem(storageKeys.userPhoto, reader.result);
    updateUserView();
  };
  reader.readAsDataURL(file);
}

function getTasks() {
  return readStorage(storageKeys.tasks, []);
}

function saveTasks(tasks) {
  writeStorage(storageKeys.tasks, tasks);
  renderTasks();
  updateCounters();
}

function addTask() {
  const title = taskTitle.value.trim();
  const description = taskDescription.value.trim();
  const date = taskDate.value;
  const priority = taskPriority.value;

  if (!title) {
    alert('Digite o título da tarefa.');
    return;
  }

  const tasks = getTasks();
  tasks.unshift({ id: Date.now(), title, description, date, priority, done: false });
  saveTasks(tasks);

  taskTitle.value = '';
  taskDescription.value = '';
  taskDate.value = '';
  taskPriority.value = 'Normal';
}

function toggleTask(id) {
  saveTasks(
    getTasks().map(task => task.id === id ? { ...task, done: !task.done } : task)
  );
}

function deleteTask(id) {
  saveTasks(getTasks().filter(task => task.id !== id));
}

function clearTasks() {
  if (!confirm('Deseja apagar toda a agenda?')) return;
  saveTasks([]);
}

function renderTasks() {
  const tasks = getTasks();

  if (!tasks.length) {
    taskList.innerHTML = '<div class="empty">Nenhuma tarefa registrada.</div>';
    return;
  }

  taskList.innerHTML = tasks.map(task => `
    <div class="item">
      <div class="item-top">
        <div>
          <h4 style="text-decoration:${task.done ? 'line-through' : 'none'};opacity:${task.done ? '0.65' : '1'};">
            ${escapeHtml(task.title)}
          </h4>
          <p>${escapeHtml(task.description || 'Sem descrição adicional.')}</p>
        </div>
        <span class="tag">${task.done ? 'Concluída' : 'Ativa'}</span>
      </div>
      <div class="meta">
        <span class="tag">${task.date ? new Date(task.date + 'T12:00:00').toLocaleDateString('pt-BR') : 'Sem data'}</span>
        <span class="tag">${escapeHtml(task.priority)}</span>
      </div>
      <div class="item-actions">
        <button class="btn-soft small-btn" onclick="toggleTask(${task.id})">${task.done ? 'Reabrir' : 'Concluir'}</button>
        <button class="btn-danger small-btn" onclick="deleteTask(${task.id})">Excluir</button>
      </div>
    </div>
  `).join('');
}

function getFiles() {
  return readStorage(storageKeys.files, []);
}

function saveFiles(files) {
  writeStorage(storageKeys.files, files);
  renderFiles();
  updateCounters();
}

function addFile() {
  const title = fileTitle.value.trim();
  const type = fileType.value;
  const link = fileLink.value.trim();
  const note = fileNote.value.trim();

  if (!title) {
    alert('Digite o nome do arquivo.');
    return;
  }

  const files = getFiles();
  files.unshift({ id: Date.now(), title, type, link, note });
  saveFiles(files);

  fileTitle.value = '';
  fileType.value = 'Documento';
  fileLink.value = '';
  fileNote.value = '';
}

function deleteFile(id) {
  saveFiles(getFiles().filter(file => file.id !== id));
}

function clearFiles() {
  if (!confirm('Deseja apagar todos os arquivos registrados?')) return;
  saveFiles([]);
}

function renderFiles() {
  const files = getFiles();

  if (!files.length) {
    fileList.innerHTML = '<div class="empty">Nenhum arquivo salvo.</div>';
    return;
  }

  taskList.innerHTML = taskList.innerHTML; // mantém referência estável

  fileList.innerHTML = files.map(file => `
    <div class="item">
      <div class="item-top">
        <div>
          <h4>${escapeHtml(file.title)}</h4>
          <p>${escapeHtml(file.note || 'Sem observação adicional.')}</p>
        </div>
        <span class="tag">${escapeHtml(file.type)}</span>
      </div>
      <div class="meta">
        ${file.link ? `<span class="tag">Ref: ${escapeHtml(file.link)}</span>` : '<span class="tag">Sem link</span>'}
      </div>
      <div class="item-actions">
        ${file.link ? `<button class="btn-soft small-btn" onclick="window.open('${file.link.replace(/'/g, "\\'")}', '_blank')">Abrir</button>` : ''}
        <button class="btn-danger small-btn" onclick="deleteFile(${file.id})">Excluir</button>
      </div>
    </div>
  `).join('');
}

function getIdeas() {
  return readStorage(storageKeys.ideas, []);
}

function saveIdeas(ideas) {
  writeStorage(storageKeys.ideas, ideas);
  renderIdeas();
  updateCounters();
}

function generateIdeaText(topic, mode) {
  const cleanedTopic = topic || 'um projeto';
  const templates = {
    business: `Ideia de negócio para ${cleanedTopic}: defina público, problema principal, solução simples e primeira forma de venda.`,
    content: `Ideia de conteúdo para ${cleanedTopic}: organize em gancho, dor, solução prática, exemplo e fechamento.`,
    product: `Ideia de produto para ${cleanedTopic}: pense em uma função central, interface limpa e benefício rápido para o usuário.`,
    growth: `Ideia de crescimento para ${cleanedTopic}: una oferta clara, conteúdo de atração e teste inicial de conversão.`
  };
  return templates[mode] || templates.business;
}

function generateIdea() {
  ideaOutput.textContent = generateIdeaText(ideaTopic.value.trim(), ideaMode.value);
}

function saveCurrentIdea() {
  const content = ideaOutput.textContent.trim();
  const topic = ideaTopic.value.trim() || 'Ideia sem tema';
  const mode = ideaMode.value;

  if (!content || content === 'Sua próxima ideia vai aparecer aqui.') {
    alert('Gere uma ideia antes de salvar.');
    return;
  }

  const ideas = getIdeas();
  ideas.unshift({ id: Date.now(), topic, mode, content });
  saveIdeas(ideas);
}

function deleteIdea(id) {
  saveIdeas(getIdeas().filter(idea => idea.id !== id));
}

function clearIdeas() {
  if (!confirm('Deseja apagar todas as ideias salvas?')) return;
  saveIdeas([]);
  ideaOutput.textContent = 'Sua próxima ideia vai aparecer aqui.';
}

function renderIdeas() {
  const ideas = getIdeas();

  if (!ideas.length) {
    ideaList.innerHTML = '<div class="empty">Nenhuma ideia salva.</div>';
    return;
  }

  ideaList.innerHTML = ideas.map(idea => `
    <div class="item">
      <div class="item-top">
        <div>
          <h4>${escapeHtml(idea.topic)}</h4>
          <p>${escapeHtml(idea.content)}</p>
        </div>
        <span class="tag">${escapeHtml(idea.mode)}</span>
      </div>
      <div class="item-actions">
        <button class="btn-soft small-btn use-idea-btn" data-id="${idea.id}">Usar</button>
        <button class="btn-danger small-btn" onclick="deleteIdea(${idea.id})">Excluir</button>
      </div>
    </div>
  `).join('');

  document.querySelectorAll('.use-idea-btn').forEach(button => {
    button.addEventListener('click', () => {
      const selected = ideas.find(idea => idea.id === Number(button.dataset.id));
      if (!selected) return;
      ideaOutput.textContent = selected.content;
      ideaTopic.value = selected.topic;
      ideaMode.value = selected.mode;
    });
  });
}

function updateCounters() {
  const tasks = getTasks();
  const files = getFiles();
  const ideas = getIdeas();

  taskCounter.textContent = `${tasks.length} tasks`;
  ideaCounter.textContent = `${ideas.length} ideas`;
  heroTasks.textContent = tasks.length;
  heroFiles.textContent = files.length;
  heroIdeas.textContent = ideas.length;
}

saveNameBtn.addEventListener('click', saveName);
photoInput.addEventListener('change', handlePhotoUpload);
addTaskBtn.addEventListener('click', addTask);
clearTasksBtn.addEventListener('click', clearTasks);
addFileBtn.addEventListener('click', addFile);
clearFilesBtn.addEventListener('click', clearFiles);
generateIdeaBtn.addEventListener('click', generateIdea);
saveIdeaBtn.addEventListener('click', saveCurrentIdea);
clearIdeasBtn.addEventListener('click', clearIdeas);

nameInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') saveName();
});

ideaTopic.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') generateIdea();
});

updateUserView();
renderTasks();
renderFiles();
renderIdeas();
updateCounters();

window.toggleTask = toggleTask;
window.deleteTask = deleteTask;
window.deleteFile = deleteFile;
window.deleteIdea = deleteIdea;
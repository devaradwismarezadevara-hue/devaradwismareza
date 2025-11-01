// Simple Todo app with localStorage
const taskInput = document.getElementById('taskInput');
const dateInput = document.getElementById('dateInput');
const addBtn = document.getElementById('addBtn');
const tasksTableBody = document.getElementById('tasksTableBody');
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const filterBtn = document.getElementById('filterBtn');
const deleteAllBtn = document.getElementById('deleteAllBtn');

let tasks = []; // array of { id, text, due, completed }

const STORAGE_KEY = 'todo.tasks.v1';

// load from localStorage
function loadTasks(){
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    tasks = raw ? JSON.parse(raw) : [];
  } catch(e){
    tasks = [];
  }
}

// save to localStorage
function saveTasks(){
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// helper to format date (yyyy-mm-dd -> dd MMM yyyy)
function formatDate(iso){
  if(!iso) return '-';
  const d = new Date(iso + 'T00:00:00');
  if (isNaN(d)) return iso;
  return d.toLocaleDateString(undefined, { day:'2-digit', month:'short', year:'numeric' });
}

// render tasks to table with optional filter values from controls
function renderTasks(){
  const term = searchInput.value.trim().toLowerCase();
  const status = statusFilter.value; // all/pending/completed

  const filtered = tasks.filter(t => {
    if(status === 'pending' && t.completed) return false;
    if(status === 'completed' && !t.completed) return false;
    if(term && !(t.text.toLowerCase().includes(term) || (t.due && t.due.includes(term)))) return false;
    return true;
  });

  tasksTableBody.innerHTML = '';

  if(filtered.length === 0){
    const tr = document.createElement('tr');
    tr.className = 'empty-row';
    tr.innerHTML = `<td colspan="4">No task found</td>`;
    tasksTableBody.appendChild(tr);
    return;
  }

  filtered.forEach(t => {
    const tr = document.createElement('tr');

    const taskTd = document.createElement('td');
    taskTd.textContent = t.text;

    const dueTd = document.createElement('td');
    dueTd.textContent = t.due ? formatDate(t.due) : '-';

    const statusTd = document.createElement('td');
    statusTd.textContent = t.completed ? 'Completed' : 'Pending';

    const actionsTd = document.createElement('td');
    actionsTd.className = 'actions';

    // complete/uncomplete button
    const completeBtn = document.createElement('button');
    completeBtn.className = 'complete';
    completeBtn.textContent = t.completed ? 'Undo' : 'Complete';
    completeBtn.onclick = () => { toggleComplete(t.id); };

    // edit button
    const editBtn = document.createElement('button');
    editBtn.className = 'edit';
    editBtn.textContent = 'Edit';
    editBtn.onclick = () => { startEdit(t.id); };

    // delete button
    const delBtn = document.createElement('button');
    delBtn.className = 'del';
    delBtn.textContent = 'Delete';
    delBtn.onclick = () => { deleteTask(t.id); };

    actionsTd.appendChild(completeBtn);
    actionsTd.appendChild(editBtn);
    actionsTd.appendChild(delBtn);

    tr.appendChild(taskTd);
    tr.appendChild(dueTd);
    tr.appendChild(statusTd);
    tr.appendChild(actionsTd);

    tasksTableBody.appendChild(tr);
  });
}

function validateInput(text, date){
  if(!text || text.trim().length < 1) return { ok:false, msg:'Task cannot be empty' };
  // optional: prevent past dates
  if(date){
    const d = new Date(date + 'T00:00:00');
    if (isNaN(d)) return { ok:false, msg:'Invalid date' };
  }
  return { ok:true };
}

function addTask(){
  const text = taskInput.value.trim();
  const due = dateInput.value || null;
  const v = validateInput(text, due);
  if(!v.ok){
    alert(v.msg);
    return;
  }

  const newTask = {
    id: Date.now().toString(),
    text,
    due,
    completed: false
  };

  tasks.unshift(newTask); // newest on top
  saveTasks();
  renderTasks();
  taskInput.value = '';
  dateInput.value = '';
  taskInput.focus();
}

function deleteTask(id){
  if(!confirm('Delete this task?')) return;
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
}

function deleteAll(){
  if(!confirm('Delete ALL tasks? This cannot be undone.')) return;
  tasks = [];
  saveTasks();
  renderTasks();
}

function toggleComplete(id){
  const idx = tasks.findIndex(t => t.id === id);
  if(idx === -1) return;
  tasks[idx].completed = !tasks[idx].completed;
  saveTasks();
  renderTasks();
}

/* --- Edit flow --- */
let editingId = null;
function startEdit(id){
  const t = tasks.find(x => x.id === id);
  if(!t) return;
  editingId = id;
  taskInput.value = t.text;
  dateInput.value = t.due || '';
  taskInput.focus();
  addBtn.textContent = '✓';
  addBtn.title = 'Save changes';
}

function saveEdit(){
  if(!editingId) return addTask();
  const idx = tasks.findIndex(t => t.id === editingId);
  if(idx === -1) { editingId = null; addBtn.textContent = '+'; return; }

  const text = taskInput.value.trim();
  const due = dateInput.value || null;
  const v = validateInput(text, due);
  if(!v.ok){ alert(v.msg); return; }

  tasks[idx].text = text;
  tasks[idx].due = due;
  editingId = null;
  addBtn.textContent = '+';
  taskInput.value = '';
  dateInput.value = '';
  saveTasks();
  renderTasks();
}

/* Events */
addBtn.addEventListener('click', () => {
  if(editingId) saveEdit();
  else addTask();
});

taskInput.addEventListener('keydown', (e) => {
  if(e.key === 'Enter') {
    if(editingId) saveEdit(); else addTask();
  }
});

filterBtn.addEventListener('click', () => renderTasks());
searchInput.addEventListener('input', () => renderTasks());
statusFilter.addEventListener('change', () => renderTasks());
deleteAllBtn.addEventListener('click', deleteAll);

/* init */
loadTasks();
renderTasks();

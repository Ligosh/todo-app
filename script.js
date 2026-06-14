const API_URL = 'http://localhost:3000/tasks';
let allTasks = []; 

// Елементи DOM
const taskInput = document.getElementById('taskInput');
const categoryInput = document.getElementById('categoryInput');
const dateInput = document.getElementById('dateInput');
const priorityInput = document.getElementById('priorityInput');
const taskList = document.getElementById('taskList');
const filterCategory = document.getElementById('filterCategory');
const filterStatus = document.getElementById('filterStatus');

// Темна тема
const themeToggle = document.getElementById('themeToggle');
if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-mode');
    themeToggle.textContent = '☀️';
}
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    themeToggle.textContent = isDark ? '☀️' : '🌙';
});

// Завантаження даних з сервера
async function loadTasks() {
    try {
        const response = await fetch(API_URL);
        allTasks = await response.json();
        renderTasks(); 
    } catch (error) { console.error("Помилка:", error); }
}

// Фільтрація та відмальовка
function renderTasks() {
    updateDashboard();

    const catFilter = filterCategory.value;
    const statFilter = filterStatus.value;

    let filtered = allTasks.filter(task => {
        const matchCategory = catFilter === 'all' || task.category === catFilter;
        const matchStatus = statFilter === 'all' 
            || (statFilter === 'completed' && task.completed) 
            || (statFilter === 'pending' && !task.completed);
        
        return matchCategory && matchStatus;
    });

    filtered.sort((a, b) => a.completed === b.completed ? 0 : a.completed ? 1 : -1);

    taskList.innerHTML = '';
    filtered.forEach(task => {
        const li = document.createElement('li');
        li.classList.add(`priority-${task.priority}`);
        if (task.completed) li.classList.add('completed');

        const dateText = task.dueDate ? `📅 Дедлайн: ${new Date(task.dueDate).toLocaleDateString('uk-UA')}` : '';

        // Якщо категорія "Без категорії", не відображаємо бейдж для кращого вигляду
        const categoryBadge = task.category !== "Без категорії" 
            ? `<span class="category-tag">${task.category}</span>` 
            : '';

        li.innerHTML = `
            <div class="task-info" onclick="toggleTask(${task.id})">
                <div class="task-header">
                    ${categoryBadge}
                    <span class="task-text">${task.text}</span>
                </div>
                <div class="task-date">${dateText}</div>
            </div>
            <button class="delete-btn" onclick="deleteTask(${task.id})">✖</button>
        `;
        taskList.appendChild(li);
    });
}

// Оновлення статистики
function updateDashboard() {
    const total = allTasks.length;
    const completed = allTasks.filter(t => t.completed).length;
    const pending = total - completed;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

    document.getElementById('totalTasks').textContent = total;
    document.getElementById('completedTasks').textContent = completed;
    document.getElementById('pendingTasks').textContent = pending;
    document.getElementById('progressBar').style.width = `${percent}%`;
}

// Додавання завдання
async function addTask() {
    const text = taskInput.value.trim();
    if (!text) return;

    const newTaskData = {
        text: text,
        category: categoryInput.value,
        dueDate: dateInput.value,
        priority: priorityInput.value
    };

    try {
        await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newTaskData)
        });
        taskInput.value = '';
        dateInput.value = '';
        priorityInput.value = 'low';
        loadTasks();
    } catch (error) { console.error(error); }
}

async function toggleTask(id) {
    try {
        await fetch(`${API_URL}/${id}`, { method: 'PUT' });
        loadTasks();
    } catch (error) { console.error(error); }
}

async function deleteTask(id) {
    try {
        await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
        loadTasks();
    } catch (error) { console.error(error); }
}

// Слухачі подій для фільтрів 
filterCategory.addEventListener('change', renderTasks);
filterStatus.addEventListener('change', renderTasks);

// Перший запуск
loadTasks();
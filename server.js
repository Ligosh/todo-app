const express = require('express');
const cors = require('cors');
const fs = require('fs');

const app = express();
const PORT = 3000;
const DATA_FILE = './tasks.json';

app.use(cors());
app.use(express.json());

function readTasks() {
    try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')); } 
    catch { return []; }
}

function writeTasks(tasks) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(tasks, null, 2), 'utf8');
}

app.get('/tasks', (req, res) => res.json(readTasks()));

app.post('/tasks', (req, res) => {
    const tasks = readTasks();
    const newTask = {
        id: Date.now(),
        text: req.body.text,
        category: req.body.category || 'Без категорії',
        priority: req.body.priority || 'low',
        dueDate: req.body.dueDate || null,
        completed: false
    };
    tasks.push(newTask);
    writeTasks(tasks);
    res.status(201).json(newTask);
});

app.put('/tasks/:id', (req, res) => {
    const tasks = readTasks();
    const taskIndex = tasks.findIndex(t => t.id === parseInt(req.params.id));
    if (taskIndex !== -1) {
        tasks[taskIndex].completed = !tasks[taskIndex].completed;
        writeTasks(tasks);
        res.json(tasks[taskIndex]);
    } else {
        res.status(404).json({ message: 'Завдання не знайдено' });
    }
});

app.delete('/tasks/:id', (req, res) => {
    const tasks = readTasks();
    writeTasks(tasks.filter(t => t.id !== parseInt(req.params.id)));
    res.json({ message: 'Видалено' });
});

app.listen(PORT, () => console.log(`Сервер працює: http://localhost:${PORT}`));
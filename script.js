// ===================================
// Taskly — To-Do List Application
// ===================================

(function () {
    'use strict';

    // --- State ---
    let tasks = [];
    let currentFilter = 'all';
    let nextId = 1;

    // --- DOM References ---
    const taskForm = document.getElementById('task-form');
    const taskInput = document.getElementById('task-input');
    const taskList = document.getElementById('task-list');
    const emptyState = document.getElementById('empty-state');
    const statsText = document.getElementById('stats-text');
    const filterBar = document.getElementById('filter-bar');
    const themeToggle = document.getElementById('theme-toggle');

    // --- Initialise ---
    function init() {
        taskForm.addEventListener('submit', handleAddTask);
        filterBar.addEventListener('click', handleFilterClick);
        themeToggle.addEventListener('click', handleThemeToggle);
        render();
    }

    // --- Theme Toggle ---
    function handleThemeToggle() {
        const html = document.documentElement;
        const current = html.getAttribute('data-theme') || 'dark';
        const next = current === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', next);
    }

    // --- Add Task ---
    function handleAddTask(e) {
        e.preventDefault();
        const text = taskInput.value.trim();
        if (!text) return;

        tasks.unshift({
            id: nextId++,
            text: text,
            completed: false,
            createdAt: Date.now(),
        });

        taskInput.value = '';
        taskInput.focus();
        render();
    }

    // --- Toggle Task ---
    function toggleTask(id) {
        const task = tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            render();
        }
    }

    // --- Delete Task ---
    function deleteTask(id) {
        const el = document.querySelector(`[data-task-id="${id}"]`);
        if (el) {
            el.classList.add('removing');
            el.addEventListener('animationend', () => {
                tasks = tasks.filter(t => t.id !== id);
                render();
            }, { once: true });
        } else {
            tasks = tasks.filter(t => t.id !== id);
            render();
        }
    }

    // --- Filter ---
    function handleFilterClick(e) {
        const btn = e.target.closest('.filter-btn');
        if (!btn) return;

        currentFilter = btn.dataset.filter;

        filterBar.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        render();
    }

    function getFilteredTasks() {
        switch (currentFilter) {
            case 'active':
                return tasks.filter(t => !t.completed);
            case 'completed':
                return tasks.filter(t => t.completed);
            default:
                return tasks;
        }
    }

    // --- Stats ---
    function updateStats() {
        const total = tasks.length;
        const done = tasks.filter(t => t.completed).length;

        if (total === 0) {
            statsText.textContent = 'No tasks yet — add one above!';
        } else {
            statsText.textContent = `Total: ${total} · Completed: ${done}`;
        }
    }

    // --- Render ---
    function render() {
        const filtered = getFilteredTasks();

        // Clear list
        taskList.innerHTML = '';

        // Render tasks
        filtered.forEach((task, index) => {
            const li = document.createElement('li');
            li.className = `task-item${task.completed ? ' completed' : ''}`;
            li.dataset.taskId = task.id;
            li.style.animationDelay = `${index * 40}ms`;

            li.innerHTML = `
                <div class="checkbox-wrapper">
                    <input
                        type="checkbox"
                        class="task-checkbox"
                        id="task-cb-${task.id}"
                        ${task.completed ? 'checked' : ''}
                        aria-label="Mark task as ${task.completed ? 'incomplete' : 'complete'}"
                    >
                </div>
                <span class="task-text">${escapeHTML(task.text)}</span>
                <button class="delete-btn" aria-label="Delete task" title="Delete task">
                    <svg viewBox="0 0 24 24" fill="none">
                        <path d="M18 6L6 18M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </button>
            `;

            // Event listeners
            const checkbox = li.querySelector('.task-checkbox');
            checkbox.addEventListener('change', () => toggleTask(task.id));

            const deleteBtn = li.querySelector('.delete-btn');
            deleteBtn.addEventListener('click', () => deleteTask(task.id));

            taskList.appendChild(li);
        });

        // Empty state
        if (filtered.length === 0) {
            emptyState.classList.add('visible');
            if (currentFilter === 'active' && tasks.length > 0) {
                emptyState.querySelector('.empty-text').textContent = 'All tasks are completed! 🎉';
            } else if (currentFilter === 'completed' && tasks.length > 0) {
                emptyState.querySelector('.empty-text').textContent = 'No completed tasks yet.';
            } else {
                emptyState.querySelector('.empty-text').textContent = 'All clear! Nothing to show here.';
            }
        } else {
            emptyState.classList.remove('visible');
        }

        updateStats();
    }

    // --- Helpers ---
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // --- Start ---
    init();
})();

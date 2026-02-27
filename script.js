// Todo List 应用 - 增强版
class TodoApp {
    constructor() {
        this.todos = this.loadTodos();
        this.currentFilter = 'all';
        this.currentSort = 'date';
        this.editingTodoId = null;
        this.init();
    }

    init() {
        // 获取 DOM 元素
        this.todoInput = document.getElementById('todoInput');
        this.addBtn = document.getElementById('addBtn');
        this.todoList = document.getElementById('todoList');
        this.filterBtns = document.querySelectorAll('.filter-btn');
        this.emptyState = document.getElementById('emptyState');
        this.sortSelect = document.getElementById('sortSelect');
        this.dueDateInput = document.getElementById('dueDateInput');
        this.prioritySelect = document.getElementById('prioritySelect');
        this.categorySelect = document.getElementById('categorySelect');

        // 模态框元素
        this.modal = document.getElementById('editModal');
        this.closeModalBtn = document.getElementById('closeModal');
        this.cancelEditBtn = document.getElementById('cancelEdit');
        this.saveEditBtn = document.getElementById('saveEdit');
        this.editTodoInput = document.getElementById('editTodoInput');
        this.editDueDateInput = document.getElementById('editDueDateInput');
        this.editPrioritySelect = document.getElementById('editPrioritySelect');
        this.editCategorySelect = document.getElementById('editCategorySelect');

        // 绑定事件
        this.addBtn.addEventListener('click', () => this.addTodo());
        this.todoInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addTodo();
        });

        // 绑定筛选按钮事件
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.setFilter(e.target.dataset.filter);
            });
        });

        // 绑定排序事件
        this.sortSelect.addEventListener('change', (e) => {
            this.currentSort = e.target.value;
            this.render();
        });

        // 绑定模态框事件
        this.closeModalBtn.addEventListener('click', () => this.closeModal());
        this.cancelEditBtn.addEventListener('click', () => this.closeModal());
        this.saveEditBtn.addEventListener('click', () => this.saveEdit());
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) this.closeModal();
        });

        // 初始渲染
        this.render();
    }

    // 从本地存储加载任务
    loadTodos() {
        const saved = localStorage.getItem('todos');
        return saved ? JSON.parse(saved) : [];
    }

    // 保存任务到本地存储
    saveTodos() {
        localStorage.setItem('todos', JSON.stringify(this.todos));
    }

    // 添加新任务
    addTodo() {
        const text = this.todoInput.value.trim();
        if (!text) return;

        const todo = {
            id: Date.now(),
            text: text,
            completed: false,
            priority: this.prioritySelect.value,
            category: this.categorySelect.value,
            dueDate: this.dueDateInput.value,
            createdAt: new Date().toISOString()
        };

        this.todos.unshift(todo);
        this.saveTodos();

        // 清空输入
        this.todoInput.value = '';
        this.dueDateInput.value = '';
        this.prioritySelect.value = 'low';
        this.categorySelect.value = 'work';
        this.todoInput.focus();

        this.render();
    }

    // 删除任务
    deleteTodo(id) {
        const todoElement = document.querySelector(`[data-id="${id}"]`);
        if (todoElement) {
            todoElement.style.animation = 'slideOut 0.3s ease-out forwards';
            setTimeout(() => {
                this.todos = this.todos.filter(todo => todo.id !== id);
                this.saveTodos();
                this.render();
            }, 300);
        }
    }

    // 切换任务完成状态
    toggleTodo(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            todo.completedAt = todo.completed ? new Date().toISOString() : null;
            this.saveTodos();
            this.render();
        }
    }

    // 打开编辑模态框
    openEditModal(id) {
        const todo = this.todos.find(todo => todo.id === id);
        if (!todo) return;

        this.editingTodoId = id;
        this.editTodoInput.value = todo.text;
        this.editDueDateInput.value = todo.dueDate || '';
        this.editPrioritySelect.value = todo.priority;
        this.editCategorySelect.value = todo.category;

        this.modal.classList.add('show');
        this.editTodoInput.focus();
    }

    // 关闭编辑模态框
    closeModal() {
        this.modal.classList.remove('show');
        this.editingTodoId = null;
    }

    // 保存编辑
    saveEdit() {
        if (!this.editingTodoId) return;

        const text = this.editTodoInput.value.trim();
        if (!text) {
            this.editTodoInput.style.borderColor = '#ff6b6b';
            return;
        }

        const todo = this.todos.find(todo => todo.id === this.editingTodoId);
        if (todo) {
            todo.text = text;
            todo.dueDate = this.editDueDateInput.value || null;
            todo.priority = this.editPrioritySelect.value;
            todo.category = this.editCategorySelect.value;
            todo.updatedAt = new Date().toISOString();

            this.saveTodos();
            this.closeModal();
            this.render();
        }
    }

    // 设置筛选条件
    setFilter(filter) {
        this.currentFilter = filter;

        this.filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });

        this.render();
    }

    // 获取过滤后的任务
    getFilteredTodos() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        switch (this.currentFilter) {
            case 'active':
                return this.todos.filter(todo => !todo.completed);
            case 'completed':
                return this.todos.filter(todo => todo.completed);
            case 'overdue':
                return this.todos.filter(todo => {
                    if (!todo.dueDate || todo.completed) return false;
                    const dueDate = new Date(todo.dueDate);
                    return dueDate < today;
                });
            case 'today':
                return this.todos.filter(todo => {
                    if (!todo.dueDate) return false;
                    const dueDate = new Date(todo.dueDate);
                    return dueDate.toDateString() === today.toDateString();
                });
            default:
                return this.todos;
        }
    }

    // 获取排序后的任务
    getSortedTodos(todos) {
        const sorted = [...todos];

        switch (this.currentSort) {
            case 'priority':
                const priorityOrder = { high: 0, medium: 1, low: 2 };
                sorted.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
                break;
            case 'dueDate':
                sorted.sort((a, b) => {
                    if (!a.dueDate) return 1;
                    if (!b.dueDate) return -1;
                    return new Date(a.dueDate) - new Date(b.dueDate);
                });
                break;
            case 'name':
                sorted.sort((a, b) => a.text.localeCompare(b.text));
                break;
            case 'date':
            default:
                sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
                break;
        }

        return sorted;
    }

    // 检查任务状态
    getTodoStatus(todo) {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (!todo.dueDate || todo.completed) {
            return 'normal';
        }

        const dueDate = new Date(todo.dueDate);
        const diffDays = Math.ceil((dueDate - today) / (1000 * 60 * 60 * 24));

        if (diffDays < 0) return 'overdue';
        if (diffDays <= 2) return 'due-soon';
        return 'normal';
    }

    // 格式化日期时间
    formatDate(dateStr) {
        if (!dateStr) return '';

        const date = new Date(dateStr);
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const hours = date.getHours().toString().padStart(2, '0');
        const minutes = date.getMinutes().toString().padStart(2, '0');
        const timeStr = `${hours}:${minutes}`;

        const diffDays = Math.ceil((date - today) / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return `今天 ${timeStr}`;
        if (diffDays === 1) return `明天 ${timeStr}`;
        if (diffDays === -1) return `昨天 ${timeStr}`;
        if (diffDays < -1) return `${Math.abs(diffDays)} 天前 ${timeStr}`;
        if (diffDays <= 7) return `${diffDays} 天后 ${timeStr}`;

        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(2, '0');
        return `${month}-${day} ${timeStr}`;
    }

    // 获取分类图标
    getCategoryIcon(category) {
        const icons = {
            work: '💼',
            personal: '👤',
            study: '📚',
            health: '💪',
            other: '📌'
        };
        return icons[category] || '📌';
    }

    // 获取优先级图标
    getPriorityIcon(priority) {
        const icons = {
            high: '🔴',
            medium: '🟡',
            low: '🟢'
        };
        return icons[priority] || '🟢';
    }

    // 渲染界面
    render() {
        let filteredTodos = this.getFilteredTodos();
        filteredTodos = this.getSortedTodos(filteredTodos);

        // 渲染任务列表
        this.todoList.innerHTML = '';
        filteredTodos.forEach(todo => {
            const todoElement = this.createTodoElement(todo);
            this.todoList.appendChild(todoElement);
        });

        // 显示/隐藏空状态
        this.emptyState.style.display = filteredTodos.length === 0 ? 'block' : 'none';

        // 更新统计信息
        this.updateStats();
    }

    // 创建任务元素
    createTodoElement(todo) {
        const li = document.createElement('li');
        const status = this.getTodoStatus(todo);

        li.className = `todo-item priority-${todo.priority} ${status} ${todo.completed ? 'completed' : ''}`;
        li.dataset.id = todo.id;

        const checkbox = document.createElement('div');
        checkbox.className = `todo-checkbox ${todo.completed ? 'checked' : ''}`;
        checkbox.addEventListener('click', () => this.toggleTodo(todo.id));

        const content = document.createElement('div');
        content.className = 'todo-content';

        const text = document.createElement('span');
        text.className = 'todo-text';
        text.textContent = todo.text;

        const details = document.createElement('div');
        details.className = 'todo-details';

        // 添加优先级
        const priorityDetail = document.createElement('span');
        priorityDetail.className = 'todo-detail';
        priorityDetail.innerHTML = `${this.getPriorityIcon(todo.priority)} ${todo.priority === 'high' ? '高' : todo.priority === 'medium' ? '中' : '低'}`;
        details.appendChild(priorityDetail);

        // 添加分类
        const categoryDetail = document.createElement('span');
        categoryDetail.className = 'todo-detail';
        categoryDetail.innerHTML = `${this.getCategoryIcon(todo.category)} ${todo.category}`;
        details.appendChild(categoryDetail);

        // 添加截止日期
        if (todo.dueDate) {
            const dateDetail = document.createElement('span');
            dateDetail.className = `todo-detail ${status === 'overdue' ? 'overdue' : status === 'due-soon' ? 'due-soon' : ''}`;
            dateDetail.innerHTML = `📅 ${this.formatDate(todo.dueDate)}`;
            details.appendChild(dateDetail);
        }

        content.appendChild(text);
        content.appendChild(details);

        const actions = document.createElement('div');
        actions.className = 'todo-actions';

        const editBtn = document.createElement('button');
        editBtn.className = 'edit-btn';
        editBtn.innerHTML = '✎';
        editBtn.addEventListener('click', () => this.openEditModal(todo.id));

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.innerHTML = '×';
        deleteBtn.addEventListener('click', () => this.deleteTodo(todo.id));

        actions.appendChild(editBtn);
        actions.appendChild(deleteBtn);

        li.appendChild(checkbox);
        li.appendChild(content);
        li.appendChild(actions);

        return li;
    }

    // 更新统计信息
    updateStats() {
        const total = this.todos.length;
        const completed = this.todos.filter(todo => todo.completed).length;
        const active = total - completed;
        const progress = total > 0 ? (completed / total) * 100 : 0;

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const overdue = this.todos.filter(todo => {
            if (!todo.dueDate || todo.completed) return false;
            const dueDate = new Date(todo.dueDate);
            return dueDate < today;
        }).length;

        // 更新数字
        document.getElementById('totalTasks').textContent = total;
        document.getElementById('activeTasks').textContent = active;
        document.getElementById('completedTasks').textContent = completed;

        // 如果有过期任务数量，更新第三个统计
        const completedTasksElement = document.getElementById('completedTasks');
        if (this.currentFilter === 'overdue') {
            completedTasksElement.textContent = overdue;
            completedTasksElement.parentElement.querySelector('.stat-label').textContent = '已过期';
        } else {
            completedTasksElement.parentElement.querySelector('.stat-label').textContent = '已完成';
        }

        // 更新进度条
        document.getElementById('progressFill').style.width = `${progress}%`;
    }
}

// 添加删除动画的 CSS
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        to {
            opacity: 0;
            transform: translateX(100px);
        }
    }
`;
document.head.appendChild(style);

// 初始化应用
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});

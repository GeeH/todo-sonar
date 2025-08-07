/**
 * Fun Todo App
 * JavaScript for handling todo operations and UI interactions
 */

document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const todoList = document.getElementById('todo-list');
    const addTodoForm = document.getElementById('add-todo-form');
    const todoTitleInput = document.getElementById('todo-title');
    const todoDescriptionInput = document.getElementById('todo-description');
    const todoPrioritySelect = document.getElementById('todo-priority');
    const filterButtons = document.querySelectorAll('.todo-filters button');
    const itemsLeftSpan = document.getElementById('items-left');
    const clearCompletedBtn = document.getElementById('clear-completed');
    const todoItemTemplate = document.getElementById('todo-item-template');

    // API Endpoints
    const API_URL = '/api';
    const TODOS_ENDPOINT = `${API_URL}/todos`;

    // Current filter
    let currentFilter = 'all';

    // Initialize the app
    initApp();

    /**
     * Initialize the application
     */
    function initApp() {
        // Load todos
        loadTodos();

        // Set up event listeners
        setupEventListeners();

        // Initialize drag and drop
        initSortable();
    }

    /**
     * Set up event listeners
     */
    function setupEventListeners() {
        // Add todo form submission
        addTodoForm.addEventListener('submit', handleAddTodo);

        // Filter buttons
        filterButtons.forEach(button => {
            button.addEventListener('click', () => {
                const filter = button.getAttribute('data-filter');
                setActiveFilter(filter);
                filterTodos(filter);
            });
        });

        // Clear completed button
        clearCompletedBtn.addEventListener('click', clearCompletedTodos);

        // Event delegation for todo item actions
        todoList.addEventListener('click', handleTodoItemActions);

        // Event delegation for todo item edit form submission
        todoList.addEventListener('submit', handleTodoItemEdit);

        // Double click to edit
        todoList.addEventListener('dblclick', handleTodoItemDoubleClick);
    }

    /**
     * Initialize Sortable for drag and drop
     */
    function initSortable() {
        new Sortable(todoList, {
            animation: 150,
            ghostClass: 'sortable-ghost',
            chosenClass: 'sortable-chosen',
            handle: '.btn-drag',
            onEnd: function(evt) {
                updateTodoPositions();
            }
        });
    }

    /**
     * Load todos from the API
     */
    async function loadTodos() {
        try {
            const response = await fetch(TODOS_ENDPOINT);
            if (!response.ok) throw new Error('Failed to load todos');

            const todos = await response.json();
            renderTodos(todos);
            updateItemsCount(todos);
        } catch (error) {
            showError('Failed to load todos');
            console.error(error);
        }
    }

    /**
     * Render todos in the list
     */
    function renderTodos(todos) {
        // Clear the list
        todoList.innerHTML = '';

        // Filter todos based on current filter
        const filteredTodos = filterTodosByStatus(todos, currentFilter);

        // Render each todo
        filteredTodos.forEach(todo => {
            const todoElement = createTodoElement(todo);
            todoList.appendChild(todoElement);
        });
    }

    /**
     * Create a todo element from the template
     */
    function createTodoElement(todo) {
        const template = todoItemTemplate.content.cloneNode(true);
        const todoItem = template.querySelector('.todo-item');

        // Set todo data
        todoItem.dataset.id = todo.id;
        if (todo.completed) {
            todoItem.classList.add('completed');
        }

        // Set todo content
        const titleElement = todoItem.querySelector('.todo-title');
        const descriptionElement = todoItem.querySelector('.todo-description');
        const priorityBadge = todoItem.querySelector('.todo-priority-badge');
        const checkbox = todoItem.querySelector('.todo-checkbox input');

        titleElement.textContent = todo.title;
        descriptionElement.textContent = todo.description || '';
        checkbox.checked = todo.completed === 1;

        // Set priority badge
        const priorityText = getPriorityText(todo.priority);
        priorityBadge.textContent = priorityText;
        priorityBadge.classList.add(`priority-${todo.priority}`);

        // Set edit form values
        const editTitleInput = todoItem.querySelector('.edit-title');
        const editDescriptionInput = todoItem.querySelector('.edit-description');
        const editPrioritySelect = todoItem.querySelector('.edit-priority');

        editTitleInput.value = todo.title;
        editDescriptionInput.value = todo.description || '';
        editPrioritySelect.value = todo.priority;

        return todoItem;
    }

    /**
     * Get priority text based on priority value
     */
    function getPriorityText(priority) {
        switch (parseInt(priority)) {
            case 1: return 'Low Priority';
            case 2: return 'Normal Priority';
            case 3: return 'High Priority';
            default: return 'Normal Priority';
        }
    }

    /**
     * Filter todos by status
     */
    function filterTodosByStatus(todos, filter) {
        switch (filter) {
            case 'active':
                return todos.filter(todo => todo.completed === 0);
            case 'completed':
                return todos.filter(todo => todo.completed === 1);
            default:
                return todos;
        }
    }

    /**
     * Set active filter button
     */
    function setActiveFilter(filter) {
        currentFilter = filter;

        filterButtons.forEach(button => {
            if (button.getAttribute('data-filter') === filter) {
                button.classList.add('active');
            } else {
                button.classList.remove('active');
            }
        });
    }

    /**
     * Filter todos based on selected filter
     */
    function filterTodos(filter) {
        loadTodos();
    }

    /**
     * Update the items count
     */
    function updateItemsCount(todos) {
        const activeTodos = todos.filter(todo => todo.completed === 0);
        const count = activeTodos.length;
        itemsLeftSpan.textContent = `${count} item${count !== 1 ? 's' : ''} left`;
    }

    /**
     * Handle adding a new todo
     */
    async function handleAddTodo(event) {
        event.preventDefault();

        const title = todoTitleInput.value.trim();
        if (!title) return;

        const todoData = {
            title: title,
            description: todoDescriptionInput.value.trim(),
            priority: todoPrioritySelect.value,
            completed: 0
        };

        try {
            const response = await fetch(TODOS_ENDPOINT, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(todoData)
            });

            if (!response.ok) throw new Error('Failed to add todo');

            const newTodo = await response.json();

            // Add the new todo to the list if it matches the current filter
            if (currentFilter === 'all' || (currentFilter === 'active' && newTodo.completed === 0)) {
                const todoElement = createTodoElement(newTodo);
                todoElement.classList.add('new');
                todoList.appendChild(todoElement);
            }

            // Clear the form
            addTodoForm.reset();

            // Update the items count
            loadTodos();

            // Show success message
            showSuccess('Todo added successfully!');
        } catch (error) {
            showError('Failed to add todo');
            console.error(error);
        }
    }

    /**
     * Handle todo item actions (toggle, edit, delete)
     */
    function handleTodoItemActions(event) {
        const target = event.target;
        const todoItem = target.closest('.todo-item');
        if (!todoItem) return;

        const todoId = todoItem.dataset.id;

        // Toggle completion
        if (target.matches('.todo-checkbox input')) {
            toggleTodoCompletion(todoId, target.checked);
            return;
        }

        // Edit button
        if (target.matches('.btn-edit') || target.closest('.btn-edit')) {
            showEditForm(todoItem);
            return;
        }

        // Delete button
        if (target.matches('.btn-delete') || target.closest('.btn-delete')) {
            deleteTodo(todoId, todoItem);
            return;
        }

        // Cancel edit button
        if (target.matches('.btn-cancel') || target.closest('.btn-cancel')) {
            hideEditForm(todoItem);
            return;
        }
    }

    /**
     * Handle double click on todo item to edit
     */
    function handleTodoItemDoubleClick(event) {
        const todoItem = event.target.closest('.todo-item');
        if (!todoItem) return;

        // Only trigger if clicking on the content area
        if (event.target.closest('.todo-content')) {
            showEditForm(todoItem);
        }
    }

    /**
     * Show the edit form for a todo item
     */
    function showEditForm(todoItem) {
        const viewDiv = todoItem.querySelector('.todo-item-view');
        const editDiv = todoItem.querySelector('.todo-item-edit');

        viewDiv.style.display = 'none';
        editDiv.style.display = 'block';

        // Focus on the title input
        const titleInput = editDiv.querySelector('.edit-title');
        titleInput.focus();
        titleInput.select();
    }

    /**
     * Hide the edit form for a todo item
     */
    function hideEditForm(todoItem) {
        const viewDiv = todoItem.querySelector('.todo-item-view');
        const editDiv = todoItem.querySelector('.todo-item-edit');

        viewDiv.style.display = 'flex';
        editDiv.style.display = 'none';
    }

    /**
     * Handle todo item edit form submission
     */
    async function handleTodoItemEdit(event) {
        if (!event.target.matches('.edit-form')) return;
        event.preventDefault();

        const todoItem = event.target.closest('.todo-item');
        const todoId = todoItem.dataset.id;

        const titleInput = todoItem.querySelector('.edit-title');
        const descriptionInput = todoItem.querySelector('.edit-description');
        const prioritySelect = todoItem.querySelector('.edit-priority');

        const title = titleInput.value.trim();
        if (!title) return;

        const todoData = {
            title: title,
            description: descriptionInput.value.trim(),
            priority: prioritySelect.value
        };

        try {
            const response = await fetch(`${TODOS_ENDPOINT}/${todoId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(todoData)
            });

            if (!response.ok) throw new Error('Failed to update todo');

            const updatedTodo = await response.json();

            // Update the todo item in the UI
            const titleElement = todoItem.querySelector('.todo-title');
            const descriptionElement = todoItem.querySelector('.todo-description');
            const priorityBadge = todoItem.querySelector('.todo-priority-badge');

            titleElement.textContent = updatedTodo.title;
            descriptionElement.textContent = updatedTodo.description || '';

            // Update priority badge
            priorityBadge.textContent = getPriorityText(updatedTodo.priority);
            priorityBadge.className = 'todo-priority-badge';
            priorityBadge.classList.add(`priority-${updatedTodo.priority}`);

            // Hide the edit form
            hideEditForm(todoItem);

            // Show success message
            showSuccess('Todo updated successfully!');
        } catch (error) {
            showError('Failed to update todo');
            console.error(error);
        }
    }

    /**
     * Toggle todo completion status
     */
    async function toggleTodoCompletion(todoId, isCompleted) {
        try {
            const response = await fetch(`${TODOS_ENDPOINT}/${todoId}/toggle`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json'
                }
            });

            if (!response.ok) throw new Error('Failed to toggle todo completion');

            const updatedTodo = await response.json();

            // Update the UI
            const todoItem = document.querySelector(`.todo-item[data-id="${todoId}"]`);
            if (updatedTodo.completed === 1) {
                todoItem.classList.add('completed');

                // Celebrate with confetti!
                if (window.confetti) {
                    window.confetti.start();

                    // Show a success message
                    showSuccess('Woohoo! Task completed! 🎉');
                }
            } else {
                todoItem.classList.remove('completed');
            }

            // If the current filter doesn't match the todo's new status, remove it
            if ((currentFilter === 'active' && updatedTodo.completed === 1) ||
                (currentFilter === 'completed' && updatedTodo.completed === 0)) {
                todoItem.classList.add('removing');
                setTimeout(() => {
                    todoItem.remove();
                }, 500);
            }

            // Update the items count
            loadTodos();
        } catch (error) {
            showError('Failed to toggle todo completion');
            console.error(error);
        }
    }

    /**
     * Delete a todo
     */
    async function deleteTodo(todoId, todoItem) {
        if (!confirm('Are you sure you want to delete this todo?')) return;

        try {
            const response = await fetch(`${TODOS_ENDPOINT}/${todoId}`, {
                method: 'DELETE'
            });

            if (!response.ok) throw new Error('Failed to delete todo');

            // Remove the todo item from the UI with animation
            todoItem.classList.add('removing');
            setTimeout(() => {
                todoItem.remove();
            }, 500);

            // Update the items count
            loadTodos();

            // Show success message
            showSuccess('Todo deleted successfully!');
        } catch (error) {
            showError('Failed to delete todo');
            console.error(error);
        }
    }

    /**
     * Clear all completed todos
     */
    async function clearCompletedTodos() {
        const completedItems = document.querySelectorAll('.todo-item.completed');
        if (completedItems.length === 0) return;

        if (!confirm('Are you sure you want to clear all completed todos?')) return;

        let hasError = false;

        // Delete each completed todo
        for (const item of completedItems) {
            const todoId = item.dataset.id;

            try {
                const response = await fetch(`${TODOS_ENDPOINT}/${todoId}`, {
                    method: 'DELETE'
                });

                if (!response.ok) throw new Error('Failed to delete todo');

                // Remove the todo item from the UI with animation
                item.classList.add('removing');
                setTimeout(() => {
                    item.remove();
                }, 500);
            } catch (error) {
                hasError = true;
                console.error(error);
            }
        }

        // Update the items count
        loadTodos();

        // Show appropriate message
        if (hasError) {
            showError('Failed to clear some completed todos');
        } else {
            showSuccess('Completed todos cleared successfully!');
        }
    }

    /**
     * Update todo positions after drag and drop
     */
    async function updateTodoPositions() {
        const todoItems = document.querySelectorAll('.todo-item');
        const positions = {};

        todoItems.forEach((item, index) => {
            positions[item.dataset.id] = index + 1;
        });

        try {
            const response = await fetch(`${TODOS_ENDPOINT}/positions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ positions })
            });

            if (!response.ok) throw new Error('Failed to update positions');

            // Show success message
            showSuccess('Todo order updated!');
        } catch (error) {
            showError('Failed to update todo order');
            console.error(error);

            // Reload todos to restore original order
            loadTodos();
        }
    }

    /**
     * Show a success message
     */
    function showSuccess(message) {
        // You can implement a toast notification system here
        console.log('Success:', message);
    }

    /**
     * Show an error message
     */
    function showError(message) {
        // You can implement a toast notification system here
        console.error('Error:', message);
        alert(message);
    }
});

// ============================================
// MAIN KANBAN APPLICATION
// ============================================

// Shared utility functions
const Utils = {
    // Format date for display
    formatDate: function(dateString) {
        if (!dateString) return 'No deadline';
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const date = new Date(dateString);
        date.setHours(0, 0, 0, 0);
        
        const timeDiff = date.getTime() - today.getTime();
        const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
        
        if (daysDiff === 0) return 'Today';
        if (daysDiff === 1) return 'Tomorrow';
        if (daysDiff === -1) return 'Yesterday';
        if (daysDiff < 0) return `${Math.abs(daysDiff)} days ago`;
        if (daysDiff > 0) return `In ${daysDiff} days`;
        
        return date.toLocaleDateString();
    },
    
    // Check if date is urgent
    isDateUrgent: function(dateString) {
        if (!dateString) return false;
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const date = new Date(dateString);
        date.setHours(0, 0, 0, 0);
        
        const timeDiff = date.getTime() - today.getTime();
        const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
        
        return daysDiff <= 3 && daysDiff >= 0;
    },
    
    // Check if date is overdue
    isDateOverdue: function(dateString) {
        if (!dateString) return false;
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const date = new Date(dateString);
        date.setHours(0, 0, 0, 0);
        
        const timeDiff = date.getTime() - today.getTime();
        const daysDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
        
        return daysDiff < 0;
    },
    
    // Show notification
    showNotification: function(message, type = 'success') {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        // Create notification
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        
        let icon = 'info-circle';
        if (type === 'success') icon = 'check-circle';
        else if (type === 'error') icon = 'exclamation-circle';
        else if (type === 'warning') icon = 'exclamation-triangle';
        
        notification.innerHTML = `
            <i class="fas fa-${icon}"></i>
            <span>${message}</span>
            <button class="notification-close">
                <i class="fas fa-times"></i>
            </button>
        `;
        
        document.body.appendChild(notification);
        
        // Add close event
        const closeBtn = notification.querySelector('.notification-close');
        closeBtn.addEventListener('click', () => {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        });
        
        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => notification.remove(), 300);
            }
        }, 5000);
    },
    
    // Load tasks from localStorage
    loadTasks: function() {
        try {
            const savedTasks = localStorage.getItem('kanbanTasks');
            return savedTasks ? JSON.parse(savedTasks) : [];
        } catch (error) {
            console.error('Error loading tasks:', error);
            return [];
        }
    },
    
    // Save tasks to localStorage
    saveTasks: function(tasks) {
        try {
            localStorage.setItem('kanbanTasks', JSON.stringify(tasks));
        } catch (error) {
            console.error('Error saving tasks:', error);
        }
    },
    
    // Get sample tasks
    getSampleTasks: function() {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 7);
        
        return [
            {
                id: 1,
                title: "Design homepage layout",
                description: "Create wireframes and mockups for the new homepage design",
                status: "To Do",
                priority: "High",
                deadline: tomorrow.toISOString().split('T')[0],
                tags: ["Design", "UI"],
                assignee: "Sarah Johnson",
                createdAt: today.toISOString(),
                updatedAt: today.toISOString()
            },
            {
                id: 2,
                title: "Implement user authentication",
                description: "Develop secure login and registration functionality",
                status: "In Progress",
                priority: "High",
                deadline: nextWeek.toISOString().split('T')[0],
                tags: ["Development", "Backend"],
                assignee: "Mike Chen",
                createdAt: today.toISOString(),
                updatedAt: today.toISOString()
            },
            {
                id: 3,
                title: "Fix mobile responsive issues",
                description: "Address CSS problems on mobile devices",
                status: "Review",
                priority: "Medium",
                deadline: tomorrow.toISOString().split('T')[0],
                tags: ["Development", "Bug"],
                assignee: "John Smith",
                createdAt: today.toISOString(),
                updatedAt: today.toISOString()
            },
            {
                id: 4,
                title: "Create project documentation",
                description: "Write comprehensive documentation for the API",
                status: "Done",
                priority: "Low",
                deadline: "2023-10-05",
                tags: [],
                assignee: "Emma Davis",
                createdAt: today.toISOString(),
                updatedAt: today.toISOString()
            },
            {
                id: 5,
                title: "Set up database schema",
                description: "Design and implement the database structure",
                status: "Done",
                priority: "Medium",
                deadline: "2023-10-03",
                tags: ["Development", "Backend"],
                assignee: "Mike Chen",
                createdAt: today.toISOString(),
                updatedAt: today.toISOString()
            },
            {
                id: 6,
                title: "Update brand colors",
                description: "Apply new brand color palette to all components",
                status: "To Do",
                priority: "Medium",
                deadline: nextWeek.toISOString().split('T')[0],
                tags: ["Design"],
                assignee: "Sarah Johnson",
                createdAt: today.toISOString(),
                updatedAt: today.toISOString()
            }
        ];
    }
};

// ============================================
// KANBAN BOARD APPLICATION (for index.html)
// ============================================

const KanbanApp = {
    tasks: [],
    editingTaskId: null,
    
    init: function() {
        this.loadData();
        this.setupEventListeners();
        this.renderAllTasks();
        this.setActiveNavLink();
        
        // Set default deadline to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const taskDeadline = document.getElementById('taskDeadline');
        if (taskDeadline) {
            taskDeadline.value = tomorrow.toISOString().split('T')[0];
        }
    },
    
    loadData: function() {
        let savedTasks = Utils.loadTasks();
        if (savedTasks.length === 0) {
            this.tasks = Utils.getSampleTasks();
            Utils.saveTasks(this.tasks);
        } else {
            this.tasks = savedTasks;
        }
    },
    
    setupEventListeners: function() {
        // Add task button
        const addTaskBtn = document.getElementById('addTaskBtn');
        if (addTaskBtn) {
            addTaskBtn.addEventListener('click', () => this.openTaskForm());
        }
        
        // Add task buttons in columns
        document.querySelectorAll('.add-task').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const status = e.target.getAttribute('data-status');
                this.openTaskForm(status);
            });
        });
        
        // Close panel button
        const closePanelBtn = document.getElementById('closePanelBtn');
        if (closePanelBtn) {
            closePanelBtn.addEventListener('click', () => this.closeTaskForm());
        }
        
        // Overlay click
        const overlay = document.getElementById('overlay');
        if (overlay) {
            overlay.addEventListener('click', () => this.closeTaskForm());
        }
        
        // Form submission
        const taskForm = document.getElementById('taskForm');
        if (taskForm) {
            taskForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveTask();
            });
        }
        
        // Delete task button
        const deleteTaskBtn = document.getElementById('deleteTaskBtn');
        if (deleteTaskBtn) {
            deleteTaskBtn.addEventListener('click', () => this.deleteTask());
        }
        
        // Tag selection
        document.querySelectorAll('.tag-selector .tag').forEach(tag => {
            tag.addEventListener('click', (e) => {
                e.target.classList.toggle('selected');
                this.updateSelectedTags();
            });
        });
        
        // Notification button
        const notificationBtn = document.getElementById('notificationBtn');
        if (notificationBtn) {
            notificationBtn.addEventListener('click', () => {
                Utils.showNotification('You have 3 unread notifications', 'info');
            });
        }
        
        // User button
        const userBtn = document.getElementById('userBtn');
        if (userBtn) {
            userBtn.addEventListener('click', () => {
                Utils.showNotification('User profile menu would open here', 'info');
            });
        }
    },
    
    setActiveNavLink: function() {
        // Get current page filename
        const currentPage = window.location.pathname.split('/').pop() || 'index.html';
        
        // Set active class on nav links
        document.querySelectorAll('.nav-links a').forEach(link => {
            const href = link.getAttribute('href');
            if (href === currentPage) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    },
    
    openTaskForm: function(status = 'To Do') {
        const taskPanel = document.getElementById('taskPanel');
        const overlay = document.getElementById('overlay');
        
        if (taskPanel && overlay) {
            taskPanel.classList.add('active');
            overlay.classList.add('active');
            
            const taskStatus = document.getElementById('taskStatus');
            const deleteTaskBtn = document.getElementById('deleteTaskBtn');
            const panelTitle = document.getElementById('panelTitle');
            
            if (taskStatus) taskStatus.value = status;
            if (deleteTaskBtn) deleteTaskBtn.style.display = 'none';
            if (panelTitle) panelTitle.textContent = 'Create New Task';
            
            // Reset form
            this.resetForm();
        }
    },
    
    closeTaskForm: function() {
        const taskPanel = document.getElementById('taskPanel');
        const overlay = document.getElementById('overlay');
        
        if (taskPanel && overlay) {
            taskPanel.classList.remove('active');
            overlay.classList.remove('active');
            this.editingTaskId = null;
            this.resetForm();
        }
    },
    
    resetForm: function() {
        const taskId = document.getElementById('taskId');
        const taskForm = document.getElementById('taskForm');
        const selectedTags = document.getElementById('selectedTags');
        
        if (taskId) taskId.value = '';
        if (taskForm) taskForm.reset();
        if (selectedTags) selectedTags.value = '[]';
        
        // Reset tag selection
        document.querySelectorAll('.tag-selector .tag').forEach(tag => {
            tag.classList.remove('selected');
        });
        
        // Set default deadline to tomorrow
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const taskDeadline = document.getElementById('taskDeadline');
        if (taskDeadline) {
            taskDeadline.value = tomorrow.toISOString().split('T')[0];
        }
    },
    
    editTask: function(taskId) {
        const task = this.tasks.find(t => t.id === taskId);
        if (!task) return;
        
        this.editingTaskId = taskId;
        
        // Fill form with task data
        const taskIdInput = document.getElementById('taskId');
        const taskTitle = document.getElementById('taskTitle');
        const taskDescription = document.getElementById('taskDescription');
        const taskStatus = document.getElementById('taskStatus');
        const taskPriority = document.getElementById('taskPriority');
        const taskDeadline = document.getElementById('taskDeadline');
        const taskAssignee = document.getElementById('taskAssignee');
        const deleteTaskBtn = document.getElementById('deleteTaskBtn');
        const panelTitle = document.getElementById('panelTitle');
        
        if (taskIdInput) taskIdInput.value = task.id;
        if (taskTitle) taskTitle.value = task.title;
        if (taskDescription) taskDescription.value = task.description;
        if (taskStatus) taskStatus.value = task.status;
        if (taskPriority) taskPriority.value = task.priority;
        if (taskDeadline) taskDeadline.value = task.deadline;
        if (taskAssignee) taskAssignee.value = task.assignee;
        if (deleteTaskBtn) deleteTaskBtn.style.display = 'block';
        if (panelTitle) panelTitle.textContent = 'Edit Task';
        
        // Select tags
        document.querySelectorAll('.tag-selector .tag').forEach(tag => {
            tag.classList.remove('selected');
            if (task.tags.includes(tag.getAttribute('data-tag'))) {
                tag.classList.add('selected');
            }
        });
        this.updateSelectedTags();
        
        // Open panel
        const taskPanel = document.getElementById('taskPanel');
        const overlay = document.getElementById('overlay');
        if (taskPanel && overlay) {
            taskPanel.classList.add('active');
            overlay.classList.add('active');
        }
    },
    
    updateSelectedTags: function() {
        const selectedTags = document.getElementById('selectedTags');
        if (selectedTags) {
            const selected = Array.from(document.querySelectorAll('.tag-selector .tag.selected'))
                .map(tag => tag.getAttribute('data-tag'));
            selectedTags.value = JSON.stringify(selected);
        }
    },
    
    saveTask: function() {
        // Get form values
        const taskId = document.getElementById('taskId')?.value;
        const title = document.getElementById('taskTitle')?.value.trim();
        const description = document.getElementById('taskDescription')?.value.trim();
        const status = document.getElementById('taskStatus')?.value;
        const priority = document.getElementById('taskPriority')?.value;
        const deadline = document.getElementById('taskDeadline')?.value;
        const assignee = document.getElementById('taskAssignee')?.value;
        const tags = JSON.parse(document.getElementById('selectedTags')?.value || '[]');
        
        // Validate
        if (!title) {
            Utils.showNotification('Task title is required', 'error');
            return;
        }
        
        if (taskId) {
            // Update existing task
            const taskIndex = this.tasks.findIndex(t => t.id === parseInt(taskId));
            if (taskIndex !== -1) {
                this.tasks[taskIndex] = {
                    ...this.tasks[taskIndex],
                    title,
                    description,
                    status,
                    priority,
                    deadline,
                    tags,
                    assignee,
                    updatedAt: new Date().toISOString()
                };
                Utils.showNotification(`Task "${title}" updated successfully!`);
            }
        } else {
            // Create new task
            const newId = this.tasks.length > 0 ? Math.max(...this.tasks.map(t => t.id)) + 1 : 1;
            const newTask = {
                id: newId,
                title,
                description,
                status,
                priority,
                deadline,
                tags,
                assignee,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            this.tasks.push(newTask);
            Utils.showNotification(`Task "${title}" created successfully!`);
        }
        
        // Save and update UI
        Utils.saveTasks(this.tasks);
        this.renderAllTasks();
        this.closeTaskForm();
    },
    
    deleteTask: function() {
        if (!this.editingTaskId) return;
        
        const task = this.tasks.find(t => t.id === this.editingTaskId);
        if (!task) return;
        
        if (confirm(`Are you sure you want to delete "${task.title}"?`)) {
            this.tasks = this.tasks.filter(t => t.id !== this.editingTaskId);
            Utils.saveTasks(this.tasks);
            this.renderAllTasks();
            this.closeTaskForm();
            Utils.showNotification(`Task "${task.title}" deleted successfully!`, 'info');
        }
    },
    
    renderAllTasks: function() {
        // Clear all columns
        ['todo', 'inprogress', 'review', 'done'].forEach(status => {
            const container = document.getElementById(`${status}-tasks`);
            if (container) {
                container.innerHTML = '';
            }
        });
        
        // Render each task
        this.tasks.forEach(task => {
            this.renderTask(task);
        });
        
        // Update task counts
        this.updateTaskCounts();
    },
    
    renderTask: function(task) {
        const columnId = `${task.status.toLowerCase().replace(' ', '')}-tasks`;
        const targetColumn = document.getElementById(columnId);
        
        if (!targetColumn) return;
        
        // Create task element
        const taskElement = document.createElement('div');
        taskElement.className = `task-card ${task.priority.toLowerCase()}-priority`;
        taskElement.setAttribute('data-task-id', task.id);
        
        // Format deadline
        const deadlineText = Utils.formatDate(task.deadline);
        let deadlineClass = '';
        if (Utils.isDateOverdue(task.deadline) || Utils.isDateUrgent(task.deadline)) {
            deadlineClass = 'urgent';
        }
        
        // Priority badge
        const priorityClass = `priority-${task.priority.toLowerCase()}`;
        
        // Tags HTML
        let tagsHTML = '';
        task.tags.forEach(tag => {
            let tagClass = '';
            if (tag === 'Design' || tag === 'UI') tagClass = 'tag-design';
            else if (tag === 'Development' || tag === 'Backend') tagClass = 'tag-dev';
            else if (tag === 'Bug') tagClass = 'tag-bug';
            
            tagsHTML += `<span class="tag ${tagClass}">${tag}</span>`;
        });
        
        // Task HTML
        taskElement.innerHTML = `
            <div class="task-actions">
                <button class="action-btn edit" title="Edit task">
                    <i class="fas fa-edit"></i>
                </button>
                <button class="action-btn delete" title="Delete task">
                    <i class="fas fa-trash"></i>
                </button>
            </div>
            <div class="task-header">
                <div class="task-title">${task.title}</div>
                <div class="task-priority ${priorityClass}">${task.priority}</div>
            </div>
            <div class="task-description">${task.description}</div>
            <div class="task-footer">
                <div class="task-tags">${tagsHTML}</div>
                <div class="task-deadline ${deadlineClass}">
                    <i class="far fa-calendar-alt"></i> ${deadlineText}
                </div>
            </div>
            ${task.assignee ? `<div class="task-assignee">
                <i class="fas fa-user"></i> ${task.assignee}
            </div>` : ''}
        `;
        
        // Add event listeners for action buttons
        taskElement.querySelector('.action-btn.edit').addEventListener('click', (e) => {
            e.stopPropagation();
            this.editTask(task.id);
        });
        
        taskElement.querySelector('.action-btn.delete').addEventListener('click', (e) => {
            e.stopPropagation();
            if (confirm(`Delete "${task.title}"?`)) {
                this.tasks = this.tasks.filter(t => t.id !== task.id);
                Utils.saveTasks(this.tasks);
                this.renderAllTasks();
                Utils.showNotification(`Task "${task.title}" deleted`, 'info');
            }
        });
        
        // Add click event to edit task (whole card)
        taskElement.addEventListener('click', (e) => {
            if (!e.target.closest('.task-actions')) {
                this.editTask(task.id);
            }
        });
        
        targetColumn.appendChild(taskElement);
    },
    
    updateTaskCounts: function() {
        const counts = {
            'To Do': 0,
            'In Progress': 0,
            'Review': 0,
            'Done': 0
        };
        
        this.tasks.forEach(task => {
            if (counts[task.status] !== undefined) {
                counts[task.status]++;
            }
        });
        
        // Update count elements
        const todoCount = document.getElementById('todo-count');
        const inprogressCount = document.getElementById('inprogress-count');
        const reviewCount = document.getElementById('review-count');
        const doneCount = document.getElementById('done-count');
        
        if (todoCount) todoCount.textContent = counts['To Do'];
        if (inprogressCount) inprogressCount.textContent = counts['In Progress'];
        if (reviewCount) reviewCount.textContent = counts['Review'];
        if (doneCount) doneCount.textContent = counts['Done'];
    }
};

// ============================================
// CALENDAR APPLICATION (for calendar.html)
// ============================================

const CalendarApp = {
    currentDate: new Date(),
    tasks: [],
    
    init: function() {
        this.loadTasks();
        this.setupEventListeners();
        this.renderCalendar();
        this.setActiveNavLink();
    },
    
    loadTasks: function() {
        this.tasks = Utils.loadTasks();
        if (this.tasks.length === 0) {
            this.tasks = Utils.getSampleTasks();
        }
    },
    
    setupEventListeners: function() {
        // Navigation buttons
        const prevMonthBtn = document.getElementById('prevMonth');
        const nextMonthBtn = document.getElementById('nextMonth');
        const todayBtn = document.getElementById('todayBtn');
        const monthViewBtn = document.getElementById('monthView');
        const weekViewBtn = document.getElementById('weekView');
        
        if (prevMonthBtn) {
            prevMonthBtn.addEventListener('click', () => this.navigateMonth(-1));
        }
        
        if (nextMonthBtn) {
            nextMonthBtn.addEventListener('click', () => this.navigateMonth(1));
        }
        
        if (todayBtn) {
            todayBtn.addEventListener('click', () => this.goToToday());
        }
        
        if (monthViewBtn) {
            monthViewBtn.addEventListener('click', () => this.setView('month'));
        }
        
        if (weekViewBtn) {
            weekViewBtn.addEventListener('click', () => this.setView('week'));
        }
        
        // Notification button
        const notificationBtn = document.getElementById('notificationBtn');
        if (notificationBtn) {
            notificationBtn.addEventListener('click', () => {
                Utils.showNotification('You have 3 unread notifications', 'info');
            });
        }
        
        // User button
        const userBtn = document.getElementById('userBtn');
        if (userBtn) {
            userBtn.addEventListener('click', () => {
                Utils.showNotification('User profile menu would open here', 'info');
            });
        }
    },
    
    setActiveNavLink: function() {
        // Get current page filename
        const currentPage = window.location.pathname.split('/').pop() || 'calendar.html';
        
        // Set active class on nav links
        document.querySelectorAll('.nav-links a').forEach(link => {
            const href = link.getAttribute('href');
            if (href === currentPage) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    },
    
    navigateMonth: function(direction) {
        this.currentDate.setMonth(this.currentDate.getMonth() + direction);
        this.renderCalendar();
    },
    
    goToToday: function() {
        this.currentDate = new Date();
        this.renderCalendar();
    },
    
    setView: function(view) {
        // Update button states
        const monthViewBtn = document.getElementById('monthView');
        const weekViewBtn = document.getElementById('weekView');
        
        if (view === 'month') {
            if (monthViewBtn) monthViewBtn.classList.add('btn-primary');
            if (monthViewBtn) monthViewBtn.classList.remove('btn-secondary');
            if (weekViewBtn) weekViewBtn.classList.add('btn-secondary');
            if (weekViewBtn) weekViewBtn.classList.remove('btn-primary');
        } else {
            if (weekViewBtn) weekViewBtn.classList.add('btn-primary');
            if (weekViewBtn) weekViewBtn.classList.remove('btn-secondary');
            if (monthViewBtn) monthViewBtn.classList.add('btn-secondary');
            if (monthViewBtn) monthViewBtn.classList.remove('btn-primary');
        }
        
        // In a real app, this would switch between month and week views
        Utils.showNotification(`Switched to ${view} view`, 'info');
    },
    
    renderCalendar: function() {
        // Update month header
        const currentMonth = document.getElementById('currentMonth');
        if (currentMonth) {
            const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                'July', 'August', 'September', 'October', 'November', 'December'];
            const month = monthNames[this.currentDate.getMonth()];
            const year = this.currentDate.getFullYear();
            currentMonth.textContent = `${month} ${year}`;
        }
        
        // Get calendar grid
        const calendarGrid = document.getElementById('calendarGrid');
        if (!calendarGrid) return;
        
        // Clear existing calendar
        calendarGrid.innerHTML = '';
        
        // Add day headers
        const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        dayNames.forEach(day => {
            const dayHeader = document.createElement('div');
            dayHeader.className = 'calendar-day-header';
            dayHeader.textContent = day;
            calendarGrid.appendChild(dayHeader);
        });
        
        // Get first day of month and number of days
        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startingDay = firstDay.getDay();
        
        // Add empty cells for days before first day of month
        for (let i = 0; i < startingDay; i++) {
            const emptyDay = document.createElement('div');
            emptyDay.className = 'calendar-day';
            calendarGrid.appendChild(emptyDay);
        }
        
        // Add days of the month
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        for (let day = 1; day <= daysInMonth; day++) {
            const dayElement = document.createElement('div');
            const currentDay = new Date(year, month, day);
            
            dayElement.className = 'calendar-day';
            if (currentDay.getTime() === today.getTime()) {
                dayElement.classList.add('today');
            }
            
            // Add date
            const dateElement = document.createElement('div');
            dateElement.className = 'date';
            dateElement.textContent = day;
            dayElement.appendChild(dateElement);
            
            // Add tasks for this day
            const dayTasks = this.getTasksForDate(year, month, day);
            dayTasks.forEach(task => {
                const taskElement = document.createElement('div');
                taskElement.className = 'calendar-task';
                taskElement.textContent = task.title;
                taskElement.title = `${task.title}\nPriority: ${task.priority}\nAssignee: ${task.assignee}`;
                taskElement.style.borderLeftColor = this.getPriorityColor(task.priority);
                
                taskElement.addEventListener('click', (e) => {
                    e.stopPropagation();
                    // In a real app, this would open the task
                    Utils.showNotification(`Opening task: ${task.title}`, 'info');
                });
                
                dayElement.appendChild(taskElement);
            });
            
            calendarGrid.appendChild(dayElement);
        }
    },
    
    getTasksForDate: function(year, month, day) {
        const targetDate = new Date(year, month, day);
        targetDate.setHours(0, 0, 0, 0);
        
        return this.tasks.filter(task => {
            if (!task.deadline) return false;
            const taskDate = new Date(task.deadline);
            taskDate.setHours(0, 0, 0, 0);
            return taskDate.getTime() === targetDate.getTime();
        });
    },
    
    getPriorityColor: function(priority) {
        switch (priority.toLowerCase()) {
            case 'high': return '#ef4444';
            case 'medium': return '#f59e0b';
            case 'low': return '#10b981';
            default: return '#3b82f6';
        }
    }
};

// ============================================
// ANALYTICS APPLICATION (for analytics.html)
// ============================================

const AnalyticsApp = {
    tasks: [],
    charts: {},
    
    init: function() {
        this.loadTasks();
        this.setupEventListeners();
        this.updateStats();
        this.renderCharts();
        this.setActiveNavLink();
    },
    
    loadTasks: function() {
        this.tasks = Utils.loadTasks();
        if (this.tasks.length === 0) {
            this.tasks = Utils.getSampleTasks();
        }
    },
    
    setupEventListeners: function() {
        // Export button
        const exportBtn = document.getElementById('exportBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', () => this.exportReport());
        }
        
        // Notification button
        const notificationBtn = document.getElementById('notificationBtn');
        if (notificationBtn) {
            notificationBtn.addEventListener('click', () => {
                Utils.showNotification('You have 3 unread notifications', 'info');
            });
        }
        
        // User button
        const userBtn = document.getElementById('userBtn');
        if (userBtn) {
            userBtn.addEventListener('click', () => {
                Utils.showNotification('User profile menu would open here', 'info');
            });
        }
    },
    
    setActiveNavLink: function() {
        // Get current page filename
        const currentPage = window.location.pathname.split('/').pop() || 'analytics.html';
        
        // Set active class on nav links
        document.querySelectorAll('.nav-links a').forEach(link => {
            const href = link.getAttribute('href');
            if (href === currentPage) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    },
    
    updateStats: function() {
        // Calculate stats
        const completedTasks = this.tasks.filter(t => t.status === 'Done').length;
        const inProgressTasks = this.tasks.filter(t => t.status === 'In Progress').length;
        const overdueTasks = this.tasks.filter(t => Utils.isDateOverdue(t.deadline)).length;
        
        // Calculate productivity (simplified)
        const totalTasks = this.tasks.length;
        const productivity = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
        
        // Update UI
        const completedEl = document.getElementById('completedTasks');
        const inProgressEl = document.getElementById('inProgressTasks');
        const overdueEl = document.getElementById('overdueTasks');
        const productivityEl = document.getElementById('productivity');
        
        if (completedEl) completedEl.textContent = completedTasks;
        if (inProgressEl) inProgressEl.textContent = inProgressTasks;
        if (overdueEl) overdueEl.textContent = overdueTasks;
        if (productivityEl) productivityEl.textContent = `${productivity}%`;
    },
    
    renderCharts: function() {
        // Status Distribution Chart
        const statusCtx = document.getElementById('statusChart');
        if (statusCtx) {
            const statusData = this.getStatusData();
            this.charts.status = new Chart(statusCtx, {
                type: 'doughnut',
                data: {
                    labels: statusData.labels,
                    datasets: [{
                        data: statusData.values,
                        backgroundColor: ['#3b82f6', '#f59e0b', '#8b5cf6', '#10b981'],
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: {
                            position: 'bottom'
                        }
                    }
                }
            });
        }
        
        // Priority Distribution Chart
        const priorityCtx = document.getElementById('priorityChart');
        if (priorityCtx) {
            const priorityData = this.getPriorityData();
            this.charts.priority = new Chart(priorityCtx, {
                type: 'bar',
                data: {
                    labels: priorityData.labels,
                    datasets: [{
                        label: 'Tasks',
                        data: priorityData.values,
                        backgroundColor: ['#10b981', '#f59e0b', '#ef4444'],
                        borderWidth: 1
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true,
                            ticks: {
                                stepSize: 1
                            }
                        }
                    }
                }
            });
        }
        
        // Weekly Trend Chart
        const trendCtx = document.getElementById('trendChart');
        if (trendCtx) {
            const trendData = this.getTrendData();
            this.charts.trend = new Chart(trendCtx, {
                type: 'line',
                data: {
                    labels: trendData.labels,
                    datasets: [{
                        label: 'Tasks Completed',
                        data: trendData.values,
                        borderColor: '#3b82f6',
                        backgroundColor: 'rgba(59, 130, 246, 0.1)',
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        y: {
                            beginAtZero: true
                        }
                    }
                }
            });
        }
        
        // Team Performance Chart
        const teamCtx = document.getElementById('teamChart');
        if (teamCtx) {
            const teamData = this.getTeamData();
            this.charts.team = new Chart(teamCtx, {
                type: 'radar',
                data: {
                    labels: teamData.labels,
                    datasets: [{
                        label: 'Task Completion',
                        data: teamData.values,
                        backgroundColor: 'rgba(59, 130, 246, 0.2)',
                        borderColor: '#3b82f6',
                        borderWidth: 2
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    scales: {
                        r: {
                            beginAtZero: true,
                            max: 10
                        }
                    }
                }
            });
        }
    },
    
    getStatusData: function() {
        const statusCounts = {
            'To Do': 0,
            'In Progress': 0,
            'Review': 0,
            'Done': 0
        };
        
        this.tasks.forEach(task => {
            if (statusCounts[task.status] !== undefined) {
                statusCounts[task.status]++;
            }
        });
        
        return {
            labels: Object.keys(statusCounts),
            values: Object.values(statusCounts)
        };
    },
    
    getPriorityData: function() {
        const priorityCounts = {
            'Low': 0,
            'Medium': 0,
            'High': 0
        };
        
        this.tasks.forEach(task => {
            if (priorityCounts[task.priority] !== undefined) {
                priorityCounts[task.priority]++;
            }
        });
        
        return {
            labels: Object.keys(priorityCounts),
            values: Object.values(priorityCounts)
        };
    },
    
    getTrendData: function() {
        // Generate sample trend data
        const labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4', 'Week 5'];
        const values = [3, 5, 7, 8, 10]; // Increasing trend
        
        return { labels, values };
    },
    
    getTeamData: function() {
        // Generate sample team data
        const teamMembers = ['John', 'Sarah', 'Mike', 'Emma', 'Alex'];
        const performance = [8, 9, 7, 8, 6]; // Performance scores
        
        return {
            labels: teamMembers,
            values: performance
        };
    },
    
    exportReport: function() {
        // In a real app, this would generate and download a report
        Utils.showNotification('Exporting analytics report...', 'info');
        
        // Simulate export process
        setTimeout(() => {
            Utils.showNotification('Report exported successfully!', 'success');
        }, 1000);
    }
};

// ============================================
// SETTINGS APPLICATION (for settings.html)
// ============================================

const SettingsApp = {
    init: function() {
        this.setupEventListeners();
        this.setActiveNavLink();
        this.loadSettings();
    },
    
    setupEventListeners: function() {
        // Save settings button
        const saveBtn = document.getElementById('saveSettingsBtn');
        if (saveBtn) {
            saveBtn.addEventListener('click', () => this.saveSettings());
        }
        
        // Settings tabs
        document.querySelectorAll('.settings-tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                const tabName = e.target.getAttribute('data-tab');
                this.switchTab(tabName);
            });
        });
        
        // Notification button
        const notificationBtn = document.getElementById('notificationBtn');
        if (notificationBtn) {
            notificationBtn.addEventListener('click', () => {
                Utils.showNotification('You have 3 unread notifications', 'info');
            });
        }
        
        // User button
        const userBtn = document.getElementById('userBtn');
        if (userBtn) {
            userBtn.addEventListener('click', () => {
                Utils.showNotification('User profile menu would open here', 'info');
            });
        }
        
        // Integration buttons
        document.querySelectorAll('.integration-item button').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const integration = e.target.closest('.integration-item').querySelector('h4').textContent;
                if (e.target.textContent.includes('Connect')) {
                    e.target.textContent = 'Connected';
                    e.target.classList.remove('btn-primary');
                    e.target.classList.add('btn-secondary');
                    Utils.showNotification(`Connected to ${integration}`, 'success');
                }
            });
        });
    },
    
    setActiveNavLink: function() {
        // Get current page filename
        const currentPage = window.location.pathname.split('/').pop() || 'settings.html';
        
        // Set active class on nav links
        document.querySelectorAll('.nav-links a').forEach(link => {
            const href = link.getAttribute('href');
            if (href === currentPage) {
                link.classList.add('active');
            } else {
                link.classList.remove('active');
            }
        });
    },
    
    switchTab: function(tabName) {
        // Update tab buttons
        document.querySelectorAll('.settings-tab').forEach(tab => {
            if (tab.getAttribute('data-tab') === tabName) {
                tab.classList.add('active');
            } else {
                tab.classList.remove('active');
            }
        });
        
        // Update tab content
        document.querySelectorAll('.settings-pane').forEach(pane => {
            if (pane.id === `${tabName}Tab`) {
                pane.classList.add('active');
            } else {
                pane.classList.remove('active');
            }
        });
    },
    
    loadSettings: function() {
        try {
            const savedSettings = localStorage.getItem('kanbanSettings');
            if (savedSettings) {
                const settings = JSON.parse(savedSettings);
                
                // Load profile settings
                const firstName = document.getElementById('firstName');
                const lastName = document.getElementById('lastName');
                const email = document.getElementById('email');
                const role = document.getElementById('role');
                const bio = document.getElementById('bio');
                
                if (firstName && settings.firstName) firstName.value = settings.firstName;
                if (lastName && settings.lastName) lastName.value = settings.lastName;
                if (email && settings.email) email.value = settings.email;
                if (role && settings.role) role.value = settings.role;
                if (bio && settings.bio) bio.value = settings.bio;
                
                // Load workspace settings
                const workspaceName = document.getElementById('workspaceName');
                const timezone = document.getElementById('timezone');
                const dateFormat = document.getElementById('dateFormat');
                const weekStart = document.getElementById('weekStart');
                const showWeekends = document.getElementById('showWeekends');
                
                if (workspaceName && settings.workspaceName) workspaceName.value = settings.workspaceName;
                if (timezone && settings.timezone) timezone.value = settings.timezone;
                if (dateFormat && settings.dateFormat) dateFormat.value = settings.dateFormat;
                if (weekStart && settings.weekStart) weekStart.value = settings.weekStart;
                if (showWeekends && settings.showWeekends !== undefined) {
                    showWeekends.checked = settings.showWeekends;
                }
                
                // Load notification settings
                const emailTaskAssign = document.getElementById('emailTaskAssign');
                const emailTaskUpdate = document.getElementById('emailTaskUpdate');
                const emailDeadline = document.getElementById('emailDeadline');
                const emailWeeklyReport = document.getElementById('emailWeeklyReport');
                const inappMention = document.getElementById('inappMention');
                const inappComment = document.getElementById('inappComment');
                
                if (emailTaskAssign && settings.emailTaskAssign !== undefined) emailTaskAssign.checked = settings.emailTaskAssign;
                if (emailTaskUpdate && settings.emailTaskUpdate !== undefined) emailTaskUpdate.checked = settings.emailTaskUpdate;
                if (emailDeadline && settings.emailDeadline !== undefined) emailDeadline.checked = settings.emailDeadline;
                if (emailWeeklyReport && settings.emailWeeklyReport !== undefined) emailWeeklyReport.checked = settings.emailWeeklyReport;
                if (inappMention && settings.inappMention !== undefined) inappMention.checked = settings.inappMention;
                if (inappComment && settings.inappComment !== undefined) inappComment.checked = settings.inappComment;
                
                // Load security settings
                const twoFactorAuth = document.getElementById('twoFactorAuth');
                if (twoFactorAuth && settings.twoFactorAuth !== undefined) {
                    twoFactorAuth.checked = settings.twoFactorAuth;
                }
            }
        } catch (error) {
            console.error('Error loading settings:', error);
        }
    },
    
    saveSettings: function() {
        try {
            const settings = {
                // Profile settings
                firstName: document.getElementById('firstName')?.value || '',
                lastName: document.getElementById('lastName')?.value || '',
                email: document.getElementById('email')?.value || '',
                role: document.getElementById('role')?.value || '',
                bio: document.getElementById('bio')?.value || '',
                
                // Workspace settings
                workspaceName: document.getElementById('workspaceName')?.value || '',
                timezone: document.getElementById('timezone')?.value || '',
                dateFormat: document.getElementById('dateFormat')?.value || '',
                weekStart: document.getElementById('weekStart')?.value || '',
                showWeekends: document.getElementById('showWeekends')?.checked || false,
                
                // Notification settings
                emailTaskAssign: document.getElementById('emailTaskAssign')?.checked || false,
                emailTaskUpdate: document.getElementById('emailTaskUpdate')?.checked || false,
                emailDeadline: document.getElementById('emailDeadline')?.checked || false,
                emailWeeklyReport: document.getElementById('emailWeeklyReport')?.checked || false,
                inappMention: document.getElementById('inappMention')?.checked || false,
                inappComment: document.getElementById('inappComment')?.checked || false,
                
                // Security settings
                twoFactorAuth: document.getElementById('twoFactorAuth')?.checked || false
            };
            
            localStorage.setItem('kanbanSettings', JSON.stringify(settings));
            Utils.showNotification('Settings saved successfully!', 'success');
        } catch (error) {
            console.error('Error saving settings:', error);
            Utils.showNotification('Error saving settings', 'error');
        }
    }
};

// ============================================
// GLOBAL INITIALIZATION
// ============================================

// Initialize the appropriate app based on current page
document.addEventListener('DOMContentLoaded', function() {
    const currentPage = window.location.pathname.split('/').pop() || 'index.html';
    
    switch (currentPage) {
        case 'index.html':
            if (typeof KanbanApp !== 'undefined') {
                KanbanApp.init();
            }
            break;
        case 'calendar.html':
            if (typeof CalendarApp !== 'undefined') {
                CalendarApp.init();
            }
            break;
        case 'analytics.html':
            if (typeof AnalyticsApp !== 'undefined') {
                AnalyticsApp.init();
            }
            break;
        case 'settings.html':
            if (typeof SettingsApp !== 'undefined') {
                SettingsApp.init();
            }
            break;
    }
    
    // Initialize notification and user buttons on all pages
    const notificationBtn = document.getElementById('notificationBtn');
    const userBtn = document.getElementById('userBtn');
    
    if (notificationBtn && !notificationBtn.hasEventListener) {
        notificationBtn.addEventListener('click', () => {
            Utils.showNotification('You have 3 unread notifications', 'info');
        });
        notificationBtn.hasEventListener = true;
    }
    
    if (userBtn && !userBtn.hasEventListener) {
        userBtn.addEventListener('click', () => {
            Utils.showNotification('User profile menu would open here', 'info');
        });
        userBtn.hasEventListener = true;
    }
});

// Make utilities globally available for debugging
window.Utils = Utils;
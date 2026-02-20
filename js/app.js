// ==========================================
// Habit Tracker Application - Main JavaScript
// ==========================================

// Global State
let habits = [];
let currentEditId = null;
let currentDetailHabitId = null;
let currentView = 'list'; // 'list' or 'grid'
let currentMonth = new Date();
let performanceChartInstance = null;
let categoryChartInstance = null;
let habitProgressChartInstance = null;

// ==========================================
// Initialization
// ==========================================

document.addEventListener('DOMContentLoaded', () => {
    loadHabitsFromStorage();
    initializeEventListeners();
    updateDashboard();
    checkAndRequestNotificationPermission();
    scheduleNotificationChecks();
    updateEndDatePreview();
});

// ==========================================
// Local Storage Management
// ==========================================

function saveHabitsToStorage() {
    localStorage.setItem('habits', JSON.stringify(habits));
}

function loadHabitsFromStorage() {
    const stored = localStorage.getItem('habits');
    if (stored) {
        habits = JSON.parse(stored);
        // Ensure all habits have necessary properties
        habits = habits.map(habit => ({
            ...habit,
            completions: habit.completions || {},
            notes: habit.notes || {},
            reminders: habit.reminders || []
        }));
    }
}

// ==========================================
// Event Listeners
// ==========================================

function initializeEventListeners() {
    // Modal controls
    document.getElementById('addHabitBtn').addEventListener('click', openAddHabitModal);
    document.getElementById('closeModal').addEventListener('click', closeHabitModal);
    document.getElementById('cancelBtn').addEventListener('click', closeHabitModal);
    document.getElementById('habitForm').addEventListener('submit', handleHabitSubmit);
    
    // Stats modal
    document.getElementById('statsBtn').addEventListener('click', openStatsModal);
    document.getElementById('closeStatsModal').addEventListener('click', closeStatsModal);
    
    // Details modal
    document.getElementById('closeDetailsModal').addEventListener('click', closeDetailsModal);
    document.getElementById('editHabitBtn').addEventListener('click', handleEditFromDetails);
    document.getElementById('deleteHabitBtn').addEventListener('click', handleDeleteFromDetails);
    document.getElementById('saveNoteBtn').addEventListener('click', handleSaveNote);
    
    // Reminders
    document.getElementById('addReminderBtn').addEventListener('click', addReminderInput);
    
    // Filter and sort
    document.getElementById('filterCategory').addEventListener('change', filterAndSortHabits);
    document.getElementById('sortBy').addEventListener('change', filterAndSortHabits);
    document.getElementById('viewToggle').addEventListener('click', toggleView);
    
    // Duration preview
    document.getElementById('durationValue').addEventListener('input', updateEndDatePreview);
    document.getElementById('durationUnit').addEventListener('change', updateEndDatePreview);
    
    // Calendar navigation
    document.getElementById('prevMonth').addEventListener('click', () => navigateMonth(-1));
    document.getElementById('nextMonth').addEventListener('click', () => navigateMonth(1));
    
    // Click outside modal to close
    window.addEventListener('click', (e) => {
        if (e.target.classList.contains('modal')) {
            closeAllModals();
        }
    });
}

// ==========================================
// Habit Management
// ==========================================

function openAddHabitModal() {
    currentEditId = null;
    document.getElementById('modalTitle').innerHTML = '<i class="fas fa-plus-circle mr-2 text-indigo-600"></i>Add New Habit';
    document.getElementById('habitForm').reset();
    document.getElementById('remindersList').innerHTML = '';
    updateEndDatePreview();
    document.getElementById('habitModal').classList.remove('hidden');
}

function openEditHabitModal(habitId) {
    currentEditId = habitId;
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;
    
    document.getElementById('modalTitle').innerHTML = '<i class="fas fa-edit mr-2 text-indigo-600"></i>Edit Habit';
    document.getElementById('habitName').value = habit.name;
    document.getElementById('habitCategory').value = habit.category;
    document.getElementById('habitDescription').value = habit.description || '';
    document.getElementById('durationValue').value = habit.duration.value;
    document.getElementById('durationUnit').value = habit.duration.unit;
    
    // Load reminders
    document.getElementById('remindersList').innerHTML = '';
    habit.reminders.forEach(reminder => {
        addReminderInput(reminder);
    });
    
    updateEndDatePreview();
    document.getElementById('habitModal').classList.remove('hidden');
}

function closeHabitModal() {
    document.getElementById('habitModal').classList.add('hidden');
    currentEditId = null;
}

function handleHabitSubmit(e) {
    e.preventDefault();
    
    const habitData = {
        id: currentEditId || generateId(),
        name: document.getElementById('habitName').value.trim(),
        category: document.getElementById('habitCategory').value,
        description: document.getElementById('habitDescription').value.trim(),
        duration: {
            value: parseInt(document.getElementById('durationValue').value),
            unit: document.getElementById('durationUnit').value
        },
        reminders: getReminderValues(),
        createdAt: currentEditId ? habits.find(h => h.id === currentEditId).createdAt : Date.now(),
        completions: currentEditId ? habits.find(h => h.id === currentEditId).completions : {},
        notes: currentEditId ? habits.find(h => h.id === currentEditId).notes : {}
    };
    
    if (currentEditId) {
        // Update existing habit
        const index = habits.findIndex(h => h.id === currentEditId);
        habits[index] = habitData;
        showToast('Habit updated successfully!', 'success');
    } else {
        // Add new habit
        habits.push(habitData);
        showToast('Habit created successfully!', 'success');
    }
    
    saveHabitsToStorage();
    updateDashboard();
    closeHabitModal();
}

function deleteHabit(habitId) {
    if (!confirm('Are you sure you want to delete this habit? This action cannot be undone.')) {
        return;
    }
    
    habits = habits.filter(h => h.id !== habitId);
    saveHabitsToStorage();
    updateDashboard();
    showToast('Habit deleted successfully', 'success');
}

// ==========================================
// Habit Completion Management
// ==========================================

function toggleHabitCompletion(habitId, date = getTodayKey()) {
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;
    
    if (!habit.completions) {
        habit.completions = {};
    }
    
    habit.completions[date] = !habit.completions[date];
    saveHabitsToStorage();
    updateDashboard();
    
    const status = habit.completions[date] ? 'completed' : 'uncompleted';
    showToast(`Habit ${status}!`, 'success');
}

function isHabitCompletedToday(habit) {
    const today = getTodayKey();
    return habit.completions && habit.completions[today];
}

function getHabitStreak(habit) {
    if (!habit.completions) return 0;
    
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);
    
    while (true) {
        const dateKey = formatDateKey(currentDate);
        if (habit.completions[dateKey]) {
            streak++;
            currentDate.setDate(currentDate.getDate() - 1);
        } else {
            break;
        }
    }
    
    return streak;
}

function getBestStreak(habit) {
    if (!habit.completions) return 0;
    
    const dates = Object.keys(habit.completions)
        .filter(key => habit.completions[key])
        .map(key => new Date(key))
        .sort((a, b) => a - b);
    
    if (dates.length === 0) return 0;
    
    let maxStreak = 1;
    let currentStreak = 1;
    
    for (let i = 1; i < dates.length; i++) {
        const dayDiff = (dates[i] - dates[i - 1]) / (1000 * 60 * 60 * 24);
        if (dayDiff === 1) {
            currentStreak++;
            maxStreak = Math.max(maxStreak, currentStreak);
        } else {
            currentStreak = 1;
        }
    }
    
    return maxStreak;
}

function getHabitProgress(habit) {
    if (!habit.completions) return 0;
    
    const totalDays = getDurationInDays(habit.duration);
    const completedDays = Object.values(habit.completions).filter(Boolean).length;
    
    return Math.round((completedDays / totalDays) * 100);
}

function getDaysRemaining(habit) {
    const startDate = new Date(habit.createdAt);
    const endDate = new Date(startDate);
    const daysToAdd = getDurationInDays(habit.duration);
    endDate.setDate(endDate.getDate() + daysToAdd);
    
    const today = new Date();
    const diffTime = endDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return Math.max(0, diffDays);
}

// ==========================================
// Dashboard and UI Updates
// ==========================================

function updateDashboard() {
    updateQuickStats();
    renderHabits();
}

function updateQuickStats() {
    // Total habits
    document.getElementById('totalHabits').textContent = habits.length;
    
    // Today's progress
    const completedToday = habits.filter(isHabitCompletedToday).length;
    const progressPercent = habits.length > 0 ? Math.round((completedToday / habits.length) * 100) : 0;
    document.getElementById('todayProgress').textContent = progressPercent + '%';
    
    // Active streaks
    const activeStreaks = habits.filter(h => getHabitStreak(h) > 0).length;
    document.getElementById('activeStreaks').textContent = activeStreaks;
    
    // Best streak
    const bestStreak = habits.length > 0 ? Math.max(...habits.map(h => getBestStreak(h))) : 0;
    document.getElementById('bestStreak').textContent = bestStreak;
}

function renderHabits() {
    const container = document.getElementById('habitsContainer');
    const emptyState = document.getElementById('emptyState');
    
    if (habits.length === 0) {
        emptyState.classList.remove('hidden');
        container.innerHTML = '';
        container.appendChild(emptyState);
        return;
    }
    
    emptyState.classList.add('hidden');
    
    // Apply filters and sorting
    let filteredHabits = [...habits];
    const categoryFilter = document.getElementById('filterCategory').value;
    const sortBy = document.getElementById('sortBy').value;
    
    if (categoryFilter !== 'all') {
        filteredHabits = filteredHabits.filter(h => h.category === categoryFilter);
    }
    
    // Sort habits
    filteredHabits.sort((a, b) => {
        switch (sortBy) {
            case 'name':
                return a.name.localeCompare(b.name);
            case 'streak':
                return getHabitStreak(b) - getHabitStreak(a);
            case 'progress':
                return getHabitProgress(b) - getHabitProgress(a);
            case 'recent':
            default:
                return b.createdAt - a.createdAt;
        }
    });
    
    // Apply view class
    if (currentView === 'grid') {
        container.className = 'habits-grid mb-8';
    } else {
        container.className = 'habits-list mb-8';
    }
    
    container.innerHTML = filteredHabits.map(habit => createHabitCard(habit)).join('');
    
    // Add event listeners
    filteredHabits.forEach(habit => {
        const card = document.querySelector(`[data-habit-id="${habit.id}"]`);
        if (card) {
            card.querySelector('.completion-btn').addEventListener('click', (e) => {
                e.stopPropagation();
                toggleHabitCompletion(habit.id);
            });
            
            card.querySelector('.habit-card-content').addEventListener('click', () => {
                openHabitDetails(habit.id);
            });
            
            const editBtn = card.querySelector('.edit-habit-btn');
            if (editBtn) {
                editBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    openEditHabitModal(habit.id);
                });
            }
            
            const deleteBtn = card.querySelector('.delete-habit-btn');
            if (deleteBtn) {
                deleteBtn.addEventListener('click', (e) => {
                    e.stopPropagation();
                    deleteHabit(habit.id);
                });
            }
        }
    });
}

function createHabitCard(habit) {
    const isCompleted = isHabitCompletedToday(habit);
    const streak = getHabitStreak(habit);
    const progress = getHabitProgress(habit);
    const daysRemaining = getDaysRemaining(habit);
    const categoryIcon = getCategoryIcon(habit.category);
    
    return `
        <div class="habit-card habit-card-enter" data-habit-id="${habit.id}">
            <div class="habit-card-content cursor-pointer">
                <div class="habit-header">
                    <div class="flex items-start justify-between mb-4">
                        <div class="flex-1">
                            <div class="flex items-center gap-2 mb-2">
                                <span class="category-badge category-${habit.category}">
                                    ${categoryIcon} ${habit.category}
                                </span>
                                ${streak > 0 ? `
                                    <span class="streak-badge active">
                                        <i class="fas fa-fire mr-1"></i>${streak} day${streak !== 1 ? 's' : ''}
                                    </span>
                                ` : ''}
                            </div>
                            <h3 class="text-xl font-bold text-gray-800 mb-1">${habit.name}</h3>
                            ${habit.description ? `<p class="text-gray-600 text-sm">${habit.description}</p>` : ''}
                        </div>
                        <div class="completion-btn ${isCompleted ? 'completed' : 'incomplete'}">
                            ${isCompleted ? '<i class="fas fa-check text-white text-2xl checkmark-animation"></i>' : '<i class="fas fa-circle text-gray-300"></i>'}
                        </div>
                    </div>
                </div>
                
                <div class="habit-body">
                    <div class="mb-4">
                        <div class="flex items-center justify-between text-sm mb-2">
                            <span class="text-gray-600 font-medium">Progress</span>
                            <span class="text-indigo-600 font-bold">${progress}%</span>
                        </div>
                        <div class="progress-bar">
                            <div class="progress-fill" style="width: ${progress}%"></div>
                        </div>
                    </div>
                    
                    <div class="grid grid-cols-2 gap-4 text-sm">
                        <div class="flex items-center text-gray-600">
                            <i class="fas fa-calendar-alt mr-2 text-indigo-500"></i>
                            ${daysRemaining} days left
                        </div>
                        <div class="flex items-center text-gray-600">
                            <i class="fas fa-trophy mr-2 text-purple-500"></i>
                            Best: ${getBestStreak(habit)} days
                        </div>
                        ${habit.reminders.length > 0 ? `
                            <div class="flex items-center text-gray-600">
                                <i class="fas fa-bell mr-2 text-orange-500"></i>
                                ${habit.reminders.length} reminder${habit.reminders.length !== 1 ? 's' : ''}
                            </div>
                        ` : ''}
                    </div>
                </div>
                
                <div class="habit-footer">
                    <button class="edit-habit-btn text-gray-600 hover:text-indigo-600 transition">
                        <i class="fas fa-edit mr-1"></i>Edit
                    </button>
                    <button class="delete-habit-btn text-gray-600 hover:text-red-600 transition">
                        <i class="fas fa-trash mr-1"></i>Delete
                    </button>
                </div>
            </div>
        </div>
    `;
}

function toggleView() {
    const btn = document.getElementById('viewToggle');
    if (currentView === 'list') {
        currentView = 'grid';
        btn.innerHTML = '<i class="fas fa-list mr-2"></i>List View';
    } else {
        currentView = 'list';
        btn.innerHTML = '<i class="fas fa-th-large mr-2"></i>Grid View';
    }
    renderHabits();
}

function filterAndSortHabits() {
    renderHabits();
}

// ==========================================
// Habit Details Modal
// ==========================================

function openHabitDetails(habitId) {
    currentDetailHabitId = habitId;
    const habit = habits.find(h => h.id === habitId);
    if (!habit) return;
    
    // Update modal content
    document.getElementById('detailHabitName').innerHTML = `
        <i class="fas fa-${getCategoryIconClass(habit.category)} mr-2 text-indigo-600"></i>
        ${habit.name}
    `;
    document.getElementById('detailDescription').textContent = habit.description || 'No description provided.';
    document.getElementById('detailCategory').textContent = habit.category;
    document.getElementById('detailDuration').textContent = `${habit.duration.value} ${habit.duration.unit}`;
    document.getElementById('detailStreak').textContent = `${getHabitStreak(habit)} days`;
    document.getElementById('detailBestStreak').textContent = `${getBestStreak(habit)} days`;
    
    // Load today's note
    const today = getTodayKey();
    document.getElementById('habitNote').value = (habit.notes && habit.notes[today]) || '';
    
    // Render progress chart
    renderHabitProgressChart(habit);
    
    document.getElementById('habitDetailsModal').classList.remove('hidden');
}

function closeDetailsModal() {
    document.getElementById('habitDetailsModal').classList.add('hidden');
    currentDetailHabitId = null;
    
    // Destroy chart
    if (habitProgressChartInstance) {
        habitProgressChartInstance.destroy();
        habitProgressChartInstance = null;
    }
}

function handleEditFromDetails() {
    closeDetailsModal();
    openEditHabitModal(currentDetailHabitId);
}

function handleDeleteFromDetails() {
    const habitId = currentDetailHabitId;
    closeDetailsModal();
    deleteHabit(habitId);
}

function handleSaveNote() {
    const habit = habits.find(h => h.id === currentDetailHabitId);
    if (!habit) return;
    
    const today = getTodayKey();
    const note = document.getElementById('habitNote').value.trim();
    
    if (!habit.notes) {
        habit.notes = {};
    }
    
    habit.notes[today] = note;
    saveHabitsToStorage();
    showToast('Note saved successfully!', 'success');
}

function renderHabitProgressChart(habit) {
    const ctx = document.getElementById('habitProgressChart').getContext('2d');
    
    // Destroy existing chart
    if (habitProgressChartInstance) {
        habitProgressChartInstance.destroy();
    }
    
    // Get last 30 days
    const labels = [];
    const data = [];
    
    for (let i = 29; i >= 0; i--) {
        const date = new Date();
        date.setDate(date.getDate() - i);
        const dateKey = formatDateKey(date);
        labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
        data.push(habit.completions && habit.completions[dateKey] ? 1 : 0);
    }
    
    habitProgressChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Completion',
                data: data,
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                tension: 0.4,
                fill: true,
                pointBackgroundColor: '#6366f1',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                pointRadius: 4
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 1,
                    ticks: {
                        stepSize: 1,
                        callback: function(value) {
                            return value === 1 ? 'Done' : 'Not Done';
                        }
                    }
                }
            }
        }
    });
}

// ==========================================
// Statistics Modal
// ==========================================

function openStatsModal() {
    calculateAndDisplayStats();
    document.getElementById('statsModal').classList.remove('hidden');
}

function closeStatsModal() {
    document.getElementById('statsModal').classList.add('hidden');
    
    // Destroy charts
    if (performanceChartInstance) {
        performanceChartInstance.destroy();
        performanceChartInstance = null;
    }
    if (categoryChartInstance) {
        categoryChartInstance.destroy();
        categoryChartInstance = null;
    }
}

function calculateAndDisplayStats() {
    // Calculate overall statistics
    let totalDays = 0;
    let totalCompletions = 0;
    let longestStreak = 0;
    
    habits.forEach(habit => {
        totalDays += getDurationInDays(habit.duration);
        if (habit.completions) {
            totalCompletions += Object.values(habit.completions).filter(Boolean).length;
        }
        const bestStreak = getBestStreak(habit);
        longestStreak = Math.max(longestStreak, bestStreak);
    });
    
    const successRate = totalDays > 0 ? Math.round((totalCompletions / totalDays) * 100) : 0;
    
    document.getElementById('statTotalDays').textContent = totalDays;
    document.getElementById('statCompletions').textContent = totalCompletions;
    document.getElementById('statSuccessRate').textContent = successRate + '%';
    document.getElementById('statLongestStreak').textContent = longestStreak;
    
    // Render charts
    renderPerformanceChart();
    renderCategoryChart();
}

function renderPerformanceChart() {
    const ctx = document.getElementById('performanceChart').getContext('2d');
    
    if (performanceChartInstance) {
        performanceChartInstance.destroy();
    }
    
    const labels = habits.map(h => h.name);
    const completionData = habits.map(h => {
        const total = getDurationInDays(h.duration);
        const completed = h.completions ? Object.values(h.completions).filter(Boolean).length : 0;
        return Math.round((completed / total) * 100);
    });
    
    performanceChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Completion Rate (%)',
                data: completionData,
                backgroundColor: 'rgba(99, 102, 241, 0.8)',
                borderColor: '#6366f1',
                borderWidth: 2,
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    max: 100,
                    ticks: {
                        callback: function(value) {
                            return value + '%';
                        }
                    }
                }
            }
        }
    });
}

function renderCategoryChart() {
    const ctx = document.getElementById('categoryChart').getContext('2d');
    
    if (categoryChartInstance) {
        categoryChartInstance.destroy();
    }
    
    // Count habits by category
    const categories = {};
    habits.forEach(habit => {
        categories[habit.category] = (categories[habit.category] || 0) + 1;
    });
    
    const labels = Object.keys(categories);
    const data = Object.values(categories);
    const colors = labels.map(cat => getCategoryColor(cat));
    
    categoryChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels.map(l => l.charAt(0).toUpperCase() + l.slice(1)),
            datasets: [{
                data: data,
                backgroundColor: colors,
                borderWidth: 2,
                borderColor: '#fff'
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

// ==========================================
// Reminders Management
// ==========================================

function addReminderInput(reminder = null) {
    const remindersList = document.getElementById('remindersList');
    const reminderId = generateId();
    
    const reminderHtml = `
        <div class="reminder-item" data-reminder-id="${reminderId}">
            <input type="time" class="form-input flex-1" value="${reminder || ''}" required>
            <button type="button" class="btn-icon text-red-500 hover:text-red-700" onclick="removeReminder('${reminderId}')">
                <i class="fas fa-trash"></i>
            </button>
        </div>
    `;
    
    remindersList.insertAdjacentHTML('beforeend', reminderHtml);
}

function removeReminder(reminderId) {
    const reminder = document.querySelector(`[data-reminder-id="${reminderId}"]`);
    if (reminder) {
        reminder.remove();
    }
}

function getReminderValues() {
    const reminderInputs = document.querySelectorAll('#remindersList input[type="time"]');
    return Array.from(reminderInputs).map(input => input.value).filter(Boolean);
}

// ==========================================
// Notifications
// ==========================================

function checkAndRequestNotificationPermission() {
    if ('Notification' in window && Notification.permission === 'default') {
        // Show a friendly message before requesting permission
        setTimeout(() => {
            if (confirm('Enable notifications to get reminders for your habits?')) {
                Notification.requestPermission();
            }
        }, 2000);
    }
}

function scheduleNotificationChecks() {
    // Check every minute
    setInterval(checkReminders, 60000);
    // Check immediately
    checkReminders();
}

function checkReminders() {
    if ('Notification' in window && Notification.permission === 'granted') {
        const now = new Date();
        const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
        
        habits.forEach(habit => {
            if (habit.reminders && habit.reminders.includes(currentTime)) {
                // Check if already completed today
                if (!isHabitCompletedToday(habit)) {
                    showNotification(habit);
                }
            }
        });
    }
}

function showNotification(habit) {
    const notification = new Notification('Habit Reminder', {
        body: `Time to work on: ${habit.name}`,
        icon: '/favicon.ico',
        badge: '/favicon.ico',
        tag: habit.id,
        requireInteraction: false
    });
    
    notification.onclick = function() {
        window.focus();
        openHabitDetails(habit.id);
        notification.close();
    };
}

// ==========================================
// Utility Functions
// ==========================================

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function getTodayKey() {
    const today = new Date();
    return formatDateKey(today);
}

function formatDateKey(date) {
    return date.toISOString().split('T')[0];
}

function getDurationInDays(duration) {
    const { value, unit } = duration;
    switch (unit) {
        case 'days':
            return value;
        case 'weeks':
            return value * 7;
        case 'months':
            return value * 30; // Approximate
        default:
            return value;
    }
}

function updateEndDatePreview() {
    const durationValue = parseInt(document.getElementById('durationValue').value) || 0;
    const durationUnit = document.getElementById('durationUnit').value;
    
    const endDate = new Date();
    const daysToAdd = getDurationInDays({ value: durationValue, unit: durationUnit });
    endDate.setDate(endDate.getDate() + daysToAdd);
    
    document.getElementById('endDatePreview').textContent = endDate.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

function getCategoryIcon(category) {
    const icons = {
        health: '🏥',
        productivity: '⚡',
        learning: '📚',
        fitness: '💪',
        mindfulness: '🧘',
        social: '👥',
        other: '📌'
    };
    return icons[category] || '📌';
}

function getCategoryIconClass(category) {
    const icons = {
        health: 'heartbeat',
        productivity: 'bolt',
        learning: 'book',
        fitness: 'dumbbell',
        mindfulness: 'spa',
        social: 'users',
        other: 'bookmark'
    };
    return icons[category] || 'bookmark';
}

function getCategoryColor(category) {
    const colors = {
        health: '#10b981',
        productivity: '#3b82f6',
        learning: '#eab308',
        fitness: '#ef4444',
        mindfulness: '#a855f7',
        social: '#ec4899',
        other: '#6b7280'
    };
    return colors[category] || '#6b7280';
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    const toastIcon = document.getElementById('toastIcon');
    const toastMessage = document.getElementById('toastMessage');
    
    // Set icon based on type
    const icons = {
        success: 'fa-check-circle',
        error: 'fa-exclamation-circle',
        info: 'fa-info-circle',
        warning: 'fa-exclamation-triangle'
    };
    
    toastIcon.className = `fas ${icons[type]} mr-3 text-xl`;
    toastMessage.textContent = message;
    toast.className = `toast ${type}`;
    
    // Show toast
    toast.classList.remove('hidden');
    
    // Hide after 3 seconds
    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

function closeAllModals() {
    closeHabitModal();
    closeStatsModal();
    closeDetailsModal();
}

// ==========================================
// Calendar View
// ==========================================

function navigateMonth(direction) {
    currentMonth.setMonth(currentMonth.getMonth() + direction);
    renderCalendar();
}

function renderCalendar() {
    // This is a placeholder for calendar view
    // Can be expanded based on requirements
    document.getElementById('currentMonth').textContent = currentMonth.toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric'
    });
}
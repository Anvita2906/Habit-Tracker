# 🎯 Daily Habit Tracker

A comprehensive, feature-rich web application for tracking daily habits, building streaks, and achieving your goals. Built with vanilla JavaScript, Tailwind CSS, and modern web technologies.

![Habit Tracker](https://img.shields.io/badge/Version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/License-MIT-green.svg)

## ✨ Features

### Core Features
- **📝 Habit Management**
  - Create, edit, and delete habits with ease
  - Add custom descriptions for each habit
  - Organize habits by categories (Health, Productivity, Learning, Fitness, Mindfulness, Social, Other)

- **⏰ Custom Duration Tracking**
  - Set tracking periods in days, weeks, or months
  - Visual countdown of remaining days
  - Automatic end date calculation

- **🔔 Smart Reminder System**
  - Set multiple reminder times for each habit
  - Browser push notifications (with permission)
  - Automatic reminder checks every minute
  - Only notify for incomplete habits

- **📊 Visual Dashboard**
  - Quick stats overview (Total habits, Today's progress, Active streaks, Best streak)
  - Real-time progress bars for each habit
  - Streak tracking with fire icons
  - Color-coded category badges

- **✅ Daily Completion Tracking**
  - One-click habit completion toggle
  - Visual checkmark animations
  - Track completion history
  - Add daily notes for each habit

- **📈 Statistics & Insights**
  - Overall statistics (Total days tracked, Completions, Success rate)
  - Habit performance chart (Bar chart)
  - Category distribution (Doughnut chart)
  - Individual habit progress over time (Line chart - last 30 days)

- **🎨 Modern UI/UX**
  - Beautiful gradient design
  - Smooth animations and transitions
  - Responsive design (mobile, tablet, desktop)
  - Dark shadows and glass-morphism effects
  - Toast notifications for user feedback

### Advanced Features
- **🔥 Streak Tracking**
  - Current streak counter
  - Best streak achievement
  - Active streak indicators

- **🗂️ Filter & Sort**
  - Filter by category
  - Sort by: Recent, Name, Streak, Progress
  - Toggle between List and Grid views

- **📝 Notes System**
  - Add notes for each day's progress
  - Track your thoughts and reflections
  - Persistent storage with local storage

- **💾 Data Persistence**
  - All data stored in browser's localStorage
  - No server required
  - Instant load times
  - Privacy-focused (data never leaves your device)

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, Edge)
- No installation or backend required!

### Quick Start
1. Open `index.html` in your web browser
2. Click "Add Habit" to create your first habit
3. Fill in the habit details:
   - Name (e.g., "Morning Exercise")
   - Category (e.g., "Fitness")
   - Description (optional)
   - Duration (e.g., 30 days)
   - Reminders (optional, set times for notifications)
4. Click "Save Habit"
5. Mark habits as complete each day by clicking the circle button

### Enabling Notifications
1. When prompted, click "Allow" to enable browser notifications
2. Set reminder times for your habits
3. You'll receive notifications at the specified times (only for incomplete habits)

## 📖 User Guide

### Creating a Habit
1. Click the **"Add Habit"** button in the header
2. Enter habit details:
   - **Habit Name**: What you want to track (e.g., "Read 30 minutes")
   - **Category**: Choose from 7 categories
   - **Description**: Optional details about the habit
   - **Tracking Duration**: How long you want to track this habit
   - **Reminders**: Add multiple reminder times
3. Click **"Save Habit"**

### Completing Habits
- Click the **circle button** on the right side of each habit card
- When completed, it turns green with a checkmark
- Click again to mark as incomplete
- Completion status is saved automatically

### Viewing Habit Details
- Click anywhere on a habit card (except the completion button)
- View detailed information:
  - Current and best streaks
  - Progress chart (last 30 days)
  - Add daily notes
  - Edit or delete the habit

### Tracking Progress
- **Quick Stats**: View 4 key metrics at the top of the page
- **Progress Bars**: Each habit shows completion percentage
- **Streaks**: Fire icon shows consecutive days completed
- **Statistics**: Click "Statistics" to see detailed insights

### Managing Habits
- **Edit**: Click "Edit" on a habit card or in the details modal
- **Delete**: Click "Delete" to remove a habit (confirmation required)
- **Filter**: Use the category dropdown to filter habits
- **Sort**: Sort habits by Recent, Name, Streak, or Progress
- **View Toggle**: Switch between List and Grid views

## 🎯 Features in Detail

### Duration Options
- **Days**: Track habits from 1 to 365+ days
- **Weeks**: Perfect for 4-week challenges or longer
- **Months**: Ideal for 3-month, 6-month, or year-long goals

### Category System
Each category has a unique color and icon:
- 🏥 **Health**: General health habits
- ⚡ **Productivity**: Work and efficiency habits
- 📚 **Learning**: Study and skill development
- 💪 **Fitness**: Exercise and physical activity
- 🧘 **Mindfulness**: Meditation and mental health
- 👥 **Social**: Social connections and relationships
- 📌 **Other**: Everything else

### Streak Calculation
- **Current Streak**: Consecutive days from today backwards
- **Best Streak**: Longest streak ever achieved
- Streaks reset if you miss a day
- Visual fire icon indicates active streaks

### Statistics Dashboard
Access via the "Statistics" button to see:
- Total days tracked across all habits
- Total completions
- Overall success rate
- Longest streak achieved
- Habit performance comparison (bar chart)
- Category distribution (doughnut chart)

## 🗂️ Project Structure

```
habit-tracker/
│
├── index.html          # Main HTML file
├── css/
│   └── style.css       # Custom styles and animations
├── js/
│   └── app.js          # Main application logic
└── README.md           # This file
```

## 🛠️ Technical Details

### Technologies Used
- **HTML5**: Semantic markup
- **Tailwind CSS**: Utility-first CSS framework (via CDN)
- **Vanilla JavaScript**: No frameworks, pure ES6+
- **Chart.js**: Beautiful charts and graphs (via CDN)
- **Font Awesome**: Icon library (via CDN)
- **Google Fonts**: Inter font family

### Browser APIs Used
- **localStorage**: Data persistence
- **Notification API**: Browser notifications
- **Date API**: Date calculations and formatting

### Key Functions

#### Habit Management
- `openAddHabitModal()`: Open form to create new habit
- `openEditHabitModal(habitId)`: Edit existing habit
- `handleHabitSubmit(e)`: Save habit (create or update)
- `deleteHabit(habitId)`: Remove habit from storage

#### Completion Tracking
- `toggleHabitCompletion(habitId, date)`: Mark habit complete/incomplete
- `isHabitCompletedToday(habit)`: Check today's status
- `getHabitStreak(habit)`: Calculate current streak
- `getBestStreak(habit)`: Find longest streak
- `getHabitProgress(habit)`: Calculate completion percentage

#### Data Management
- `saveHabitsToStorage()`: Save to localStorage
- `loadHabitsFromStorage()`: Load from localStorage
- `updateDashboard()`: Refresh UI with latest data

#### Notifications
- `checkAndRequestNotificationPermission()`: Request permission
- `scheduleNotificationChecks()`: Set up periodic checks
- `checkReminders()`: Check if any reminders are due
- `showNotification(habit)`: Display browser notification

## 📱 Responsive Design

The application is fully responsive and works on:
- **Desktop**: Full feature set with grid/list views
- **Tablet**: Optimized layouts
- **Mobile**: Touch-friendly interface, stacked layouts

## 🔒 Privacy & Data

- **100% Client-Side**: All data stored in your browser
- **No Server**: No data sent to external servers
- **No Tracking**: No analytics or tracking scripts
- **Your Data, Your Device**: Complete control over your information

## 🎨 Customization

### Changing Colors
Edit the gradient colors in `css/style.css`:
```css
.btn-primary {
    @apply bg-gradient-to-r from-indigo-600 to-purple-600 ...;
}
```

### Adding Categories
Update the category options in `index.html` and add color classes in `css/style.css`.

### Modifying Charts
Chart configurations are in `js/app.js` in the functions:
- `renderPerformanceChart()`
- `renderCategoryChart()`
- `renderHabitProgressChart(habit)`

## 🐛 Troubleshooting

### Notifications Not Working
1. Check browser notification permissions
2. Ensure reminders are set for the habit
3. Make sure the habit is not already completed today
4. Try a different browser (notifications work best in Chrome/Firefox)

### Data Not Saving
1. Check if localStorage is enabled in your browser
2. Ensure you're not in incognito/private mode
3. Check browser console for errors (F12)

### Charts Not Displaying
1. Ensure Chart.js is loaded (check internet connection)
2. Check browser console for errors
3. Try refreshing the page

## 🚀 Future Enhancements

Potential features for future versions:
- [ ] Import/Export habits as JSON
- [ ] Weekly/Monthly report summaries
- [ ] Custom themes (dark mode)
- [ ] Habit templates library
- [ ] Social sharing of achievements
- [ ] Data backup to cloud (optional)
- [ ] Mobile app version
- [ ] Habit dependencies (complete X before Y)
- [ ] Reward system and gamification

## 📄 License

This project is open source and available under the MIT License.

## 🤝 Contributing

Contributions, issues, and feature requests are welcome!

## 💡 Tips for Success

1. **Start Small**: Begin with 2-3 habits, not 10+
2. **Be Consistent**: Check in daily, even if just to mark progress
3. **Use Reminders**: Set them at times when you can actually do the habit
4. **Add Notes**: Reflect on your progress daily
5. **Celebrate Streaks**: Acknowledge your achievements
6. **Don't Break the Chain**: Focus on maintaining streaks
7. **Review Statistics**: Use insights to improve
8. **Be Patient**: Habit formation takes time (typically 21-66 days)

## 🎉 Acknowledgments

- Built with ❤️ using modern web technologies
- Icons by [Font Awesome](https://fontawesome.com/)
- Charts by [Chart.js](https://www.chartjs.org/)
- Styling by [Tailwind CSS](https://tailwindcss.com/)

---

**Start building better habits today! 🚀**

For questions or support, please open an issue in the repository.
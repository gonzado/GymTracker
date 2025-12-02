// ═══════════════════════════════════════════════════════════
// CALENDAR SYSTEM
// ═══════════════════════════════════════════════════════════

class CalendarManager {
    constructor() {
        this.currentDate = new Date();
        this.workoutDates = this.loadWorkoutDates();
    }

    loadWorkoutDates() {
        const data = localStorage.getItem('gym_workout_dates');
        return data ? JSON.parse(data) : [];
    }

    saveWorkoutDates() {
        localStorage.setItem('gym_workout_dates', JSON.stringify(this.workoutDates));
    }

    addWorkoutDate(date, sessionName) {
        const dateStr = this.formatDate(date);
        const existing = this.workoutDates.find(w => w.date === dateStr);
        
        if (existing) {
            // Ya existe, actualizar
            existing.sessions.push(sessionName);
        } else {
            this.workoutDates.push({
                date: dateStr,
                sessions: [sessionName]
            });
        }
        
        this.saveWorkoutDates();
    }

    formatDate(date) {
        const d = new Date(date);
        return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    isWorkoutDay(date) {
        const dateStr = this.formatDate(date);
        return this.workoutDates.some(w => w.date === dateStr);
    }

    getWorkoutsForDate(date) {
        const dateStr = this.formatDate(date);
        const workout = this.workoutDates.find(w => w.date === dateStr);
        return workout ? workout.sessions : [];
    }

    getWorkoutsForMonth(year, month) {
        return this.workoutDates.filter(w => {
            const [y, m] = w.date.split('-');
            return parseInt(y) === year && parseInt(m) === month + 1;
        });
    }

    calculateStreak() {
        if (this.workoutDates.length === 0) return 0;

        // Ordenar fechas descendente
        const sortedDates = [...this.workoutDates]
            .map(w => new Date(w.date))
            .sort((a, b) => b - a);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const lastWorkout = sortedDates[0];
        lastWorkout.setHours(0, 0, 0, 0);

        // Diferencia en días
        const daysDiff = Math.floor((today - lastWorkout) / (1000 * 60 * 60 * 24));

        // Si el último entrenamiento fue hace más de 1 día, racha rota
        if (daysDiff > 1) return 0;

        let streak = 0;
        let currentDate = new Date(today);

        for (let i = 0; i < sortedDates.length; i++) {
            const workoutDate = new Date(sortedDates[i]);
            workoutDate.setHours(0, 0, 0, 0);

            const diff = Math.floor((currentDate - workoutDate) / (1000 * 60 * 60 * 24));

            if (diff === 0) {
                streak++;
                currentDate.setDate(currentDate.getDate() - 1);
            } else if (diff === 1) {
                streak++;
                currentDate = new Date(workoutDate);
                currentDate.setDate(currentDate.getDate() - 1);
            } else {
                break;
            }
        }

        return streak;
    }

    renderCalendar(year, month) {
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();
        const startDayOfWeek = firstDay.getDay();

        const calendar = [];
        
        // Headers
        const headers = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
        calendar.push(...headers.map(day => ({ type: 'header', text: day })));

        // Días del mes anterior (relleno)
        for (let i = 0; i < startDayOfWeek; i++) {
            const prevDate = new Date(year, month, -(startDayOfWeek - i - 1));
            calendar.push({
                type: 'day',
                date: prevDate,
                text: prevDate.getDate(),
                otherMonth: true
            });
        }

        // Días del mes actual
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            calendar.push({
                type: 'day',
                date: date,
                text: day,
                otherMonth: false,
                isToday: this.isToday(date),
                hasWorkout: this.isWorkoutDay(date)
            });
        }

        // Días del mes siguiente (relleno)
        const remainingDays = 42 - calendar.length; // 6 semanas completas
        for (let i = 1; i <= remainingDays; i++) {
            const nextDate = new Date(year, month + 1, i);
            calendar.push({
                type: 'day',
                date: nextDate,
                text: i,
                otherMonth: true
            });
        }

        return calendar;
    }

    isToday(date) {
        const today = new Date();
        return date.getDate() === today.getDate() &&
               date.getMonth() === today.getMonth() &&
               date.getFullYear() === today.getFullYear();
    }

    getMonthName(month) {
        const months = [
            'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
            'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
        ];
        return months[month];
    }

    nextMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() + 1);
    }

    prevMonth() {
        this.currentDate.setMonth(this.currentDate.getMonth() - 1);
    }

    getCurrentMonth() {
        return this.currentDate.getMonth();
    }

    getCurrentYear() {
        return this.currentDate.getFullYear();
    }
}

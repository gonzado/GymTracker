// ═══════════════════════════════════════════════════════════
// ACHIEVEMENTS SYSTEM
// ═══════════════════════════════════════════════════════════

const ACHIEVEMENTS = [
    {
        id: 'first_workout',
        name: 'Primer Paso',
        description: 'Completa tu primer entrenamiento',
        icon: '🎯',
        check: (stats) => stats.totalWorkouts >= 1
    },
    {
        id: 'streak_3',
        name: 'Constancia',
        description: 'Entrena 3 días seguidos',
        icon: '🔥',
        check: (stats) => stats.currentStreak >= 3
    },
    {
        id: 'streak_7',
        name: 'Semana Perfecta',
        description: 'Entrena 7 días seguidos',
        icon: '⭐',
        check: (stats) => stats.currentStreak >= 7
    },
    {
        id: 'streak_30',
        name: 'Guerrero',
        description: 'Entrena 30 días seguidos',
        icon: '👑',
        check: (stats) => stats.currentStreak >= 30
    },
    {
        id: 'workouts_10',
        name: 'Dedicado',
        description: 'Completa 10 entrenamientos',
        icon: '💪',
        check: (stats) => stats.totalWorkouts >= 10
    },
    {
        id: 'workouts_50',
        name: 'Veterano',
        description: 'Completa 50 entrenamientos',
        icon: '🏋️',
        check: (stats) => stats.totalWorkouts >= 50
    },
    {
        id: 'workouts_100',
        name: 'Leyenda',
        description: 'Completa 100 entrenamientos',
        icon: '🏆',
        check: (stats) => stats.totalWorkouts >= 100
    },
    {
        id: 'custom_session',
        name: 'Creativo',
        description: 'Crea tu primera sesión personalizada',
        icon: '✨',
        check: (stats) => stats.customSessions >= 1
    },
    {
        id: 'volume_1000',
        name: 'Levantador',
        description: 'Levanta 1000kg en volumen total',
        icon: '🔨',
        check: (stats) => stats.totalVolume >= 1000
    },
    {
        id: 'volume_10000',
        name: 'Máquina',
        description: 'Levanta 10,000kg en volumen total',
        icon: '🚀',
        check: (stats) => stats.totalVolume >= 10000
    }
];

class AchievementsManager {
    constructor() {
        this.unlocked = this.loadUnlocked();
    }

    loadUnlocked() {
        const data = localStorage.getItem('gym_achievements');
        return data ? JSON.parse(data) : [];
    }

    saveUnlocked() {
        localStorage.setItem('gym_achievements', JSON.stringify(this.unlocked));
    }

    checkAchievements(stats) {
        const newlyUnlocked = [];

        ACHIEVEMENTS.forEach(achievement => {
            if (!this.unlocked.includes(achievement.id) && achievement.check(stats)) {
                this.unlocked.push(achievement.id);
                newlyUnlocked.push(achievement);
            }
        });

        if (newlyUnlocked.length > 0) {
            this.saveUnlocked();
            return newlyUnlocked;
        }

        return [];
    }

    getProgress(achievementId) {
        const achievement = ACHIEVEMENTS.find(a => a.id === achievementId);
        return this.unlocked.includes(achievementId);
    }

    getAllAchievements() {
        return ACHIEVEMENTS.map(achievement => ({
            ...achievement,
            unlocked: this.unlocked.includes(achievement.id)
        }));
    }

    getUnlockedCount() {
        return this.unlocked.length;
    }

    getTotalCount() {
        return ACHIEVEMENTS.length;
    }
}

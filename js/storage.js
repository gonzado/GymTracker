// ═══════════════════════════════════════════════════════════
// LOCAL STORAGE MANAGER
// ═══════════════════════════════════════════════════════════

const Storage = {
    // Claves de almacenamiento
    KEYS: {
        CUSTOM_SESSIONS: 'gym_custom_sessions',
        EXERCISE_PROGRESS: 'gym_exercise_progress',
        BODY_WEIGHT: 'gym_body_weight'
    },

    // ═══════════════════════════════════════════════════════
    // SESIONES PERSONALIZADAS
    // ═══════════════════════════════════════════════════════

    saveCustomSession(session) {
        const sessions = this.getCustomSessions();
        session.id = Date.now().toString();
        sessions.push(session);
        localStorage.setItem(this.KEYS.CUSTOM_SESSIONS, JSON.stringify(sessions));
        return session.id;
    },

    getCustomSessions() {
        const data = localStorage.getItem(this.KEYS.CUSTOM_SESSIONS);
        return data ? JSON.parse(data) : [];
    },

    deleteCustomSession(sessionId) {
        const sessions = this.getCustomSessions();
        const filtered = sessions.filter(s => s.id !== sessionId);
        localStorage.setItem(this.KEYS.CUSTOM_SESSIONS, JSON.stringify(filtered));
    },

    // ═══════════════════════════════════════════════════════
    // PROGRESO DE EJERCICIOS
    // ═══════════════════════════════════════════════════════

    addExerciseWeight(exerciseName, weight) {
        const progress = this.getExerciseProgress();
        
        if (!progress[exerciseName]) {
            progress[exerciseName] = [];
        }
        
        progress[exerciseName].push({
            weight: parseFloat(weight),
            date: new Date().toISOString()
        });
        
        localStorage.setItem(this.KEYS.EXERCISE_PROGRESS, JSON.stringify(progress));
    },

    addExerciseProgress(exerciseName, data) {
        const progress = this.getExerciseProgress();
        
        if (!progress[exerciseName]) {
            progress[exerciseName] = [];
        }
        
        progress[exerciseName].push({
            date: data.date || new Date().toISOString(),
            sets: data.sets || [],
            average: data.average || 0,
            session: data.session || 'Manual',
            weight: data.average || 0 // Para compatibilidad
        });
        
        localStorage.setItem(this.KEYS.EXERCISE_PROGRESS, JSON.stringify(progress));
    },

    getExerciseProgress(exerciseName = null) {
        const data = localStorage.getItem(this.KEYS.EXERCISE_PROGRESS);
        const progress = data ? JSON.parse(data) : {};
        
        if (exerciseName) {
            return progress[exerciseName] || [];
        }
        
        return progress;
    },

    getAllExercisesWithProgress() {
        const progress = this.getExerciseProgress();
        return Object.keys(progress);
    },

    // ═══════════════════════════════════════════════════════
    // PESO CORPORAL
    // ═══════════════════════════════════════════════════════

    addBodyWeight(weight) {
        const weights = this.getBodyWeights();
        weights.push({
            weight: parseFloat(weight),
            date: new Date().toISOString()
        });
        localStorage.setItem(this.KEYS.BODY_WEIGHT, JSON.stringify(weights));
    },

    getBodyWeights() {
        const data = localStorage.getItem(this.KEYS.BODY_WEIGHT);
        return data ? JSON.parse(data) : [];
    },

    getLatestBodyWeight() {
        const weights = this.getBodyWeights();
        return weights.length > 0 ? weights[weights.length - 1] : null;
    },

    // ═══════════════════════════════════════════════════════
    // UTILIDADES
    // ═══════════════════════════════════════════════════════

    clearAll() {
        localStorage.removeItem(this.KEYS.CUSTOM_SESSIONS);
        localStorage.removeItem(this.KEYS.EXERCISE_PROGRESS);
        localStorage.removeItem(this.KEYS.BODY_WEIGHT);
    }
};

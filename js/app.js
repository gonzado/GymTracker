// ═══════════════════════════════════════════════════════════
// GYM TRACKER V4.0 - Professional Edition
// Complete rewrite with advanced features
// ═══════════════════════════════════════════════════════════

class GymTracker {
    constructor() {
        this.currentSession = null;
        this.currentExerciseIndex = 0;
        this.selectedExercises = [];
        this.timerInterval = null;
        this.timerSeconds = 0;
        this.timerRunning = false;
        this.autoTimerInterval = null;
        this.autoTimerSeconds = 90; // Default 1:30
        this.autoTimerRunning = false;
        this.currentSetData = {};
        this.activeSetIndex = 0;
        
        // Managers
        this.achievementsManager = new AchievementsManager();
        this.calendarManager = new CalendarManager();
        this.chartsManager = new ChartsManager();
        
        this.init();
    }

    init() {
        this.setupThemeToggle();
        this.setupNavigation();
        this.setupSessions();
        this.setupCreateSession();
        this.setupProgress();
        this.setupTimer();
        this.setupCalendar();
        this.setupAchievements();
        this.setupDataExport();
        this.loadCustomSessions();
        this.updateStats();
    }

    // ═══════════════════════════════════════════════════════
    // THEME TOGGLE
    // ═══════════════════════════════════════════════════════

    setupThemeToggle() {
        const toggleBtn = document.getElementById('theme-toggle-btn');
        const savedTheme = localStorage.getItem('theme') || 'dark';
        
        document.documentElement.setAttribute('data-theme', savedTheme);
        this.updateThemeIcon(savedTheme);

        toggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            this.updateThemeIcon(newTheme);
            this.chartsManager.updateChartTheme();
            this.showNotification(`Modo ${newTheme === 'dark' ? 'Oscuro' : 'Claro'} activado`, 'info');
        });
    }

    updateThemeIcon(theme) {
        const icon = document.querySelector('.theme-icon');
        icon.textContent = theme === 'dark' ? '☀️' : '🌙';
    }

    // ═══════════════════════════════════════════════════════
    // NAVIGATION
    // ═══════════════════════════════════════════════════════

    setupNavigation() {
        const navBtns = document.querySelectorAll('.nav-btn');
        const sections = document.querySelectorAll('.section');

        navBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const targetSection = btn.dataset.section;
                
                navBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                sections.forEach(s => s.classList.remove('active'));
                document.getElementById(targetSection).classList.add('active');

                // Refresh específicos
                if (targetSection === 'progress') {
                    this.updateStats();
                    this.refreshCharts();
                } else if (targetSection === 'calendar') {
                    this.renderCalendar();
                }
            });
        });
    }

    // ═══════════════════════════════════════════════════════
    // SESSIONS
    // ═══════════════════════════════════════════════════════

    setupSessions() {
        const sessionCards = document.querySelectorAll('.session-card[data-session]');
        
        sessionCards.forEach(card => {
            card.addEventListener('click', () => {
                const sessionType = card.dataset.session;
                const session = PREDEFINED_SESSIONS[sessionType];
                this.showSessionModal(session);
            });
        });

        document.querySelector('.modal-close').addEventListener('click', () => {
            document.getElementById('session-modal').classList.remove('active');
        });

        document.getElementById('start-session-btn').addEventListener('click', () => {
            document.getElementById('session-modal').classList.remove('active');
            this.startActiveSession();
        });

        document.querySelector('.active-modal-close').addEventListener('click', () => {
            if (confirm('¿Seguro que quieres salir? Se perderán los datos no guardados.')) {
                this.closeActiveSession();
            }
        });

        document.getElementById('prev-exercise').addEventListener('click', () => {
            this.prevExercise();
        });

        document.getElementById('next-exercise').addEventListener('click', () => {
            this.nextExercise();
        });

        document.getElementById('finish-session-btn').addEventListener('click', () => {
            this.finishSession();
        });
    }

    showSessionModal(session) {
        this.currentSession = session;
        const modal = document.getElementById('session-modal');
        const title = document.getElementById('modal-title');
        const exercisesContainer = document.getElementById('modal-exercises');

        title.textContent = session.name;
        exercisesContainer.innerHTML = '';

        session.exercises.forEach((exercise, index) => {
            const div = document.createElement('div');
            div.className = 'exercise-detail';
            div.innerHTML = `
                <h4>${index + 1}. ${exercise.name}</h4>
                <p>📊 Series: ${exercise.sets}</p>
                <p>⏱️ Descanso: ${exercise.rest}s</p>
            `;
            exercisesContainer.appendChild(div);
        });

        modal.classList.add('active');
    }

    startActiveSession() {
        this.currentExerciseIndex = 0;
        this.currentSetData = {};
        this.activeSetIndex = 0;
        const modal = document.getElementById('active-session-modal');
        document.getElementById('active-session-title').textContent = this.currentSession.name;
        this.displayCurrentExercise();
        modal.classList.add('active');
    }

    displayCurrentExercise() {
        const container = document.getElementById('active-exercise-display');
        const exercise = this.currentSession.exercises[this.currentExerciseIndex];
        const total = this.currentSession.exercises.length;
        const isFirst = this.currentExerciseIndex === 0;
        const isLast = this.currentExerciseIndex === total - 1;
        const exerciseId = `${this.currentSession.name}_${exercise.name}`;

        const savedSets = this.currentSetData[exerciseId] || [];
        const totalSets = exercise.totalSets || 4;

        container.innerHTML = `
            <div style="background: var(--bg-elevated); padding: 12px; border-radius: 12px; margin-bottom: 16px; text-align: center;">
                <div style="font-size: 12px; color: var(--text-muted); margin-bottom: 4px;">EJERCICIO ${this.currentExerciseIndex + 1} / ${total}</div>
                <h3 style="font-size: 20px; color: var(--text-primary); margin: 0;">${exercise.name}</h3>
            </div>
            <div class="set-tracker">
                <h4>REGISTRAR SERIES (${exercise.sets})</h4>
                <div id="set-inputs"></div>
            </div>
        `;

        const setInputsContainer = container.querySelector('#set-inputs');
        
        for (let i = 0; i < totalSets; i++) {
            const setRow = document.createElement('div');
            const savedSet = savedSets[i] || {};
            const isCompleted = savedSet.weight && savedSet.reps;
            const isActive = i === this.activeSetIndex && !isCompleted;
            
            setRow.className = 'set-row';
            if (isCompleted) setRow.classList.add('completed');
            if (isActive) setRow.classList.add('active');

            setRow.innerHTML = `
                <div class="set-number">S${i + 1}</div>
                <div class="set-input-group">
                    <label>PESO (kg)</label>
                    <input 
                        type="number" 
                        class="set-weight-input" 
                        data-set="${i}" 
                        placeholder="80"
                        step="0.5"
                        value="${savedSet.weight || ''}"
                        ${isCompleted ? 'readonly' : ''}
                    >
                </div>
                <div class="set-input-group">
                    <label>REPS</label>
                    <input 
                        type="number" 
                        class="set-reps-input" 
                        data-set="${i}" 
                        placeholder="10"
                        value="${savedSet.reps || ''}"
                        ${isCompleted ? 'readonly' : ''}
                    >
                </div>
                <div class="set-check" data-set="${i}">
                    ${isCompleted ? '✓' : ''}
                </div>
            `;

            const checkBtn = setRow.querySelector('.set-check');
            const weightInput = setRow.querySelector('.set-weight-input');
            const repsInput = setRow.querySelector('.set-reps-input');

            if (!isCompleted) {
                checkBtn.addEventListener('click', () => {
                    const weight = weightInput.value;
                    const reps = repsInput.value;
                    
                    if (!weight || !reps) {
                        this.showNotification('⚠️ Completa peso y reps', 'warning');
                        return;
                    }

                    this.completeSet(exerciseId, i, weight, reps, setRow);
                });

                // Auto-focus en el set activo
                if (isActive) {
                    setTimeout(() => weightInput.focus(), 100);
                }
            }

            setInputsContainer.appendChild(setRow);
        }

        document.getElementById('prev-exercise').disabled = isFirst;
        document.getElementById('next-exercise').disabled = isLast;

        // Configure auto-timer with recommended rest
        this.autoTimerSeconds = exercise.rest;
        this.updateAutoTimerDisplay();
    }

    completeSet(exerciseId, setIndex, weight, reps, setRow) {
        if (!this.currentSetData[exerciseId]) {
            this.currentSetData[exerciseId] = [];
        }

        this.currentSetData[exerciseId][setIndex] = {
            weight: parseFloat(weight),
            reps: parseInt(reps)
        };

        setRow.classList.remove('active');
        setRow.classList.add('completed');
        setRow.querySelector('.set-check').textContent = '✓';
        setRow.querySelectorAll('input').forEach(input => input.readOnly = true);

        this.showNotification('✅ Serie completada!', 'success');

        // Mover al siguiente set
        this.activeSetIndex = setIndex + 1;
        
        // Iniciar cronómetro automáticamente
        const exercise = this.currentSession.exercises[this.currentExerciseIndex];
        if (setIndex < exercise.totalSets - 1) {
            this.autoTimerSeconds = exercise.rest;
            this.startAutoTimer();
            
            // Re-renderizar para marcar el próximo set como activo
            setTimeout(() => {
                const nextRow = setRow.nextElementSibling;
                if (nextRow) {
                    nextRow.classList.add('active');
                    const nextWeightInput = nextRow.querySelector('.set-weight-input');
                    if (nextWeightInput) nextWeightInput.focus();
                }
            }, 100);
        }
    }

    prevExercise() {
        if (this.currentExerciseIndex > 0) {
            this.currentExerciseIndex--;
            this.activeSetIndex = 0;
            this.displayCurrentExercise();
            this.pauseAutoTimer();
        }
    }

    nextExercise() {
        if (this.currentExerciseIndex < this.currentSession.exercises.length - 1) {
            this.currentExerciseIndex++;
            this.activeSetIndex = 0;
            this.displayCurrentExercise();
            this.pauseAutoTimer();
        }
    }

    finishSession() {
        if (confirm('¿Completar sesión y guardar progreso?')) {
            this.saveSessionProgress();
            
            // Registrar en calendario
            this.calendarManager.addWorkoutDate(new Date(), this.currentSession.name);
            
            // Check achievements
            this.updateStats();
            const stats = this.getStats();
            const newAchievements = this.achievementsManager.checkAchievements(stats);
            
            if (newAchievements.length > 0) {
                newAchievements.forEach(achievement => {
                    setTimeout(() => {
                        this.showNotification(`🏆 Logro desbloqueado: ${achievement.name}!`, 'success');
                    }, 500);
                });
            }
            
            this.showNotification('🎉 ¡Sesión completada! Progreso guardado', 'success');
            this.closeActiveSession();
        }
    }

    saveSessionProgress() {
        const sessionDate = new Date().toISOString();
        
        Object.keys(this.currentSetData).forEach(exerciseId => {
            const [sessionName, exerciseName] = exerciseId.split('_');
            const sets = this.currentSetData[exerciseId].filter(s => s);
            
            if (sets.length > 0) {
                const weights = sets.map(s => s.weight);
                const reps = sets.map(s => s.reps);
                const avgWeight = weights.reduce((a, b) => a + b, 0) / weights.length;
                
                Storage.addExerciseProgress(exerciseName, {
                    date: sessionDate,
                    sets: weights,
                    reps: reps,
                    average: avgWeight.toFixed(1),
                    session: sessionName
                });
            }
        });
    }

    closeActiveSession() {
        document.getElementById('active-session-modal').classList.remove('active');
        this.currentSession = null;
        this.currentExerciseIndex = 0;
        this.currentSetData = {};
        this.activeSetIndex = 0;
        this.pauseAutoTimer();
    }

    // ═══════════════════════════════════════════════════════
    // AUTO TIMER
    // ═══════════════════════════════════════════════════════

    setupAutoTimer() {
        document.getElementById('auto-pause-timer').addEventListener('click', () => {
            if (this.autoTimerRunning) {
                this.pauseAutoTimer();
            } else {
                this.startAutoTimer();
            }
        });

        document.getElementById('auto-skip-timer').addEventListener('click', () => {
            this.pauseAutoTimer();
            const exercise = this.currentSession.exercises[this.currentExerciseIndex];
            this.autoTimerSeconds = exercise.rest;
            this.updateAutoTimerDisplay();
        });
    }

    startAutoTimer() {
        if (this.autoTimerRunning) return;

        this.autoTimerRunning = true;
        const autoTimerElement = document.getElementById('auto-timer');
        if (autoTimerElement) {
            autoTimerElement.classList.add('running');
        }

        this.autoTimerInterval = setInterval(() => {
            this.autoTimerSeconds--;
            this.updateAutoTimerDisplay();

            if (this.autoTimerSeconds <= 0) {
                this.pauseAutoTimer();
                this.playTimerSound();
                this.showNotification('⏱️ ¡Descanso completado!', 'success');
            }
        }, 1000);
    }

    pauseAutoTimer() {
        this.autoTimerRunning = false;
        const autoTimerElement = document.getElementById('auto-timer');
        if (autoTimerElement) {
            autoTimerElement.classList.remove('running');
        }
        
        if (this.autoTimerInterval) {
            clearInterval(this.autoTimerInterval);
            this.autoTimerInterval = null;
        }
    }

    updateAutoTimerDisplay() {
        const minutes = Math.floor(this.autoTimerSeconds / 60);
        const seconds = this.autoTimerSeconds % 60;
        const display = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        const element = document.getElementById('auto-timer-value');
        if (element) {
            element.textContent = display;
        }
    }

    // ═══════════════════════════════════════════════════════
    // CREATE SESSION
    // ═══════════════════════════════════════════════════════

    setupCreateSession() {
        const muscleGroupSelect = document.getElementById('muscle-group');
        const saveBtn = document.getElementById('save-session-btn');
        const addCustomExerciseBtn = document.getElementById('add-custom-exercise-btn');

        muscleGroupSelect.addEventListener('change', () => {
            const group = muscleGroupSelect.value;
            if (group) {
                this.displayExercisePool(group);
            } else {
                document.getElementById('exercise-pool').innerHTML = '';
            }
        });

        addCustomExerciseBtn.addEventListener('click', () => {
            this.addCustomExerciseToList();
        });

        saveBtn.addEventListener('click', () => {
            this.saveCustomSession();
        });
    }

    addCustomExerciseToList() {
        const name = document.getElementById('custom-exercise-name').value.trim();
        const sets = document.getElementById('custom-exercise-sets').value.trim();
        const rest = parseInt(document.getElementById('custom-exercise-rest').value);

        if (!name || !sets) {
            this.showNotification('⚠️ Completa todos los campos del ejercicio', 'warning');
            return;
        }

        const totalSets = parseInt(sets.split('×')[0] || sets.split('x')[0] || 3);

        const customExercise = {
            name: name,
            sets: sets,
            rest: rest || 60,
            totalSets: totalSets,
            custom: true
        };

        this.selectedExercises.push(customExercise);
        this.updateSelectedExercises();

        document.getElementById('custom-exercise-name').value = '';
        document.getElementById('custom-exercise-sets').value = '';
        document.getElementById('custom-exercise-rest').value = '60';

        this.showNotification('✅ Ejercicio añadido a la lista', 'success');
    }

    displayExercisePool(group) {
        const pool = document.getElementById('exercise-pool');
        const exercises = EXERCISE_DATABASE[group];

        pool.innerHTML = '';

        exercises.forEach(exercise => {
            const div = document.createElement('div');
            div.className = 'exercise-item';
            div.innerHTML = `
                <span>${exercise.name}</span>
                <span style="font-size: 12px; color: var(--text-muted);">${exercise.sets}</span>
            `;
            
            div.addEventListener('click', () => {
                this.toggleExerciseSelection(exercise, div);
            });

            pool.appendChild(div);
        });
    }

    toggleExerciseSelection(exercise, element) {
        const index = this.selectedExercises.findIndex(e => e.name === exercise.name);

        if (index > -1) {
            this.selectedExercises.splice(index, 1);
            element.classList.remove('selected');
        } else {
            this.selectedExercises.push({...exercise});
            element.classList.add('selected');
        }

        this.updateSelectedExercises();
    }

    updateSelectedExercises() {
        const container = document.getElementById('selected-exercises');

        if (this.selectedExercises.length === 0) {
            container.innerHTML = '<p class="empty-state">Selecciona ejercicios arriba o crea uno propio</p>';
            return;
        }

        container.innerHTML = '';

        this.selectedExercises.forEach((exercise, index) => {
            const div = document.createElement('div');
            div.className = 'selected-exercise';
            const customTag = exercise.custom ? ' ⭐' : '';
            div.innerHTML = `
                <span style="font-size: 13px;">${exercise.name}${customTag} - ${exercise.sets}</span>
                <button class="remove-exercise" data-index="${index}" style="background: var(--accent-danger); border: none; color: white; padding: 4px 8px; border-radius: 6px; cursor: pointer;">×</button>
            `;

            div.querySelector('.remove-exercise').addEventListener('click', () => {
                this.selectedExercises.splice(index, 1);
                this.updateSelectedExercises();
                const muscleGroup = document.getElementById('muscle-group').value;
                if (muscleGroup) {
                    this.displayExercisePool(muscleGroup);
                }
            });

            container.appendChild(div);
        });
    }

    saveCustomSession() {
        const name = document.getElementById('session-name').value.trim();

        if (!name) {
            this.showNotification('⚠️ Introduce un nombre para la sesión', 'warning');
            return;
        }

        if (this.selectedExercises.length === 0) {
            this.showNotification('⚠️ Selecciona al menos un ejercicio', 'warning');
            return;
        }

        const session = {
            name: name,
            exercises: [...this.selectedExercises],
            custom: true
        };

        Storage.saveCustomSession(session);

        document.getElementById('session-name').value = '';
        document.getElementById('muscle-group').value = '';
        document.getElementById('exercise-pool').innerHTML = '';
        this.selectedExercises = [];
        this.updateSelectedExercises();

        this.loadCustomSessions();
        this.updateStats();
        this.showNotification('✅ Sesión guardada correctamente!', 'success');
    }

    loadCustomSessions() {
        const container = document.getElementById('custom-sessions-list');
        const sessions = Storage.getCustomSessions();

        if (sessions.length === 0) {
            container.innerHTML = '<p class="empty-state">No hay sesiones personalizadas</p>';
            return;
        }

        container.innerHTML = '';

        sessions.forEach(session => {
            const div = document.createElement('div');
            div.className = 'session-card custom';
            div.innerHTML = `
                <div class="session-icon">⭐</div>
                <div class="session-info">
                    <h3>${session.name}</h3>
                    <p>${session.exercises.length} ejercicios</p>
                </div>
                <button class="delete-session" data-id="${session.id}">×</button>
            `;

            div.addEventListener('click', (e) => {
                if (!e.target.classList.contains('delete-session')) {
                    this.showSessionModal(session);
                }
            });

            div.querySelector('.delete-session').addEventListener('click', (e) => {
                e.stopPropagation();
                if (confirm('¿Eliminar esta sesión?')) {
                    Storage.deleteCustomSession(session.id);
                    this.loadCustomSessions();
                    this.updateStats();
                    this.showNotification('🗑️ Sesión eliminada', 'info');
                }
            });

            container.appendChild(div);
        });
    }

    // ═══════════════════════════════════════════════════════
    // PROGRESS & STATS
    // ═══════════════════════════════════════════════════════

    setupProgress() {
        document.getElementById('save-weight-btn').addEventListener('click', () => {
            this.saveBodyWeight();
        });

        const exerciseSelect = document.getElementById('exercise-select');
        this.loadExerciseList();

        exerciseSelect.addEventListener('click', () => {
            const exercise = exerciseSelect.value;
            if (exercise) {
                this.displayExerciseProgress(exercise);
                document.getElementById('add-weight-form').style.display = 'block';
            } else {
                document.getElementById('exercise-progress').innerHTML = '';
                document.getElementById('add-weight-form').style.display = 'none';
            }
        });

        document.getElementById('add-weight-btn').addEventListener('click', () => {
            this.addExerciseWeight();
        });
    }

    loadExerciseList() {
        const select = document.getElementById('exercise-select');
        select.innerHTML = '<option value="">-- Seleccionar --</option>';

        Object.keys(EXERCISE_DATABASE).forEach(group => {
            const optgroup = document.createElement('optgroup');
            optgroup.label = group.toUpperCase();
            
            EXERCISE_DATABASE[group].forEach(exercise => {
                const option = document.createElement('option');
                option.value = exercise.name;
                option.textContent = exercise.name;
                optgroup.appendChild(option);
            });
            
            select.appendChild(optgroup);
        });
    }

    updateStats() {
        const stats = this.getStats();
        
        document.getElementById('total-workouts').textContent = stats.totalWorkouts;
        document.getElementById('current-streak').textContent = stats.currentStreak;
        document.getElementById('current-weight').textContent = stats.currentWeight || '--';
        document.getElementById('total-volume').textContent = stats.totalVolume.toFixed(0) + 'kg';
    }

    getStats() {
        const workoutDates = this.calendarManager.workoutDates.length;
        const streak = this.calendarManager.calculateStreak();
        const latestWeight = Storage.getLatestBodyWeight();
        const customSessions = Storage.getCustomSessions().length;
        
        // Calculate total volume
        const allProgress = Storage.getExerciseProgress();
        let totalVolume = 0;
        
        Object.values(allProgress).forEach(exerciseData => {
            exerciseData.forEach(entry => {
                if (entry.sets && entry.reps) {
                    entry.sets.forEach((weight, index) => {
                        const reps = entry.reps[index] || 10;
                        totalVolume += weight * reps;
                    });
                }
            });
        });

        return {
            totalWorkouts: workoutDates,
            currentStreak: streak,
            currentWeight: latestWeight ? latestWeight.weight + 'kg' : null,
            totalVolume: totalVolume,
            customSessions: customSessions
        };
    }

    saveBodyWeight() {
        const input = document.getElementById('body-weight');
        const weight = input.value.trim();

        if (!weight || weight <= 0) {
            this.showNotification('⚠️ Introduce un peso válido', 'warning');
            return;
        }

        Storage.addBodyWeight(weight);
        input.value = '';
        this.updateStats();
        this.refreshCharts();
        this.showNotification('✅ Peso guardado!', 'success');
    }

    refreshCharts() {
        const weights = Storage.getBodyWeights();
        this.chartsManager.createWeightChart(weights.slice(-30));
        
        const exerciseSelect = document.getElementById('exercise-select');
        if (exerciseSelect.value) {
            const progress = Storage.getExerciseProgress(exerciseSelect.value);
            this.chartsManager.createExerciseChart(exerciseSelect.value, progress.slice(-15));
        }
    }

    addExerciseWeight() {
        const exerciseName = document.getElementById('exercise-select').value;
        const weight = document.getElementById('weight-input').value.trim();

        if (!weight || weight <= 0) {
            this.showNotification('⚠️ Introduce un peso válido', 'warning');
            return;
        }

        Storage.addExerciseWeight(exerciseName, weight);
        document.getElementById('weight-input').value = '';
        this.displayExerciseProgress(exerciseName);
        this.refreshCharts();
        this.showNotification('✅ Peso registrado!', 'success');
    }

    displayExerciseProgress(exerciseName) {
        const container = document.getElementById('exercise-progress');
        const progress = Storage.getExerciseProgress(exerciseName);

        if (progress.length === 0) {
            container.innerHTML = '<p class="empty-state">Sin registros para este ejercicio</p>';
            return;
        }

        // Show chart
        this.chartsManager.createExerciseChart(exerciseName, progress.slice(-15));

        container.innerHTML = '<h4 style="font-size: 13px; font-weight: 700; margin-bottom: 12px; color: var(--text-secondary);">📊 HISTORIAL RECIENTE:</h4>';

        const recent = progress.slice(-10).reverse();

        recent.forEach(entry => {
            const date = new Date(entry.date).toLocaleDateString();
            const div = document.createElement('div');
            div.style.padding = '12px';
            div.style.background = 'var(--bg-elevated)';
            div.style.borderRadius = '8px';
            div.style.marginBottom = '8px';
            
            if (entry.sets && entry.sets.length > 0) {
                div.innerHTML = `
                    <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
                        <span style="font-weight: 600;">${date}</span>
                        <span style="color: var(--accent-success); font-weight: 700;">${entry.average}kg</span>
                    </div>
                    <div style="font-size: 12px; color: var(--text-muted);">
                        Series: ${entry.sets.join('kg, ')}kg
                    </div>
                `;
            } else {
                div.innerHTML = `
                    <div style="display: flex; justify-content: space-between;">
                        <span style="font-weight: 600;">${date}</span>
                        <span style="color: var(--accent-success); font-weight: 700;">${entry.weight || entry.average}kg</span>
                    </div>
                `;
            }
            
            container.appendChild(div);
        });

        if (progress.length > 1) {
            const first = progress[0];
            const last = progress[progress.length - 1];
            const firstWeight = parseFloat(first.average || first.weight);
            const lastWeight = parseFloat(last.average || last.weight);
            const improvement = (lastWeight - firstWeight).toFixed(1);
            const symbol = improvement > 0 ? '+' : '';
            const percentage = ((improvement / firstWeight) * 100).toFixed(1);
            
            const stats = document.createElement('div');
            stats.style.marginTop = '16px';
            stats.style.padding = '12px';
            stats.style.background = 'var(--bg-elevated)';
            stats.style.borderRadius = '8px';
            stats.style.fontSize = '12px';
            stats.style.lineHeight = '1.8';
            stats.innerHTML = `
                <strong style="color: var(--text-secondary);">📈 ESTADÍSTICAS:</strong><br>
                Progreso total: ${symbol}${improvement}kg (${symbol}${percentage}%)<br>
                Total sesiones: ${progress.length}
            `;
            container.appendChild(stats);
        }
    }

    // ═══════════════════════════════════════════════════════
    // TIMER
    // ═══════════════════════════════════════════════════════

    setupTimer() {
        const presetBtns = document.querySelectorAll('.preset-btn');
        
        presetBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const seconds = parseInt(btn.dataset.seconds);
                this.setTimer(seconds);
            });
        });

        document.getElementById('set-custom-timer').addEventListener('click', () => {
            const seconds = parseInt(document.getElementById('custom-seconds').value);
            if (seconds && seconds > 0) {
                this.setTimer(seconds);
                document.getElementById('custom-seconds').value = '';
            } else {
                this.showNotification('⚠️ Introduce un tiempo válido', 'warning');
            }
        });

        document.getElementById('start-timer').addEventListener('click', () => {
            this.startTimer();
        });

        document.getElementById('pause-timer').addEventListener('click', () => {
            this.pauseTimer();
        });

        document.getElementById('reset-timer').addEventListener('click', () => {
            this.resetTimer();
        });

        // Setup auto timer controls
        this.setupAutoTimer();
    }

    setTimer(seconds) {
        this.timerSeconds = seconds;
        this.updateTimerDisplay();
    }

    startTimer() {
        if (this.timerSeconds <= 0) {
            this.showNotification('⚠️ Configura un tiempo primero', 'warning');
            return;
        }

        if (this.timerRunning) return;

        this.timerRunning = true;
        this.timerInterval = setInterval(() => {
            this.timerSeconds--;
            this.updateTimerDisplay();

            if (this.timerSeconds <= 0) {
                this.pauseTimer();
                this.playTimerSound();
                this.showNotification('🎉 ¡Tiempo completado!', 'success');
            }
        }, 1000);
    }

    pauseTimer() {
        this.timerRunning = false;
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }

    resetTimer() {
        this.pauseTimer();
        this.timerSeconds = 0;
        this.updateTimerDisplay();
    }

    updateTimerDisplay() {
        const minutes = Math.floor(this.timerSeconds / 60);
        const seconds = this.timerSeconds % 60;
        const display = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        document.getElementById('timer-value').textContent = display;
    }

    playTimerSound() {
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            
            const osc1 = audioContext.createOscillator();
            const gain1 = audioContext.createGain();
            osc1.connect(gain1);
            gain1.connect(audioContext.destination);
            osc1.frequency.value = 800;
            osc1.type = 'square';
            gain1.gain.setValueAtTime(0.3, audioContext.currentTime);
            gain1.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.15);
            osc1.start(audioContext.currentTime);
            osc1.stop(audioContext.currentTime + 0.15);

            const osc2 = audioContext.createOscillator();
            const gain2 = audioContext.createGain();
            osc2.connect(gain2);
            gain2.connect(audioContext.destination);
            osc2.frequency.value = 1000;
            osc2.type = 'square';
            gain2.gain.setValueAtTime(0.3, audioContext.currentTime + 0.2);
            gain2.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.35);
            osc2.start(audioContext.currentTime + 0.2);
            osc2.stop(audioContext.currentTime + 0.35);
        } catch (e) {
            console.log('Audio not supported');
        }
    }

    // ═══════════════════════════════════════════════════════
    // CALENDAR
    // ═══════════════════════════════════════════════════════

    setupCalendar() {
        document.getElementById('prev-month').addEventListener('click', () => {
            this.calendarManager.prevMonth();
            this.renderCalendar();
        });

        document.getElementById('next-month').addEventListener('click', () => {
            this.calendarManager.nextMonth();
            this.renderCalendar();
        });

        this.renderCalendar();
    }

    renderCalendar() {
        const year = this.calendarManager.getCurrentYear();
        const month = this.calendarManager.getCurrentMonth();
        const monthName = this.calendarManager.getMonthName(month);
        
        document.getElementById('current-month').textContent = `${monthName} ${year}`;

        const calendarData = this.calendarManager.renderCalendar(year, month);
        const grid = document.getElementById('calendar-grid');
        grid.innerHTML = '';

        calendarData.forEach(day => {
            const dayElement = document.createElement('div');
            dayElement.className = 'calendar-day';
            
            if (day.type === 'header') {
                dayElement.classList.add('header');
                dayElement.textContent = day.text;
            } else {
                dayElement.textContent = day.text;
                
                if (day.otherMonth) {
                    dayElement.classList.add('other-month');
                }
                
                if (day.isToday) {
                    dayElement.classList.add('today');
                }
                
                if (day.hasWorkout) {
                    dayElement.classList.add('workout-day');
                    dayElement.addEventListener('click', () => {
                        const workouts = this.calendarManager.getWorkoutsForDate(day.date);
                        alert(`Entrenamientos:\n${workouts.join('\n')}`);
                    });
                }
            }
            
            grid.appendChild(dayElement);
        });

        // List monthly workouts
        const monthlyWorkouts = this.calendarManager.getWorkoutsForMonth(year, month);
        const workoutsList = document.getElementById('monthly-workouts-list');
        
        if (monthlyWorkouts.length === 0) {
            workoutsList.innerHTML = '<p class="empty-state">No hay entrenamientos este mes</p>';
        } else {
            workoutsList.innerHTML = '';
            monthlyWorkouts.forEach(workout => {
                const div = document.createElement('div');
                div.style.padding = '12px';
                div.style.background = 'var(--bg-card)';
                div.style.borderRadius = '8px';
                div.style.marginBottom = '8px';
                div.style.border = '2px solid var(--border)';
                div.innerHTML = `
                    <div style="font-weight: 600; margin-bottom: 4px;">${new Date(workout.date).toLocaleDateString()}</div>
                    <div style="font-size: 13px; color: var(--text-muted);">${workout.sessions.join(', ')}</div>
                `;
                workoutsList.appendChild(div);
            });
        }
    }

    // ═══════════════════════════════════════════════════════
    // ACHIEVEMENTS
    // ═══════════════════════════════════════════════════════

    setupAchievements() {
        document.getElementById('achievements-btn').addEventListener('click', () => {
            this.showAchievementsModal();
        });

        document.querySelector('.achievements-modal-close').addEventListener('click', () => {
            document.getElementById('achievements-modal').classList.remove('active');
        });
    }

    showAchievementsModal() {
        const modal = document.getElementById('achievements-modal');
        const list = document.getElementById('achievements-list');
        
        const allAchievements = this.achievementsManager.getAllAchievements();
        
        list.innerHTML = '';
        
        allAchievements.forEach(achievement => {
            const div = document.createElement('div');
            div.className = 'achievement-card';
            if (achievement.unlocked) {
                div.classList.add('unlocked');
            }
            
            div.innerHTML = `
                <div class="achievement-icon">${achievement.icon}</div>
                <div class="achievement-info">
                    <h4>${achievement.name}</h4>
                    <p>${achievement.description}</p>
                </div>
                <div class="achievement-progress">
                    ${achievement.unlocked ? '✓' : '🔒'}
                </div>
            `;
            
            list.appendChild(div);
        });
        
        modal.classList.add('active');
    }

    // ═══════════════════════════════════════════════════════
    // DATA EXPORT/IMPORT
    // ═══════════════════════════════════════════════════════

    setupDataExport() {
        document.getElementById('export-data-btn').addEventListener('click', () => {
            this.exportData();
        });
    }

    exportData() {
        const data = {
            customSessions: Storage.getCustomSessions(),
            exerciseProgress: Storage.getExerciseProgress(),
            bodyWeight: Storage.getBodyWeights(),
            workoutDates: this.calendarManager.workoutDates,
            achievements: this.achievementsManager.unlocked,
            exportDate: new Date().toISOString(),
            version: '4.0'
        };

        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        
        const link = document.createElement('a');
        link.href = url;
        link.download = `gym-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        this.showNotification('💾 Datos exportados correctamente', 'success');
    }

    // ═══════════════════════════════════════════════════════
    // NOTIFICATIONS
    // ═══════════════════════════════════════════════════════

    showNotification(message, type = 'info') {
        const existing = document.querySelector('.notification');
        if (existing) {
            existing.remove();
        }

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        document.body.appendChild(notification);

        setTimeout(() => {
            notification.classList.add('show');
        }, 10);

        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                notification.remove();
            }, 300);
        }, 3000);
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    new GymTracker();
});

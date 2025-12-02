// ═══════════════════════════════════════════════════════════
// CHARTS MANAGER - Chart.js Integration
// ═══════════════════════════════════════════════════════════

class ChartsManager {
    constructor() {
        this.weightChart = null;
        this.exerciseChart = null;
        this.initChartDefaults();
    }

    initChartDefaults() {
        if (typeof Chart !== 'undefined') {
            Chart.defaults.color = getComputedStyle(document.documentElement)
                .getPropertyValue('--text-muted').trim();
            Chart.defaults.borderColor = getComputedStyle(document.documentElement)
                .getPropertyValue('--border').trim();
        }
    }

    updateChartTheme() {
        this.initChartDefaults();
        if (this.weightChart) {
            this.weightChart.options.scales.x.grid.color = getComputedStyle(document.documentElement)
                .getPropertyValue('--border').trim();
            this.weightChart.options.scales.y.grid.color = getComputedStyle(document.documentElement)
                .getPropertyValue('--border').trim();
            this.weightChart.update();
        }
        if (this.exerciseChart) {
            this.exerciseChart.options.scales.x.grid.color = getComputedStyle(document.documentElement)
                .getPropertyValue('--border').trim();
            this.exerciseChart.options.scales.y.grid.color = getComputedStyle(document.documentElement)
                .getPropertyValue('--border').trim();
            this.exerciseChart.update();
        }
    }

    createWeightChart(data) {
        const ctx = document.getElementById('weight-chart');
        if (!ctx) return;

        // Destruir gráfico anterior si existe
        if (this.weightChart) {
            this.weightChart.destroy();
        }

        if (data.length === 0) {
            ctx.parentElement.style.display = 'none';
            return;
        }

        ctx.parentElement.style.display = 'block';

        const labels = data.map(entry => {
            const date = new Date(entry.date);
            return `${date.getDate()}/${date.getMonth() + 1}`;
        });

        const weights = data.map(entry => entry.weight);

        const accentPrimary = getComputedStyle(document.documentElement)
            .getPropertyValue('--accent-primary').trim();
        const accentSuccess = getComputedStyle(document.documentElement)
            .getPropertyValue('--accent-success').trim();

        this.weightChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Peso Corporal (kg)',
                    data: weights,
                    borderColor: accentPrimary,
                    backgroundColor: accentPrimary + '20',
                    borderWidth: 3,
                    tension: 0.4,
                    fill: true,
                    pointRadius: 4,
                    pointHoverRadius: 6,
                    pointBackgroundColor: accentSuccess,
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        labels: {
                            font: {
                                size: 12,
                                weight: '600'
                            }
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        padding: 12,
                        titleFont: {
                            size: 14,
                            weight: 'bold'
                        },
                        bodyFont: {
                            size: 13
                        },
                        callbacks: {
                            label: function(context) {
                                return 'Peso: ' + context.parsed.y + ' kg';
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: false,
                        ticks: {
                            callback: function(value) {
                                return value + ' kg';
                            },
                            font: {
                                size: 11
                            }
                        },
                        grid: {
                            color: getComputedStyle(document.documentElement)
                                .getPropertyValue('--border').trim()
                        }
                    },
                    x: {
                        ticks: {
                            font: {
                                size: 11
                            }
                        },
                        grid: {
                            color: getComputedStyle(document.documentElement)
                                .getPropertyValue('--border').trim()
                        }
                    }
                }
            }
        });
    }

    createExerciseChart(exerciseName, data) {
        const ctx = document.getElementById('exercise-chart');
        const container = document.getElementById('exercise-chart-container');
        
        if (!ctx || !container) return;

        // Destruir gráfico anterior si existe
        if (this.exerciseChart) {
            this.exerciseChart.destroy();
        }

        if (data.length === 0) {
            container.style.display = 'none';
            return;
        }

        container.style.display = 'block';

        const labels = data.map((entry, index) => {
            const date = new Date(entry.date);
            return `${date.getDate()}/${date.getMonth() + 1}`;
        });

        const weights = data.map(entry => {
            if (entry.sets && entry.sets.length > 0) {
                // Calcular promedio de las series
                const sum = entry.sets.reduce((a, b) => parseFloat(a) + parseFloat(b), 0);
                return (sum / entry.sets.length).toFixed(1);
            }
            return entry.average || entry.weight || 0;
        });

        const accentWarning = getComputedStyle(document.documentElement)
            .getPropertyValue('--accent-warning').trim();
        const accentPurple = getComputedStyle(document.documentElement)
            .getPropertyValue('--accent-purple').trim();

        this.exerciseChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: labels,
                datasets: [{
                    label: exerciseName + ' (kg)',
                    data: weights,
                    backgroundColor: accentWarning + 'CC',
                    borderColor: accentWarning,
                    borderWidth: 2,
                    borderRadius: 8,
                    barThickness: 30
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        labels: {
                            font: {
                                size: 12,
                                weight: '600'
                            }
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        padding: 12,
                        titleFont: {
                            size: 14,
                            weight: 'bold'
                        },
                        bodyFont: {
                            size: 13
                        },
                        callbacks: {
                            label: function(context) {
                                return 'Peso promedio: ' + context.parsed.y + ' kg';
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return value + ' kg';
                            },
                            font: {
                                size: 11
                            }
                        },
                        grid: {
                            color: getComputedStyle(document.documentElement)
                                .getPropertyValue('--border').trim()
                        }
                    },
                    x: {
                        ticks: {
                            font: {
                                size: 11
                            }
                        },
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    destroy() {
        if (this.weightChart) {
            this.weightChart.destroy();
            this.weightChart = null;
        }
        if (this.exerciseChart) {
            this.exerciseChart.destroy();
            this.exerciseChart = null;
        }
    }
}

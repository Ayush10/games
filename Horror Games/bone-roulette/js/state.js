// ===== GAME STATE =====
BR.state = {
    score: 0,
    round: 1,
    streak: 0,
    bestStreak: 0,
    highScore: 0,
    totalGamesPlayed: 0,
    totalDeaths: 0,

    skullPosition: 0,
    cupPositions: [0, 1, 2],

    phase: 'title',
    canChoose: false,
    gameActive: false,

    drone: null,
    heartbeatTimer: null,

    shuffleCount: 5,
    shuffleBaseSpeed: 380,
    feintChance: 0,
    speedVariation: 0,
    distractionLevel: 0,
    cupShakeIntensity: 0,

    load() {
        try {
            const saved = localStorage.getItem('boneRoulette_save');
            if (saved) {
                const data = JSON.parse(saved);
                this.highScore = data.highScore || 0;
                this.bestStreak = data.bestStreak || 0;
                this.totalGamesPlayed = data.totalGamesPlayed || 0;
                this.totalDeaths = data.totalDeaths || 0;
            }
        } catch (e) {
            // localStorage not available
        }
    },

    save() {
        try {
            localStorage.setItem('boneRoulette_save', JSON.stringify({
                highScore: this.highScore,
                bestStreak: this.bestStreak,
                totalGamesPlayed: this.totalGamesPlayed,
                totalDeaths: this.totalDeaths,
            }));
        } catch (e) {
            // localStorage not available
        }
    },

    reset() {
        this.score = 0;
        this.round = 1;
        this.streak = 0;
        this.phase = 'title';
        this.canChoose = false;
        this.gameActive = false;
        this.cupPositions = [0, 1, 2];
        this.feintChance = 0;
        this.speedVariation = 0;
        this.distractionLevel = 0;
        this.cupShakeIntensity = 0;
    }
};

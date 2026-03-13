// ===== GAME FLOW CONTROLLER =====
BR.screens = {
    els: {},

    init() {
        this.els = {
            title: BR.utils.$('#screen-title'),
            game: BR.utils.$('#screen-game'),
            death: BR.utils.$('#screen-death'),
            winOverlay: BR.utils.$('#overlay-win'),
            milestone: BR.utils.$('#milestone-banner'),
        };
    },

    show(name) {
        [this.els.title, this.els.game, this.els.death].forEach(s => s.classList.remove('active'));
        this.els[name].classList.add('active');
    },

    updateHUD() {
        BR.utils.$('#hud-score-val').textContent = BR.state.score;
        BR.utils.$('#hud-round-val').textContent = BR.state.round;
        BR.utils.$('#hud-streak-val').textContent = BR.state.streak;
        BR.utils.$('#hud-best-val').textContent = BR.state.highScore;
    },

    setMessage(text) {
        BR.utils.$('#game-msg').textContent = text;
    },

    // --- GAME START ---
    async startGame() {
        this._typewriterAbort = true;
        BR.audio.ensure();
        BR.state.reset();
        BR.state.gameActive = true;
        BR.state.totalGamesPlayed++;
        this.updateHUD();
        BR.cups.clearMarks();
        BR.cups.resetPositions();

        // Reset all environmental effects
        BR.effects.setDarkness(0);
        BR.effects.setShadowProximity(0);
        BR.effects.stopEyeLoop();
        BR.effects.stopScreenTremor();
        BR.effects.stopBloodPulse();
        BR.effects.hideHorrorHands();
        BR.effects.stopCupShake();

        BR.audio.startAmbient();
        BR.audio.startHeartbeat(60);

        this.show('game');
        await BR.utils.sleep(800);
        this.startRound();
    },

    // --- ROUND START ---
    async startRound() {
        BR.state.phase = 'showing';
        BR.cups.clearMarks();
        BR.cups.resetPositions();

        // Check for milestone
        const milestone = BR.difficulty.getMilestone(BR.state.round);
        if (milestone) {
            await this.showMilestone(milestone);
        }

        // Apply difficulty environment
        const diff = BR.difficulty.compute(BR.state.round);
        BR.difficulty.applyEnvironment(diff.distractionLevel);

        // Place skull randomly
        BR.state.skullPosition = BR.utils.randomInt(0, 2);

        // Show skull position
        this.setMessage("Behold... the skull.");
        await BR.utils.sleep(500);

        // Lift all cups with stagger
        BR.cups.lift(0, 0);
        BR.cups.lift(1, 80);
        BR.cups.lift(2, 160);
        await BR.utils.sleep(400);

        BR.cups.showSkull(BR.state.skullPosition);
        await BR.utils.sleep(1200);

        BR.cups.hideSkull(BR.state.skullPosition);
        await BR.utils.sleep(200);

        // Lower cups with stagger
        BR.cups.lower(0, 0);
        BR.cups.lower(1, 60);
        BR.cups.lower(2, 120);
        await BR.utils.sleep(500);

        // Shuffle message
        this.setMessage(BR.utils.randomFrom(BR.messages.shuffle));

        // Speed up heartbeat
        BR.audio.setHeartbeatBPM(80 + BR.state.round * 2);

        // Perform shuffle
        await BR.shuffle.perform();

        // Enable choosing
        BR.state.phase = 'choosing';
        BR.state.canChoose = true;
        BR.cups.enableChoosing();
        this.setMessage(BR.utils.randomFrom(BR.messages.choose));

        // Heartbeat faster during choosing
        BR.audio.setHeartbeatBPM(100 + BR.state.round * 3);

        // Cup shake at high difficulty
        if (diff.cupShakeIntensity > 0) {
            BR.effects.startCupShake(diff.cupShakeIntensity);
        }

        // Random taunt at high rounds
        if (BR.state.round >= 5 && Math.random() < 0.3) {
            setTimeout(() => {
                if (BR.state.phase === 'choosing') {
                    this.setMessage(BR.utils.randomFrom(BR.messages.taunt));
                }
            }, BR.utils.randomInt(2000, 4000));
        }
    },

    // --- REVEAL ---
    async reveal(chosenIndex) {
        BR.state.phase = 'revealing';
        BR.audio.playReveal();

        await BR.cups.lift(chosenIndex);
        await BR.utils.sleep(500);

        const correct = chosenIndex === BR.state.skullPosition;

        if (correct) {
            BR.cups.showSkull(chosenIndex);
            BR.cups.markCorrect(chosenIndex);
            await this.handleWin();
        } else {
            BR.cups.markWrong(chosenIndex);
            await BR.utils.sleep(600);

            // Show where skull actually was
            await BR.cups.lift(BR.state.skullPosition);
            await BR.utils.sleep(300);
            BR.cups.showSkull(BR.state.skullPosition);

            await this.handleDeath();
        }
    },

    // --- WIN ---
    async handleWin() {
        BR.state.phase = 'winning';
        BR.state.score++;
        BR.state.round++;
        BR.state.streak++;
        if (BR.state.streak > BR.state.bestStreak) {
            BR.state.bestStreak = BR.state.streak;
        }
        this.updateHUD();

        // Score bump animation
        const scoreEl = BR.utils.$('#hud-score-val');
        scoreEl.classList.remove('score-bump');
        void scoreEl.offsetHeight;
        scoreEl.classList.add('score-bump');

        BR.audio.playWin();

        // Choose contextual win message based on streak
        let winMsg;
        const streakMsg = BR.messages.winStreak[BR.state.streak];
        if (streakMsg) {
            winMsg = streakMsg;
        } else {
            winMsg = BR.utils.randomFrom(BR.messages.win);
        }

        BR.utils.$('#win-text').textContent = winMsg;
        this.els.winOverlay.classList.add('active');

        // Show longer for streak milestones
        const displayTime = streakMsg ? 2500 : 1800;
        await BR.utils.sleep(displayTime);
        this.els.winOverlay.classList.remove('active');

        BR.cups.clearMarks();
        await BR.utils.sleep(400);

        await this.startRound();
    },

    // --- DEATH (multi-phase, enhanced horror) ---
    async handleDeath() {
        BR.state.phase = 'dying';
        BR.state.gameActive = false;
        BR.state.totalDeaths++;
        BR.state.streak = 0;

        // Stop environmental effects
        BR.effects.stopScreenTremor();
        BR.effects.stopBloodPulse();
        BR.effects.stopCupShake();

        // PHASE 1: Violent screen corruption + shake
        BR.effects.triggerDeathShake();
        BR.effects.triggerCorruption(600);
        BR.effects.triggerFlash('#cc0000', 400);
        BR.effects.triggerInvertFlash(50);
        await BR.utils.sleep(300);

        // Blood splatters on screen
        for (let i = 0; i < 3; i++) {
            BR.effects.triggerBloodSplatter(
                BR.utils.randomInt(window.innerWidth * 0.2, window.innerWidth * 0.8),
                BR.utils.randomInt(window.innerHeight * 0.2, window.innerHeight * 0.8)
            );
        }
        await BR.utils.sleep(300);

        // PHASE 2: Death sound + heavy blood drips
        BR.audio.playDeath();
        BR.effects.triggerBloodDrips(16);
        BR.audio.stopHeartbeat();
        await BR.utils.sleep(800);

        // Second wave of blood
        BR.effects.triggerBloodDrips(8);
        await BR.utils.sleep(700);

        // PHASE 3: Jumpscare at high rounds (more frequent, scarier)
        if (BR.state.round > 5 && Math.random() < 0.35) {
            if (BR.state.round > 10) {
                BR.effects.triggerHeavyJumpscare();
                BR.audio.playJumpscare();
            } else {
                BR.effects.triggerJumpscare();
                BR.audio.playJumpscare();
            }
            await BR.utils.sleep(300);
        }

        // Final glitch burst
        BR.effects.triggerGlitch(200);
        await BR.utils.sleep(200);

        // Update high score
        const isNew = BR.state.score > BR.state.highScore;
        if (isNew) {
            BR.state.highScore = BR.state.score;
        }
        BR.state.save();

        // Stop ambient
        BR.audio.stopAmbient();
        BR.effects.hideHorrorHands();

        // Transition to death screen
        this.show('death');
        BR.utils.$('#death-score').textContent = BR.state.score;
        BR.utils.$('#death-highscore-badge').classList.toggle('hidden', !isNew);

        // Show contextual death quote based on how far the player got
        let deathQuote;
        if (BR.state.score <= 2) {
            deathQuote = BR.utils.randomFrom(BR.messages.deathQuote.early);
        } else if (BR.state.score <= 8) {
            deathQuote = BR.utils.randomFrom(BR.messages.deathQuote.mid);
        } else {
            deathQuote = BR.utils.randomFrom(BR.messages.deathQuote.late);
        }
        BR.utils.$('#death-quote').textContent = '"' + deathQuote + '"';

        // Typewriter death narration (gruesome description)
        await this.typewriter(
            BR.utils.$('#death-narration'),
            BR.utils.randomFrom(BR.messages.death),
            28
        );

        // Allow restart now that death sequence is complete
        BR.state.phase = 'dead';
    },

    // --- MILESTONE BANNER ---
    async showMilestone(text) {
        const banner = this.els.milestone;
        BR.utils.$('#milestone-text').textContent = text;
        banner.classList.remove('hidden');
        banner.classList.add('active');
        BR.audio.playMilestone();

        BR.effects.triggerGlitch(200);

        await BR.utils.sleep(2500);
        banner.classList.remove('active');
        await BR.utils.sleep(500);
        banner.classList.add('hidden');
    },

    // --- TYPEWRITER ---
    async typewriter(element, text, speed) {
        this._typewriterAbort = false;
        element.textContent = '';
        const span = document.createElement('span');
        span.className = 'typewriter-text';
        element.appendChild(span);

        for (let i = 0; i < text.length; i++) {
            if (this._typewriterAbort) return;
            span.textContent += text[i];
            if (i % 3 === 0) BR.audio.playTick();

            // Dramatic pauses at punctuation
            const char = text[i];
            if (char === '.' || char === '!' || char === '?') {
                await BR.utils.sleep(speed * 5);
            } else if (char === ',' || char === ';' || char === ':') {
                await BR.utils.sleep(speed * 3);
            } else if (char === '—' || char === '-') {
                await BR.utils.sleep(speed * 4);
            } else {
                await BR.utils.sleep(speed);
            }
        }
    }
};

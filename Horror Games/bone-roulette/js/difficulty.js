// ===== DIFFICULTY CURVE =====
BR.difficulty = {
    compute(round) {
        const s = BR.state;

        // Shuffle count: logarithmic growth, 5 → ~30
        s.shuffleCount = Math.min(5 + Math.floor(Math.log2(round + 1) * 4), 30);

        // Base shuffle speed: 400ms → floor 100ms
        s.shuffleBaseSpeed = Math.max(400 - round * 18, 100);

        // Feint chance: 0% → 35%
        s.feintChance = Math.min(round * 0.025, 0.35);

        // Speed variation within sequence
        s.speedVariation = Math.min(round * 8, 80);

        // Distraction level: kicks in at round 4
        s.distractionLevel = BR.utils.clamp(Math.floor((round - 3) / 2), 0, 5);

        // Cup shake: kicks in at round 6
        s.cupShakeIntensity = round >= 6 ? Math.min((round - 5) * 0.3, 2.5) : 0;

        return {
            shuffleCount: s.shuffleCount,
            shuffleBaseSpeed: s.shuffleBaseSpeed,
            feintChance: s.feintChance,
            speedVariation: s.speedVariation,
            distractionLevel: s.distractionLevel,
            cupShakeIntensity: s.cupShakeIntensity,
        };
    },

    applyEnvironment(level) {
        BR.effects.setFogIntensity(level);
        BR.effects.setShadowProximity(level);
        BR.effects.setDarkness(level);
        BR.effects.initParticles(20 + level * 10);

        // Eyes in the darkness
        if (level >= 2) {
            BR.effects.startEyeLoop(12000 - level * 1500);
        } else {
            BR.effects.stopEyeLoop();
        }

        // Whispers
        if (level >= 3) {
            BR.audio.startWhispers();
        } else {
            BR.audio.stopWhispers();
        }

        // Blood pulse vignette at higher levels
        if (level >= 3) {
            BR.effects.startBloodPulse();
        } else {
            BR.effects.stopBloodPulse();
        }

        // Screen tremor at very high levels
        if (level >= 4) {
            BR.effects.startScreenTremor();
        } else {
            BR.effects.stopScreenTremor();
        }

        // Horror hands reaching from below
        if (level >= 4) {
            BR.effects.showHorrorHands();
        } else {
            BR.effects.hideHorrorHands();
        }

        // Make shadow figures more aggressive at high levels
        const shadows = BR.utils.$$('.shadow-figure');
        if (level >= 4) {
            shadows.forEach(s => s.classList.add('aggressive'));
        } else {
            shadows.forEach(s => s.classList.remove('aggressive'));
        }

        // Random glitch bursts at very high difficulty
        if (level >= 5 && Math.random() < 0.3) {
            setTimeout(() => {
                if (BR.state.phase === 'shuffling' || BR.state.phase === 'choosing') {
                    BR.effects.triggerGlitch(150);
                }
            }, BR.utils.randomInt(1000, 3000));
        }
    },

    getMilestone(round) {
        return BR.messages.milestone[round] || null;
    }
};

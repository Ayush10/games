// ===== SHUFFLE CHOREOGRAPHY ENGINE =====
BR.shuffle = {
    swap(a, b) {
        const temp = BR.state.cupPositions[a];
        BR.state.cupPositions[a] = BR.state.cupPositions[b];
        BR.state.cupPositions[b] = temp;
    },

    applyPositions(speed) {
        const wrappers = BR.cups.elements.map(c => c.wrapper);
        const baseWidth = wrappers[0].offsetWidth;
        const row = document.getElementById('cups-row');
        const gap = parseInt(getComputedStyle(row).gap) || 40;
        const step = baseWidth + gap;

        wrappers.forEach((wrapper, idx) => {
            const visualSlot = BR.state.cupPositions[idx];
            const offset = (visualSlot - idx) * step;
            wrapper.style.transition = `transform ${speed * 0.85}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`;
            wrapper.style.transform = `translateX(${offset}px)`;
        });
    },

    generateSequence(count, feintChance) {
        const moves = [];
        let lastPair = null;

        for (let i = 0; i < count; i++) {
            const roll = Math.random();

            if (roll < feintChance) {
                let a, b;
                do {
                    a = BR.utils.randomInt(0, 2);
                    do { b = BR.utils.randomInt(0, 2); } while (b === a);
                } while (lastPair && a === lastPair[0] && b === lastPair[1]);

                moves.push({ type: 'feint', cups: [a, b] });
                lastPair = null;
            } else {
                let a, b;
                do {
                    a = BR.utils.randomInt(0, 2);
                    do { b = BR.utils.randomInt(0, 2); } while (b === a);
                } while (lastPair && a === lastPair[0] && b === lastPair[1]);

                moves.push({ type: 'swap', cups: [a, b] });
                lastPair = [a, b];
            }
        }

        // Inject tempo changes
        for (let i = 0; i < moves.length; i++) {
            if (i > 0 && i % BR.utils.randomInt(3, 5) === 0) {
                moves[i].tempo = Math.random() > 0.5 ? 'rush' : 'pause';
            } else {
                moves[i].tempo = 'normal';
            }
        }

        return moves;
    },

    async executeFeint(a, b, speed) {
        const wrappers = BR.cups.elements.map(c => c.wrapper);
        const baseWidth = wrappers[0].offsetWidth;
        const row = document.getElementById('cups-row');
        const gap = parseInt(getComputedStyle(row).gap) || 40;
        const step = baseWidth + gap;
        const halfStep = step * 0.35;

        // Move cups partially
        wrappers.forEach((wrapper, idx) => {
            const visualSlot = BR.state.cupPositions[idx];
            const currentOffset = (visualSlot - idx) * step;
            let feintOffset = 0;

            if (idx === a) {
                feintOffset = (BR.state.cupPositions[b] > BR.state.cupPositions[a] ? 1 : -1) * halfStep;
            }
            if (idx === b) {
                feintOffset = (BR.state.cupPositions[a] > BR.state.cupPositions[b] ? 1 : -1) * halfStep;
            }

            wrapper.style.transition = `transform ${speed * 0.4}ms ease-out`;
            wrapper.style.transform = `translateX(${currentOffset + feintOffset}px)`;
        });

        BR.audio.playFeint();
        await BR.utils.sleep(speed * 0.42);

        // Snap back
        this.applyPositions(speed * 0.35);
        await BR.utils.sleep(speed * 0.42);
    },

    async perform() {
        BR.state.phase = 'shuffling';
        const diff = BR.difficulty.compute(BR.state.round);
        const sequence = this.generateSequence(diff.shuffleCount, diff.feintChance);

        for (let i = 0; i < sequence.length; i++) {
            const move = sequence[i];

            let speed = diff.shuffleBaseSpeed;
            if (move.tempo === 'rush') speed *= 0.6;
            if (move.tempo === 'pause') speed *= 1.4;
            speed += (Math.random() - 0.5) * diff.speedVariation;
            speed = BR.utils.clamp(speed, 80, 500);

            if (move.type === 'feint') {
                await this.executeFeint(move.cups[0], move.cups[1], speed);
            } else {
                this.swap(move.cups[0], move.cups[1]);
                this.applyPositions(speed);
                BR.audio.playShuffle();
                await BR.utils.sleep(speed);
            }
        }

        await BR.utils.sleep(200);
    }
};

// ===== CUP RENDERING & INTERACTION =====
BR.cups = {
    elements: [],

    init() {
        this.elements = [0, 1, 2].map(i => ({
            wrapper: document.querySelector(`.cup-wrapper[data-cup="${i}"]`),
            cup: document.getElementById(`cup-${i}`),
            ball: document.getElementById(`ball-${i}`),
            shadow: document.querySelector(`.cup-wrapper[data-cup="${i}"] .cup-shadow-ground`),
        }));
    },

    async lift(index, delay) {
        if (delay) await BR.utils.sleep(delay);
        this.elements[index].cup.classList.add('lifted');
    },

    async lower(index, delay) {
        if (delay) await BR.utils.sleep(delay);
        this.elements[index].cup.classList.remove('lifted');
    },

    showSkull(index) {
        this.elements[index].ball.classList.add('visible');
        // Skull reveal bounce
        const skull = this.elements[index].ball.querySelector('.skull-art');
        if (skull) {
            skull.style.animation = 'skull-reveal 0.5s ease-out both';
            setTimeout(() => {
                skull.style.animation = 'skull-bob 2s ease-in-out infinite, skull-glow 3s ease-in-out infinite';
            }, 500);
        }
    },

    hideSkull(index) {
        this.elements[index].ball.classList.remove('visible');
    },

    enableChoosing() {
        this.elements.forEach(el => el.wrapper.classList.add('clickable'));
    },

    disableChoosing() {
        this.elements.forEach(el => el.wrapper.classList.remove('clickable'));
    },

    markCorrect(index) {
        this.elements[index].wrapper.classList.add('correct');
    },

    markWrong(index) {
        this.elements[index].wrapper.classList.add('wrong');
    },

    clearMarks() {
        this.elements.forEach(el => {
            el.wrapper.classList.remove('correct', 'wrong', 'clickable');
            el.cup.classList.remove('lifted');
            el.ball.classList.remove('visible');
            el.wrapper.style.transform = '';
        });
    },

    resetPositions() {
        BR.state.cupPositions = [0, 1, 2];
        this.elements.forEach((el, i) => {
            el.wrapper.style.transition = 'none';
            el.wrapper.style.transform = '';
            // Cup entrance animation
            el.wrapper.classList.remove('cup-entrance');
            void el.wrapper.offsetHeight;
            el.wrapper.classList.add('cup-entrance');
        });
        // Force reflow
        void this.elements[0].wrapper.offsetHeight;
    },

    onCupClick(index) {
        if (!BR.state.canChoose || BR.state.phase !== 'choosing') return;
        BR.state.canChoose = false;
        this.disableChoosing();
        BR.effects.stopCupShake();
        BR.screens.reveal(index);
    }
};

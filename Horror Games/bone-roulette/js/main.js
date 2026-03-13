// ===== ENTRY POINT =====
(function () {
    'use strict';

    // Initialize modules
    BR.state.load();
    BR.cups.init();
    BR.screens.init();
    BR.effects.initFog();
    BR.effects.initShadows();
    BR.effects.initParticles(20);

    // Update HUD with loaded high score
    BR.screens.updateHUD();

    // --- EVENT LISTENERS ---

    // Start button
    BR.utils.$('#btn-start').addEventListener('click', () => BR.screens.startGame());

    // Retry button (only active when death sequence is complete)
    BR.utils.$('#btn-retry').addEventListener('click', () => {
        if (BR.state.phase === 'dead' || BR.state.phase === 'dying') BR.screens.startGame();
    });

    // Cup clicks
    BR.cups.elements.forEach((cupObj, index) => {
        cupObj.wrapper.addEventListener('click', () => BR.cups.onCupClick(index));
    });

    // Keyboard support
    document.addEventListener('keydown', (e) => {
        if (['1', '2', '3'].includes(e.key)) {
            const visualSlot = parseInt(e.key) - 1;
            const cupIndex = BR.state.cupPositions.indexOf(visualSlot);
            if (cupIndex !== -1) BR.cups.onCupClick(cupIndex);
        }

        if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            if (BR.state.phase === 'title') {
                BR.screens.startGame();
            } else if (BR.state.phase === 'dead') {
                BR.screens.startGame();
            }
        }
    });

    // Prevent context menu
    document.addEventListener('contextmenu', e => e.preventDefault());

    // Tab visibility handling
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            if (BR.audio.ctx) BR.audio.ctx.suspend();
        } else {
            if (BR.audio.ctx && BR.state.gameActive) BR.audio.ctx.resume();
        }
    });

    // Resize handler for fog canvas
    window.addEventListener('resize', () => BR.effects.handleResize());
})();

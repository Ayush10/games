// ===== VISUAL EFFECTS CONTROLLER =====
BR.effects = {
    fogCanvas: null,
    fogCtx: null,
    fogClouds: [],
    fogRAF: null,

    eyeInterval: null,
    cupShakeRAF: null,

    // --- FOG SYSTEM ---
    initFog() {
        this.fogCanvas = BR.utils.$('#fog-canvas');
        if (!this.fogCanvas) return;
        this.fogCtx = this.fogCanvas.getContext('2d');
        this.fogCanvas.width = window.innerWidth;
        this.fogCanvas.height = window.innerHeight;

        this.fogClouds = [];
        for (let i = 0; i < 6; i++) {
            this.fogClouds.push({
                x: Math.random() * this.fogCanvas.width,
                y: Math.random() * this.fogCanvas.height,
                radius: BR.utils.randomFloat(100, 300),
                speedX: BR.utils.randomFloat(-0.3, 0.3),
                speedY: BR.utils.randomFloat(-0.1, 0.1),
                opacity: BR.utils.randomFloat(0.02, 0.06),
            });
        }

        this._renderFog();
    },

    _renderFog() {
        if (!this.fogCtx) return;
        const ctx = this.fogCtx;
        const w = this.fogCanvas.width;
        const h = this.fogCanvas.height;

        ctx.clearRect(0, 0, w, h);

        this.fogClouds.forEach(cloud => {
            cloud.x += cloud.speedX;
            cloud.y += cloud.speedY;

            // Wrap
            if (cloud.x > w + cloud.radius) cloud.x = -cloud.radius;
            if (cloud.x < -cloud.radius) cloud.x = w + cloud.radius;
            if (cloud.y > h + cloud.radius) cloud.y = -cloud.radius;
            if (cloud.y < -cloud.radius) cloud.y = h + cloud.radius;

            const grad = ctx.createRadialGradient(cloud.x, cloud.y, 0, cloud.x, cloud.y, cloud.radius);
            grad.addColorStop(0, `rgba(120, 120, 140, ${cloud.opacity})`);
            grad.addColorStop(1, 'rgba(120, 120, 140, 0)');

            ctx.fillStyle = grad;
            ctx.fillRect(cloud.x - cloud.radius, cloud.y - cloud.radius, cloud.radius * 2, cloud.radius * 2);
        });

        this.fogRAF = requestAnimationFrame(() => this._renderFog());
    },

    setFogIntensity(level) {
        if (!this.fogCanvas) return;
        this.fogCanvas.style.opacity = 0.15 + level * 0.06;
    },

    // --- SHADOW FIGURES ---
    initShadows() {
        // Already in HTML, just ensure initial state
        const shadows = BR.utils.$$('.shadow-figure');
        shadows.forEach(s => {
            s.style.opacity = '0.3';
        });
    },

    setShadowProximity(level) {
        const left = BR.utils.$('.shadow-left');
        const right = BR.utils.$('.shadow-right');
        if (!left || !right) return;

        const offset = level * 15;
        const opacity = 0.3 + level * 0.08;
        left.style.transform = `translateX(${offset}px)`;
        left.style.opacity = opacity;
        right.style.transform = `translateX(-${offset}px)`;
        right.style.opacity = opacity;
    },

    // --- WATCHING EYES ---
    spawnEyes() {
        const container = BR.utils.$('#watching-eyes');
        if (!container) return;

        const pair = BR.utils.createElement('div', 'eye-pair');
        pair.appendChild(BR.utils.createElement('div', 'eye-dot'));
        pair.appendChild(BR.utils.createElement('div', 'eye-dot'));

        // Position at edges
        const side = Math.random() > 0.5;
        pair.style.left = side ? BR.utils.randomInt(5, 15) + '%' : BR.utils.randomInt(80, 92) + '%';
        pair.style.top = BR.utils.randomInt(10, 80) + '%';

        const duration = BR.utils.randomFloat(4, 7);
        pair.style.animationDuration = duration + 's';

        container.appendChild(pair);
        setTimeout(() => pair.remove(), duration * 1000 + 100);
    },

    startEyeLoop(interval) {
        this.stopEyeLoop();
        this.spawnEyes();
        this.eyeInterval = setInterval(() => this.spawnEyes(), interval);
    },

    stopEyeLoop() {
        if (this.eyeInterval) {
            clearInterval(this.eyeInterval);
            this.eyeInterval = null;
        }
    },

    // --- PARTICLES ---
    initParticles(count) {
        const container = BR.utils.$('#particles');
        if (!container) return;
        container.innerHTML = '';

        for (let i = 0; i < count; i++) {
            const p = BR.utils.createElement('div', 'particle');
            p.style.left = Math.random() * 100 + '%';
            const size = BR.utils.randomFloat(2, 5);
            p.style.width = size + 'px';
            p.style.height = size + 'px';
            p.style.animationDuration = BR.utils.randomFloat(6, 14) + 's';
            p.style.animationDelay = BR.utils.randomFloat(0, 10) + 's';
            container.appendChild(p);
        }
    },

    // --- GLITCH ---
    triggerGlitch(duration) {
        const overlay = BR.utils.$('#glitch-overlay');
        if (!overlay) return;
        overlay.classList.add('active');
        setTimeout(() => overlay.classList.remove('active'), duration);
    },

    // --- SCREEN FLASH ---
    triggerFlash(color, duration) {
        const flash = BR.utils.createElement('div', 'screen-flash');
        flash.style.background = color;
        document.body.appendChild(flash);
        setTimeout(() => flash.remove(), duration || 400);
    },

    // --- BLOOD DRIPS ---
    triggerBloodDrips(count) {
        const container = BR.utils.$('#blood-container');
        if (!container) return;

        for (let i = 0; i < count; i++) {
            const drip = BR.utils.createElement('div', 'blood-drip');
            drip.style.left = Math.random() * 100 + '%';
            drip.style.width = BR.utils.randomInt(4, 12) + 'px';
            drip.style.animationDelay = BR.utils.randomFloat(0, 0.6) + 's';
            drip.style.animationDuration = BR.utils.randomFloat(1.8, 3) + 's';
            container.appendChild(drip);
            setTimeout(() => drip.remove(), 3500);
        }
    },

    // --- JUMPSCARE ---
    triggerJumpscare() {
        const container = BR.utils.$('#jumpscare-container');
        if (!container) return;

        // Create a CSS-drawn face
        const face = BR.utils.createElement('div', 'jumpscare-face');
        face.style.cssText = `
            width: 50vmin;
            height: 50vmin;
            background: radial-gradient(circle at 30% 35%, #fff 3px, transparent 4px),
                        radial-gradient(circle at 70% 35%, #fff 3px, transparent 4px),
                        radial-gradient(ellipse at 50% 70%, #000 15px, transparent 16px),
                        radial-gradient(circle, #1a0505 40%, transparent 70%);
            border-radius: 45%;
            filter: contrast(2) brightness(0.8);
            opacity: 0;
        `;

        container.appendChild(face);
        requestAnimationFrame(() => {
            face.style.opacity = '1';
            face.style.transition = 'opacity 0.03s';
        });

        setTimeout(() => {
            face.style.opacity = '0';
            setTimeout(() => face.remove(), 100);
        }, 150);
    },

    // --- SCREEN CORRUPTION ---
    triggerCorruption(duration) {
        document.body.classList.add('corrupted');
        this.triggerGlitch(duration);
        setTimeout(() => document.body.classList.remove('corrupted'), duration);
    },

    // --- DEATH SHAKE (heavy) ---
    triggerDeathShake() {
        document.body.classList.add('death-shake');
        setTimeout(() => document.body.classList.remove('death-shake'), 800);
    },

    // --- SCREEN TREMOR (persistent at high rounds) ---
    startScreenTremor() {
        document.body.classList.add('screen-tremor');
    },

    stopScreenTremor() {
        document.body.classList.remove('screen-tremor');
    },

    // --- BLOOD PULSE (red vignette throb) ---
    startBloodPulse() {
        const overlay = BR.utils.$('#blood-pulse-overlay');
        if (overlay) overlay.classList.add('active');
    },

    stopBloodPulse() {
        const overlay = BR.utils.$('#blood-pulse-overlay');
        if (overlay) overlay.classList.remove('active');
    },

    // --- INVERT FLASH (horror jumpscare flash) ---
    triggerInvertFlash(duration) {
        const el = BR.utils.$('#invert-flash');
        if (!el) return;
        el.classList.add('active');
        setTimeout(() => el.classList.remove('active'), duration || 80);
    },

    // --- HORROR HANDS ---
    showHorrorHands() {
        const left = BR.utils.$('#horror-hand-left');
        const right = BR.utils.$('#horror-hand-right');
        if (left) left.classList.add('visible');
        if (right) right.classList.add('visible');
    },

    hideHorrorHands() {
        const left = BR.utils.$('#horror-hand-left');
        const right = BR.utils.$('#horror-hand-right');
        if (left) left.classList.remove('visible');
        if (right) right.classList.remove('visible');
    },

    // --- BLOOD SPLATTERS ---
    triggerBloodSplatter(x, y) {
        const container = BR.utils.$('#blood-container');
        if (!container) return;

        const splatter = BR.utils.createElement('div', 'blood-splatter');
        splatter.style.left = x + 'px';
        splatter.style.top = y + 'px';

        for (let i = 0; i < BR.utils.randomInt(5, 12); i++) {
            const dot = BR.utils.createElement('div', 'blood-splatter-dot');
            const angle = Math.random() * Math.PI * 2;
            const dist = BR.utils.randomInt(10, 60);
            const size = BR.utils.randomInt(3, 12);
            dot.style.width = size + 'px';
            dot.style.height = size + 'px';
            dot.style.left = Math.cos(angle) * dist + 'px';
            dot.style.top = Math.sin(angle) * dist + 'px';
            dot.style.opacity = BR.utils.randomFloat(0.5, 1);
            splatter.appendChild(dot);
        }

        container.appendChild(splatter);
        setTimeout(() => splatter.remove(), 2000);
    },

    // --- ENHANCED JUMPSCARE (bigger, scarier) ---
    triggerHeavyJumpscare() {
        const container = BR.utils.$('#jumpscare-container');
        if (!container) return;

        // Heavy screen shake first
        this.triggerDeathShake();
        this.triggerInvertFlash(60);

        // Massive horror face
        const face = BR.utils.createElement('div', 'jumpscare-face');
        face.style.cssText = `
            width: 70vmin;
            height: 70vmin;
            background:
                radial-gradient(circle at 30% 28%, #fff 5px, transparent 6px),
                radial-gradient(circle at 70% 28%, #fff 5px, transparent 6px),
                radial-gradient(circle at 30% 28%, #c00 8px, transparent 12px),
                radial-gradient(circle at 70% 28%, #c00 8px, transparent 12px),
                radial-gradient(circle at 50% 42%, #0a0000 5px, transparent 6px),
                radial-gradient(ellipse at 50% 65%, #0a0000 25px, transparent 26px),
                linear-gradient(to bottom, transparent 60%, #300 62%, transparent 64%),
                linear-gradient(to bottom, transparent 66%, #300 68%, transparent 70%),
                linear-gradient(to bottom, transparent 72%, #300 74%, transparent 76%),
                radial-gradient(circle, #1a0505 42%, #0a0000 60%, transparent 72%);
            border-radius: 42%;
            filter: contrast(2.5) brightness(0.6) saturate(1.5);
            box-shadow: 0 0 80px rgba(139, 0, 0, 0.6), 0 0 150px rgba(139, 0, 0, 0.3);
            opacity: 0;
        `;

        container.appendChild(face);

        // Flash white, then show face
        this.triggerFlash('white', 80);
        setTimeout(() => {
            face.style.opacity = '1';
            face.style.transition = 'opacity 0.02s';
        }, 30);

        setTimeout(() => {
            face.style.opacity = '0';
            face.style.transition = 'opacity 0.1s';
            setTimeout(() => face.remove(), 150);
        }, 200);
    },

    // --- CUP SHAKE ---
    startCupShake(intensity) {
        this.stopCupShake();
        const wrappers = BR.utils.$$('.cup-wrapper.clickable');

        const shake = () => {
            wrappers.forEach(w => {
                const x = (Math.random() - 0.5) * intensity;
                const y = (Math.random() - 0.5) * intensity * 0.5;
                const currentTransform = w.style.transform || '';
                // Only apply shake offset, preserve translateX from cup position
                const match = currentTransform.match(/translateX\([^)]+\)/);
                const base = match ? match[0] : '';
                w.style.transform = `${base} translate(${x}px, ${y}px)`;
            });
            this.cupShakeRAF = requestAnimationFrame(shake);
        };
        shake();
    },

    stopCupShake() {
        if (this.cupShakeRAF) {
            cancelAnimationFrame(this.cupShakeRAF);
            this.cupShakeRAF = null;
        }
    },

    // --- SCREEN DARKEN ---
    setDarkness(level) {
        const vignette = BR.utils.$('#vignette');
        if (!vignette) return;
        // Remove existing level classes
        for (let i = 1; i <= 5; i++) {
            vignette.classList.remove('vignette-level-' + i);
        }
        if (level > 0 && level <= 5) {
            vignette.classList.add('vignette-level-' + level);
        }
    },

    // --- CLEANUP ---
    destroyAll() {
        if (this.fogRAF) cancelAnimationFrame(this.fogRAF);
        this.stopEyeLoop();
        this.stopCupShake();
        this.setDarkness(0);
    },

    // --- RESIZE ---
    handleResize() {
        if (this.fogCanvas) {
            this.fogCanvas.width = window.innerWidth;
            this.fogCanvas.height = window.innerHeight;
        }
    }
};

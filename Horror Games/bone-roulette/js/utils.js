// ===== UTILITIES =====
window.BR = window.BR || {};

BR.utils = {
    $(sel) { return document.querySelector(sel); },
    $$(sel) { return document.querySelectorAll(sel); },

    sleep(ms) { return new Promise(r => setTimeout(r, ms)); },

    randomFrom(arr) { return arr[Math.floor(Math.random() * arr.length)]; },

    randomInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; },

    randomFloat(min, max) { return Math.random() * (max - min) + min; },

    lerp(a, b, t) { return a + (b - a) * t; },

    clamp(val, min, max) { return Math.max(min, Math.min(max, val)); },

    easeOutCubic(t) { return 1 - Math.pow(1 - t, 3); },

    easeInOutQuad(t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; },

    easeOutBack(t) {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },

    createElement(tag, classes, attrs) {
        const el = document.createElement(tag);
        if (classes) el.className = classes;
        if (attrs) Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
        return el;
    }
};

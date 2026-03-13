// ===== WEB AUDIO ENGINE =====
BR.audio = {
    ctx: null,
    masterGain: null,
    ambientGain: null,
    sfxGain: null,
    ambientNodes: [],
    heartbeatTimer: null,
    heartbeatBPM: 60,
    whisperTimer: null,

    init() {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new Ctx();

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.8;
        this.masterGain.connect(this.ctx.destination);

        this.ambientGain = this.ctx.createGain();
        this.ambientGain.gain.value = 0.5;
        this.ambientGain.connect(this.masterGain);

        this.sfxGain = this.ctx.createGain();
        this.sfxGain.gain.value = 1.0;
        this.sfxGain.connect(this.masterGain);
    },

    ensure() {
        if (!this.ctx) this.init();
        if (this.ctx.state === 'suspended') this.ctx.resume();
    },

    // --- AMBIENT SOUNDSCAPE ---
    startAmbient() {
        this.ensure();
        this.stopAmbient();

        // Layer 1: Low drone (sawtooth 55Hz)
        const osc1 = this.ctx.createOscillator();
        const gain1 = this.ctx.createGain();
        const filter1 = this.ctx.createBiquadFilter();
        osc1.type = 'sawtooth';
        osc1.frequency.value = 55;
        filter1.type = 'lowpass';
        filter1.frequency.value = 150;
        gain1.gain.value = 0.03;
        osc1.connect(filter1);
        filter1.connect(gain1);
        gain1.connect(this.ambientGain);
        osc1.start();
        this.ambientNodes.push({ osc: osc1, gain: gain1 });

        // Layer 2: Fifth harmonic with LFO
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        const lfo = this.ctx.createOscillator();
        const lfoGain = this.ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.value = 82.5;
        lfo.type = 'sine';
        lfo.frequency.value = 0.3;
        lfoGain.gain.value = 2;
        lfo.connect(lfoGain);
        lfoGain.connect(osc2.frequency);
        gain2.gain.value = 0.02;
        osc2.connect(gain2);
        gain2.connect(this.ambientGain);
        osc2.start();
        lfo.start();
        this.ambientNodes.push({ osc: osc2, gain: gain2, extra: [lfo] });

        // Layer 3: Filtered noise for texture
        const bufferSize = this.ctx.sampleRate * 2;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;
        noise.loop = true;
        const noiseFilter = this.ctx.createBiquadFilter();
        noiseFilter.type = 'bandpass';
        noiseFilter.frequency.value = 200;
        noiseFilter.Q.value = 0.5;
        const noiseGain = this.ctx.createGain();
        noiseGain.gain.value = 0.008;
        noise.connect(noiseFilter);
        noiseFilter.connect(noiseGain);
        noiseGain.connect(this.ambientGain);
        noise.start();
        this.ambientNodes.push({ osc: noise, gain: noiseGain });
    },

    stopAmbient() {
        this.ambientNodes.forEach(node => {
            try {
                node.gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 1);
                setTimeout(() => {
                    try { node.osc.stop(); } catch (e) {}
                    if (node.extra) node.extra.forEach(n => { try { n.stop(); } catch (e) {} });
                }, 1200);
            } catch (e) {}
        });
        this.ambientNodes = [];
        this.stopHeartbeat();
        this.stopWhispers();
    },

    // --- HEARTBEAT ---
    _playBeat() {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;

        // First thud
        const osc1 = this.ctx.createOscillator();
        const g1 = this.ctx.createGain();
        osc1.type = 'sine';
        osc1.frequency.value = 60;
        g1.gain.setValueAtTime(0.2, t);
        g1.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
        osc1.connect(g1);
        g1.connect(this.sfxGain);
        osc1.start(t);
        osc1.stop(t + 0.08);

        // Second thud (slightly quieter)
        const osc2 = this.ctx.createOscillator();
        const g2 = this.ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.value = 55;
        g2.gain.setValueAtTime(0.15, t + 0.12);
        g2.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
        osc2.connect(g2);
        g2.connect(this.sfxGain);
        osc2.start(t + 0.12);
        osc2.stop(t + 0.2);
    },

    startHeartbeat(bpm) {
        this.stopHeartbeat();
        this.heartbeatBPM = bpm;
        const interval = 60000 / bpm;
        this._playBeat();
        this.heartbeatTimer = setInterval(() => this._playBeat(), interval);
    },

    setHeartbeatBPM(bpm) {
        if (this.heartbeatTimer) {
            this.startHeartbeat(bpm);
        }
    },

    stopHeartbeat() {
        if (this.heartbeatTimer) {
            clearInterval(this.heartbeatTimer);
            this.heartbeatTimer = null;
        }
    },

    // --- WHISPERS ---
    _playWhisper() {
        if (!this.ctx) return;
        const t = this.ctx.currentTime;
        const duration = BR.utils.randomFloat(0.2, 0.4);

        const bufferSize = Math.floor(this.ctx.sampleRate * duration);
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.6));
        }

        const src = this.ctx.createBufferSource();
        src.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(2000, t);
        filter.frequency.exponentialRampToValueAtTime(800, t + duration);
        filter.Q.value = 3;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.04, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

        const panner = this.ctx.createStereoPanner();
        panner.pan.value = BR.utils.randomFloat(-0.8, 0.8);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(panner);
        panner.connect(this.ambientGain);
        src.start(t);
    },

    startWhispers() {
        this.stopWhispers();
        const scheduleNext = () => {
            this.whisperTimer = setTimeout(() => {
                this._playWhisper();
                scheduleNext();
            }, BR.utils.randomInt(6000, 14000));
        };
        scheduleNext();
    },

    stopWhispers() {
        if (this.whisperTimer) {
            clearTimeout(this.whisperTimer);
            this.whisperTimer = null;
        }
    },

    // --- SFX ---
    playShuffle() {
        this.ensure();
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(220, t);
        osc.frequency.exponentialRampToValueAtTime(80, t + 0.12);
        gain.gain.setValueAtTime(0.15, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.12);
    },

    playFeint() {
        this.ensure();
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(180, t);
        osc.frequency.exponentialRampToValueAtTime(120, t + 0.06);
        gain.gain.setValueAtTime(0.08, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.06);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.06);
    },

    playReveal() {
        this.ensure();
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300, t);
        osc.frequency.exponentialRampToValueAtTime(600, t + 0.3);
        gain.gain.setValueAtTime(0.18, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.3);
    },

    playWin() {
        this.ensure();
        const t = this.ctx.currentTime;
        // Minor-key arpeggio: E4, G4, B4, E5
        const notes = [329.63, 392.00, 493.88, 659.25];
        notes.forEach((freq, i) => {
            const osc = this.ctx.createOscillator();
            const osc2 = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.value = freq;
            osc2.type = 'triangle';
            osc2.frequency.value = freq * 1.003; // slight detune for eeriness
            const start = t + i * 0.12;
            gain.gain.setValueAtTime(0.12, start);
            gain.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
            osc.connect(gain);
            osc2.connect(gain);
            gain.connect(this.sfxGain);
            osc.start(start);
            osc.stop(start + 0.2);
            osc2.start(start);
            osc2.stop(start + 0.2);
        });
    },

    playDeath() {
        this.ensure();
        const t = this.ctx.currentTime;

        // Phase 1: Sharp noise burst + screech
        const screech = this.ctx.createOscillator();
        const screechGain = this.ctx.createGain();
        screech.type = 'square';
        screech.frequency.setValueAtTime(900, t);
        screech.frequency.exponentialRampToValueAtTime(100, t + 0.8);
        screechGain.gain.setValueAtTime(0.18, t);
        screechGain.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
        screech.connect(screechGain);
        screechGain.connect(this.sfxGain);
        screech.start(t);
        screech.stop(t + 0.8);

        // Noise burst
        const noiseLen = Math.floor(this.ctx.sampleRate * 0.5);
        const noiseBuf = this.ctx.createBuffer(1, noiseLen, this.ctx.sampleRate);
        const noiseData = noiseBuf.getChannelData(0);
        for (let i = 0; i < noiseLen; i++) {
            noiseData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (noiseLen * 0.25));
        }
        const noiseSrc = this.ctx.createBufferSource();
        noiseSrc.buffer = noiseBuf;
        const noiseGain = this.ctx.createGain();
        noiseGain.gain.setValueAtTime(0.25, t);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
        noiseSrc.connect(noiseGain);
        noiseGain.connect(this.sfxGain);
        noiseSrc.start(t);

        // Phase 2: Deep rumble with distortion
        const rumble = this.ctx.createOscillator();
        const rumbleGain = this.ctx.createGain();
        const distortion = this.ctx.createWaveShaper();
        const curve = new Float32Array(256);
        for (let i = 0; i < 256; i++) {
            const x = (i / 128) - 1;
            curve[i] = (Math.PI + 200) * x / (Math.PI + 200 * Math.abs(x));
        }
        distortion.curve = curve;
        rumble.type = 'sawtooth';
        rumble.frequency.setValueAtTime(80, t + 0.2);
        rumble.frequency.exponentialRampToValueAtTime(25, t + 2.5);
        rumbleGain.gain.setValueAtTime(0.35, t + 0.2);
        rumbleGain.gain.exponentialRampToValueAtTime(0.001, t + 2.5);
        rumble.connect(distortion);
        distortion.connect(rumbleGain);
        rumbleGain.connect(this.sfxGain);
        rumble.start(t + 0.2);
        rumble.stop(t + 2.5);

        // Phase 3: Reverberant decay
        const decayLen = Math.floor(this.ctx.sampleRate * 1.5);
        const decayBuf = this.ctx.createBuffer(1, decayLen, this.ctx.sampleRate);
        const decayData = decayBuf.getChannelData(0);
        for (let i = 0; i < decayLen; i++) {
            decayData[i] = (Math.random() * 2 - 1) * Math.exp(-i / (decayLen * 0.4));
        }
        const decaySrc = this.ctx.createBufferSource();
        decaySrc.buffer = decayBuf;
        const decayFilter = this.ctx.createBiquadFilter();
        decayFilter.type = 'lowpass';
        decayFilter.frequency.value = 400;
        const decayGain = this.ctx.createGain();
        decayGain.gain.setValueAtTime(0.08, t + 1);
        decayGain.gain.exponentialRampToValueAtTime(0.001, t + 3);
        decaySrc.connect(decayFilter);
        decayFilter.connect(decayGain);
        decayGain.connect(this.sfxGain);
        decaySrc.start(t + 1);
    },

    playTick() {
        this.ensure();
        const t = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 1000;
        gain.gain.setValueAtTime(0.08, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 0.04);
    },

    playMilestone() {
        this.ensure();
        const t = this.ctx.currentTime;

        // Deep bell toll
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(110, t);
        osc.frequency.exponentialRampToValueAtTime(100, t + 2);
        gain.gain.setValueAtTime(0.3, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 2);
        osc.connect(gain);
        gain.connect(this.sfxGain);
        osc.start(t);
        osc.stop(t + 2);

        // Overtone
        const osc2 = this.ctx.createOscillator();
        const gain2 = this.ctx.createGain();
        osc2.type = 'sine';
        osc2.frequency.value = 220;
        gain2.gain.setValueAtTime(0.12, t);
        gain2.gain.exponentialRampToValueAtTime(0.001, t + 1.2);
        osc2.connect(gain2);
        gain2.connect(this.sfxGain);
        osc2.start(t);
        osc2.stop(t + 1.2);
    },

    playJumpscare() {
        this.ensure();
        const t = this.ctx.currentTime;

        // Sharp white noise burst
        const len = Math.floor(this.ctx.sampleRate * 0.15);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
            d[i] = (Math.random() * 2 - 1);
        }
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.5, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
        src.connect(gain);
        gain.connect(this.sfxGain);
        src.start(t);

        // Dissonant chord
        [800, 850, 1200].forEach(freq => {
            const osc = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            osc.type = 'square';
            osc.frequency.value = freq;
            g.gain.setValueAtTime(0.15, t);
            g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
            osc.connect(g);
            g.connect(this.sfxGain);
            osc.start(t);
            osc.stop(t + 0.12);
        });
    },

    playCreak() {
        this.ensure();
        const t = this.ctx.currentTime;
        const duration = BR.utils.randomFloat(0.3, 0.6);

        const len = Math.floor(this.ctx.sampleRate * duration);
        const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
            d[i] = Math.random() * 2 - 1;
        }

        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(400, t);
        filter.frequency.exponentialRampToValueAtTime(800, t + duration * 0.5);
        filter.frequency.exponentialRampToValueAtTime(300, t + duration);
        filter.Q.value = 15;

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.03, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + duration);

        src.connect(filter);
        filter.connect(gain);
        gain.connect(this.ambientGain);
        src.start(t);
    },
};

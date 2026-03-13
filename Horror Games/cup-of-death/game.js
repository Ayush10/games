// ===== CUP OF DEATH - Game Logic =====

const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx;

function ensureAudioCtx() {
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state === 'suspended') audioCtx.resume();
}

// ===== SOUND EFFECTS (Web Audio API - no files needed) =====
const SFX = {
    shuffle() {
        ensureAudioCtx();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(200, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(80, audioCtx.currentTime + 0.15);
        gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.15);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.15);
    },

    reveal() {
        ensureAudioCtx();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(300, audioCtx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.3);
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.3);
    },

    win() {
        ensureAudioCtx();
        const notes = [400, 500, 600, 800];
        notes.forEach((freq, i) => {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.type = 'sine';
            osc.frequency.value = freq;
            gain.gain.setValueAtTime(0.15, audioCtx.currentTime + i * 0.1);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + i * 0.1 + 0.2);
            osc.start(audioCtx.currentTime + i * 0.1);
            osc.stop(audioCtx.currentTime + i * 0.1 + 0.2);
        });
    },

    death() {
        ensureAudioCtx();
        // Low rumble
        const osc1 = audioCtx.createOscillator();
        const gain1 = audioCtx.createGain();
        osc1.connect(gain1);
        gain1.connect(audioCtx.destination);
        osc1.type = 'sawtooth';
        osc1.frequency.setValueAtTime(80, audioCtx.currentTime);
        osc1.frequency.exponentialRampToValueAtTime(30, audioCtx.currentTime + 1.5);
        gain1.gain.setValueAtTime(0.3, audioCtx.currentTime);
        gain1.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1.5);
        osc1.start();
        osc1.stop(audioCtx.currentTime + 1.5);

        // Dissonant screech
        const osc2 = audioCtx.createOscillator();
        const gain2 = audioCtx.createGain();
        osc2.connect(gain2);
        gain2.connect(audioCtx.destination);
        osc2.type = 'square';
        osc2.frequency.setValueAtTime(800, audioCtx.currentTime);
        osc2.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.8);
        gain2.gain.setValueAtTime(0.15, audioCtx.currentTime);
        gain2.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.8);
        osc2.start();
        osc2.stop(audioCtx.currentTime + 0.8);

        // Noise burst
        const bufferSize = audioCtx.sampleRate * 0.5;
        const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
            data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
        }
        const noise = audioCtx.createBufferSource();
        const noiseGain = audioCtx.createGain();
        noise.buffer = buffer;
        noise.connect(noiseGain);
        noiseGain.connect(audioCtx.destination);
        noiseGain.gain.setValueAtTime(0.2, audioCtx.currentTime);
        noiseGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
        noise.start();
    },

    ambientDrone() {
        ensureAudioCtx();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        const filter = audioCtx.createBiquadFilter();
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'sawtooth';
        osc.frequency.value = 55;
        filter.type = 'lowpass';
        filter.frequency.value = 200;
        gain.gain.value = 0.04;
        osc.start();
        return { osc, gain, stop() { gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 1); osc.stop(audioCtx.currentTime + 1); } };
    },

    tick() {
        ensureAudioCtx();
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'sine';
        osc.frequency.value = 1000;
        gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.05);
        osc.start();
        osc.stop(audioCtx.currentTime + 0.05);
    }
};

// ===== DEATH DESCRIPTIONS =====
const DEATH_MESSAGES = [
    "The cup shatters, and from within erupts a swarm of spectral hands. They seize your face, pulling you into the darkness beneath the table. Your screams echo... then silence. Only your empty shoes remain.",
    
    "You chose poorly. The cup melts into a pool of black ichor that races up your arm like living shadow. Your flesh dissolves where it touches, revealing bone, then nothing. You watch yourself disappear piece by piece.",
    
    "The wrong cup rises on its own, revealing not a skull but a mirror. In it, you see yourself already dead — eyes hollow, jaw unhinged in a silent scream. When you look away from the mirror, you realize you've become the reflection.",
    
    "A needle-thin tendril shoots from beneath the cup and pierces your eye. Through the blinding pain, you feel it burrowing deeper, threading through your brain like a worm through soil. Your last thought isn't your own.",
    
    "The cup cracks open like an egg. Inside, a miniature version of you screams in agony, its tiny body being consumed by something unseen. You feel every bite, every tear, as if it were your own flesh being devoured.",
    
    "Wrong. The table splits open beneath you, and gravity reverses. You fall upward into an infinite void of writhing shapes. They have too many mouths. They've been waiting for you. They're so very hungry.",
    
    "The cup begins to laugh — a wet, gurgling sound. Your fingers start to bend backward, one by one, with sickening snaps. Your bones rearrange themselves as your body folds into an impossible shape, cramming itself beneath the cup.",
    
    "Darkness floods from the cup like smoke. It fills your lungs, your veins, your thoughts. You feel yourself being rewritten from the inside. When the darkness clears, you're still standing — but you're no longer you.",
    
    "The skull beneath the correct cup turns to face you. Its jaw opens impossibly wide, and from within pours a river of centipedes. They blanket your body, burrowing into every opening. You can feel them nesting behind your eyes.",
    
    "You hear a sound like tearing paper. Looking down, you see your chest has split open. Your ribs spread like wings, and something dark and ancient climbs out of you, wearing your skin like a coat. It picks up the cup and continues the game.",
    
    "The cup you chose is empty — but your hand passes through the table as if it were water. You're sinking. The table is quicksand made of whispers. Each voice tells you a different way you'll die. They're all correct.",
    
    "A single drop of blood falls from the cup's rim. Where it lands, the floor rots. The rot spreads to your feet, climbing your legs. You try to run but your bones have turned to chalk. You crumble where you stand.",
    
    "The wrong cup reveals a tiny door. It opens. An impossibly long arm reaches out, its fingers wrapping around your throat. It pulls. Your body compresses, bones snapping, as it drags you through the door that's far too small for a human body.",
    
    "Your reflection in the cup's surface grins at you — but you're not smiling. It reaches through the polished surface and grabs your tongue, pulling your entire body through the cup's surface into a world where everything is wrong and nothing stops screaming.",
    
    "The cup dissolves into a cloud of razor-thin moths. They slice through your skin with every wingbeat, peeling you layer by layer. Skin, then muscle, then sinew. They're meticulous. They take their time. You remain conscious for all of it.",
    
    "Wrong choice. Your shadow detaches from the floor and wraps around your neck. As it tightens, you notice it's not your shadow anymore — it has too many limbs, too many teeth. The last thing you see is your own shadow swallowing your head whole.",
    
    "The cup topples, and time stops. You're frozen, watching as something crawls out from between seconds. It examines you with eyeless curiosity, then begins to eat your timeline. You experience every moment of your life simultaneously — in reverse — as it's consumed.",
    
    "Beneath the cup: teeth. Rows and rows of teeth, spiraling downward into an infinite gullet. The table tilts. You slide. The teeth don't chew — they just hold you in place as the acid rises slowly from below.",
];

const WIN_MESSAGES = [
    "The skull grins... it approves.",
    "You live... for now.",
    "Death watches, impressed... and hungry.",
    "The shadows retreat... temporarily.",
    "Correct. But the game grows darker...",
    "The skull whispers your name... fondly.",
    "Fortune favors the doomed.",
    "Another soul claimed... from death's grip.",
    "The darkness hisses in frustration.",
    "You cheat death once more...",
];

const SHUFFLE_MESSAGES = [
    "Watch closely... if you dare.",
    "The cups hunger for your soul...",
    "Follow the skull... or follow it to the grave.",
    "Eyes on the cups... something else watches you.",
    "The game begins... it never truly ends.",
    "Concentrate... your life depends on it.",
    "The cups dance their deadly waltz...",
    "Can you keep up with death?",
];

const CHOOSE_MESSAGES = [
    "Choose your fate...",
    "Pick a cup... seal your destiny.",
    "Which cup hides salvation?",
    "One holds life. Two hold death.",
    "The skull awaits beneath one cup...",
    "Choose wisely. There are no second chances.",
    "Point to your salvation... or your doom.",
    "Make your choice, mortal.",
];

// ===== GAME STATE =====
const state = {
    score: 0,
    round: 1,
    highScore: parseInt(localStorage.getItem('cupOfDeath_highScore')) || 0,
    skullPosition: 0,       // Which cup (0, 1, 2) has the skull
    cupPositions: [0, 1, 2], // Visual positions of cups
    isShuffling: false,
    canChoose: false,
    gameActive: false,
    drone: null,
    shuffleSpeed: 350,      // ms per shuffle swap
    shuffleCount: 5,        // number of swaps per round
};

// ===== DOM ELEMENTS =====
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

const screens = {
    title: $('#title-screen'),
    game: $('#game-screen'),
    death: $('#death-screen'),
};

const els = {
    startBtn: $('#start-btn'),
    retryBtn: $('#retry-btn'),
    score: $('#score'),
    round: $('#round'),
    highscore: $('#highscore'),
    message: $('#message'),
    deathText: $('#death-text'),
    finalScore: $('#final-score'),
    newHighscore: $('#new-highscore'),
    winOverlay: $('#win-overlay'),
    cups: [
        { wrapper: $$('.cup-wrapper')[0], cup: $('#cup-0'), ball: $('#ball-0') },
        { wrapper: $$('.cup-wrapper')[1], cup: $('#cup-1'), ball: $('#ball-1') },
        { wrapper: $$('.cup-wrapper')[2], cup: $('#cup-2'), ball: $('#ball-2') },
    ],
};

// ===== HORROR ELEMENTS =====
const horrorEls = {
    shakeWrapper: document.getElementById('screen-shake-wrapper'),
    jumpscareOverlay: document.getElementById('jumpscare-overlay'),
    subliminal: document.getElementById('subliminal'),
    creepyHands: document.getElementById('creepy-hands'),
    heartbeatOverlay: document.getElementById('heartbeat-overlay'),
    staticOverlay: document.getElementById('static-overlay'),
    horrorFlash: document.getElementById('horror-flash-img'),
    vignette: document.getElementById('vignette'),
    gameScreen: document.getElementById('game-screen'),
};

// ===== PARTICLES =====
function createParticles() {
    const container = $('#particles');
    for (let i = 0; i < 30; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        p.style.left = Math.random() * 100 + '%';
        const size = Math.random() * 5 + 2;
        p.style.width = p.style.height = size + 'px';
        p.style.animationDuration = (Math.random() * 8 + 6) + 's';
        p.style.animationDelay = (Math.random() * 10) + 's';
        // Vary particle colors
        const r = 100 + Math.floor(Math.random() * 60);
        const opacity = 0.15 + Math.random() * 0.25;
        p.style.background = `rgba(${r}, 0, 0, ${opacity})`;
        p.style.boxShadow = `0 0 ${size * 2}px rgba(${r}, 0, 0, ${opacity * 0.5})`;
        container.appendChild(p);
    }
}

// ===== FOG CANVAS =====
function createFogCanvas() {
    const canvas = document.createElement('canvas');
    canvas.id = 'fog-canvas';
    canvas.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:2;opacity:0.4;';
    document.body.insertBefore(canvas, document.body.firstChild);
    
    const ctx = canvas.getContext('2d');
    let w, h;
    
    function resize() {
        w = canvas.width = window.innerWidth;
        h = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);
    
    // Fog blobs
    const blobs = [];
    for (let i = 0; i < 8; i++) {
        blobs.push({
            x: Math.random() * w,
            y: Math.random() * h,
            r: 100 + Math.random() * 200,
            vx: (Math.random() - 0.5) * 0.3,
            vy: (Math.random() - 0.5) * 0.2,
            opacity: 0.02 + Math.random() * 0.04,
        });
    }
    
    function drawFog() {
        ctx.clearRect(0, 0, w, h);
        blobs.forEach(b => {
            b.x += b.vx;
            b.y += b.vy;
            if (b.x < -b.r) b.x = w + b.r;
            if (b.x > w + b.r) b.x = -b.r;
            if (b.y < -b.r) b.y = h + b.r;
            if (b.y > h + b.r) b.y = -b.r;
            
            const grad = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
            grad.addColorStop(0, `rgba(80, 0, 0, ${b.opacity})`);
            grad.addColorStop(0.5, `rgba(40, 0, 0, ${b.opacity * 0.5})`);
            grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
            ctx.fillStyle = grad;
            ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
        });
        requestAnimationFrame(drawFog);
    }
    drawFog();
}

// ===== SCREEN MANAGEMENT =====
function showScreen(name) {
    Object.values(screens).forEach(s => s.classList.remove('active'));
    screens[name].classList.add('active');
}

// ===== UTILITY =====
function randomFrom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function updateUI() {
    els.score.textContent = state.score;
    els.round.textContent = state.round;
    els.highscore.textContent = state.highScore;
}

// ===== CUP POSITIONING =====
function getCupOffset(visualPos) {
    // Returns translateX value based on visual position
    // Positions: 0 = left, 1 = center, 2 = right
    const wrappers = els.cups.map(c => c.wrapper);
    const gap = wrappers[0].offsetWidth + 40; // cup width + gap
    return 0; // We'll use a different approach
}

function updateCupPositions(animate = true) {
    const wrapperWidth = els.cups[0].wrapper.offsetWidth;
    const containerGap = parseInt(getComputedStyle(document.querySelector('.cups-container')).gap) || 40;
    const step = wrapperWidth + containerGap;

    els.cups.forEach((cupObj, cupIndex) => {
        const visualPos = state.cupPositions[cupIndex];
        const defaultPos = cupIndex;
        const offset = (visualPos - defaultPos) * step;
        
        if (animate) {
            cupObj.wrapper.style.transition = `transform ${state.shuffleSpeed * 0.8}ms cubic-bezier(0.25, 0.46, 0.45, 0.94)`;
        } else {
            cupObj.wrapper.style.transition = 'none';
        }
        cupObj.wrapper.style.transform = `translateX(${offset}px)`;
    });
}

// ===== SHUFFLE LOGIC =====
function swapCups(a, b) {
    // Swap visual positions of cup a and cup b
    const temp = state.cupPositions[a];
    state.cupPositions[a] = state.cupPositions[b];
    state.cupPositions[b] = temp;
}

async function performShuffle() {
    state.isShuffling = true;
    state.canChoose = false;
    
    els.message.textContent = randomFrom(SHUFFLE_MESSAGES);

    // Hide all balls
    els.cups.forEach(c => c.ball.classList.remove('visible'));

    // Lower all cups first
    els.cups.forEach(c => c.cup.classList.remove('lifted'));
    await sleep(400);

    // Calculate shuffle parameters based on round
    const baseCount = 5;
    const baseSpeed = 350;
    state.shuffleCount = Math.min(baseCount + Math.floor((state.round - 1) * 1.5), 25);
    state.shuffleSpeed = Math.max(baseSpeed - (state.round - 1) * 20, 120);

    // Perform swaps
    let lastSwap = [-1, -1];
    for (let i = 0; i < state.shuffleCount; i++) {
        // Pick two different cups to swap (avoid repeating the exact same swap)
        let a, b;
        do {
            a = Math.floor(Math.random() * 3);
            do { b = Math.floor(Math.random() * 3); } while (b === a);
        } while (a === lastSwap[0] && b === lastSwap[1]);
        
        lastSwap = [a, b];
        swapCups(a, b);
        updateCupPositions(true);
        SFX.shuffle();
        await sleep(state.shuffleSpeed);
    }

    state.isShuffling = false;
    await sleep(200);
    
    // Enable choosing
    state.canChoose = true;
    els.message.textContent = randomFrom(CHOOSE_MESSAGES);
    els.cups.forEach(c => c.wrapper.classList.add('clickable'));
}

// ===== REVEAL =====
async function revealCup(chosenIndex) {
    state.canChoose = false;
    els.cups.forEach(c => c.wrapper.classList.remove('clickable'));

    SFX.reveal();

    // Lift the chosen cup
    els.cups[chosenIndex].cup.classList.add('lifted');
    await sleep(500);

    const isCorrect = chosenIndex === state.skullPosition;

    if (isCorrect) {
        // Show skull under chosen cup
        els.cups[chosenIndex].ball.classList.add('visible');
        els.cups[chosenIndex].wrapper.classList.add('correct');
        await handleWin();
    } else {
        // Show empty under chosen cup, then reveal where skull actually is
        els.cups[chosenIndex].wrapper.classList.add('wrong');
        await sleep(600);
        
        // Lift the correct cup to show where skull was
        els.cups[state.skullPosition].cup.classList.add('lifted');
        await sleep(300);
        els.cups[state.skullPosition].ball.classList.add('visible');
        
        await handleDeath();
    }
}

// ===== WIN HANDLER =====
async function handleWin() {
    state.score++;
    state.round++;
    updateUI();

    SFX.win();

    // Subtle shake on win - the game is angry you survived
    if (state.round > 3) {
        shakeScreen('shaking-subtle');
    }

    // Show win overlay briefly
    els.winOverlay.querySelector('.win-text').textContent = randomFrom(WIN_MESSAGES);
    els.winOverlay.classList.add('active');
    
    // On higher rounds, flash a subliminal image during win (unsettling)
    if (state.round > 4 && Math.random() < 0.5) {
        setTimeout(() => subliminalFlash(60), 800);
    }

    await sleep(1800);
    
    els.winOverlay.classList.remove('active');
    
    // Clean up
    els.cups.forEach(c => {
        c.cup.classList.remove('lifted');
        c.ball.classList.remove('visible');
        c.wrapper.classList.remove('correct', 'wrong');
    });

    // Spawn more watching eyes as rounds increase
    spawnWatchingEyes();

    // Add distortion on higher rounds
    if (state.round >= 5) {
        horrorEls.gameScreen.classList.add('distorted');
    }

    await sleep(400);

    // Start next round
    startRound();
}

// ===== DEATH HANDLER =====
async function handleDeath() {
    state.gameActive = false;

    // JUMPSCARE! Flash a horror face
    await triggerJumpscare(600);

    // Screen flash
    const flash = document.createElement('div');
    flash.className = 'screen-flash';
    document.body.appendChild(flash);
    setTimeout(() => flash.remove(), 500);

    SFX.death();

    // Intense screen shake
    shakeScreen('shaking-intense');

    // Blood drips - more of them
    for (let i = 0; i < 15; i++) {
        const drip = document.createElement('div');
        drip.className = 'blood-drip';
        drip.style.left = (Math.random() * 100) + '%';
        drip.style.animationDelay = (Math.random() * 0.8) + 's';
        drip.style.width = (Math.random() * 8 + 4) + 'px';
        document.body.appendChild(drip);
        setTimeout(() => drip.remove(), 3000);
    }

    // Blood splatters
    spawnBloodSplatters();

    // Static noise
    horrorEls.staticOverlay.classList.add('active');
    setTimeout(() => horrorEls.staticOverlay.classList.remove('active'), 800);

    // Creepy hands reach in
    horrorEls.creepyHands.classList.add('active');

    // Horror image flash
    await sleep(300);
    await horrorImageFlash(350);

    await sleep(800);

    // Update high score
    const isNewHighScore = state.score > state.highScore;
    if (isNewHighScore) {
        state.highScore = state.score;
        localStorage.setItem('cupOfDeath_highScore', state.highScore);
    }

    // Set death screen content
    els.finalScore.textContent = state.score;
    els.newHighscore.classList.toggle('hidden', !isNewHighScore);

    // Stop drone and ambient horror
    if (state.drone) {
        state.drone.stop();
        state.drone = null;
    }
    stopAmbientHorror();

    // Show death screen
    showScreen('death');

    // Another shake on death screen
    setTimeout(() => shakeScreen('shaking'), 200);

    // Typewriter effect for death message
    await typewriterEffect(els.deathText, randomFrom(DEATH_MESSAGES), 30);
}

// ===== TYPEWRITER EFFECT =====
async function typewriterEffect(element, text, speed = 30) {
    element.textContent = '';
    const span = document.createElement('span');
    span.className = 'typewriter';
    element.appendChild(span);
    
    for (let i = 0; i < text.length; i++) {
        span.textContent += text[i];
        if (i % 3 === 0) SFX.tick();
        await sleep(speed);
    }
}

// ===== START ROUND =====
async function startRound() {
    // Reset cup positions
    state.cupPositions = [0, 1, 2];
    updateCupPositions(false);

    // Randomly place skull
    state.skullPosition = Math.floor(Math.random() * 3);

    // Show skull position briefly
    els.message.textContent = "Behold... the skull.";
    
    await sleep(500);

    // Lift all cups to show skull
    els.cups.forEach(c => c.cup.classList.add('lifted'));
    await sleep(300);

    // Show skull under correct cup
    els.cups[state.skullPosition].ball.classList.add('visible');
    
    await sleep(1200);

    // Hide skull
    els.cups[state.skullPosition].ball.classList.remove('visible');
    await sleep(200);

    // Lower cups
    els.cups.forEach(c => c.cup.classList.remove('lifted'));
    await sleep(500);

    // Begin shuffle
    performShuffle();
}

// ===== START GAME =====
function startGame() {
    ensureAudioCtx();
    state.score = 0;
    state.round = 1;
    state.gameActive = true;
    
    updateUI();

    // Clean up
    els.cups.forEach(c => {
        c.cup.classList.remove('lifted');
        c.ball.classList.remove('visible');
        c.wrapper.classList.remove('correct', 'wrong', 'clickable');
        c.wrapper.style.transform = '';
    });

    // Clean up horror elements
    document.querySelectorAll('.blood-splatter, .blood-drip, .cursor-blood').forEach(e => e.remove());
    horrorEls.gameScreen.classList.remove('distorted');
    horrorEls.creepyHands.classList.remove('active');
    
    // Start ambient drone
    if (state.drone) state.drone.stop();
    state.drone = SFX.ambientDrone();

    showScreen('game');

    // Start ambient horror effects
    startAmbientHorror();

    setTimeout(() => startRound(), 800);
}

// ===== EVENT LISTENERS =====
els.startBtn.addEventListener('click', () => {
    startGame();
});

els.retryBtn.addEventListener('click', () => {
    startGame();
});

// Cup click handlers
els.cups.forEach((cupObj, index) => {
    cupObj.wrapper.addEventListener('click', () => {
        if (!state.canChoose || state.isShuffling) return;
        revealCup(index);
    });
});

// ===== HORROR EFFECTS =====

// Screen shake
function shakeScreen(intensity = 'shaking') {
    const wrapper = horrorEls.shakeWrapper;
    wrapper.classList.remove('shaking', 'shaking-intense', 'shaking-subtle');
    void wrapper.offsetWidth; // force reflow
    wrapper.classList.add(intensity);
    wrapper.addEventListener('animationend', () => {
        wrapper.classList.remove(intensity);
    }, { once: true });
}

// Jumpscare
async function triggerJumpscare(duration = 800) {
    SFX.jumpscare();
    horrorEls.jumpscareOverlay.classList.add('active');
    shakeScreen('shaking-intense');
    await sleep(duration);
    horrorEls.jumpscareOverlay.classList.remove('active');
}

// Subliminal flash (brief horrifying symbol)
const HORROR_SYMBOLS = ['👁', '🩸', '☠', '👹', '🕷', '😱', '🫀', '🧠', '🦷', '👻'];
async function subliminalFlash(duration = 120) {
    const el = horrorEls.subliminal;
    el.textContent = randomFrom(HORROR_SYMBOLS);
    el.classList.add('active');
    await sleep(duration);
    el.classList.remove('active');
}

// Horror image flash (big scary symbol zoom)
async function horrorImageFlash(duration = 400) {
    const el = horrorEls.horrorFlash;
    el.innerHTML = `<span class="horror-symbol">${randomFrom(HORROR_SYMBOLS)}</span>`;
    el.classList.add('active');
    shakeScreen('shaking-subtle');
    await sleep(duration);
    el.classList.remove('active');
}

// Creepy screen flicker
function creepyFlicker() {
    const gs = horrorEls.gameScreen;
    gs.classList.remove('creepy-flicker');
    void gs.offsetWidth;
    gs.classList.add('creepy-flicker');
    gs.addEventListener('animationend', () => gs.classList.remove('creepy-flicker'), { once: true });
}

// Watching eyes in the darkness
function spawnWatchingEyes() {
    // Remove old eyes
    document.querySelectorAll('.watching-eye').forEach(e => e.remove());
    
    const count = Math.min(2 + state.round, 10);
    for (let i = 0; i < count; i++) {
        const eye = document.createElement('div');
        eye.className = 'watching-eye';
        // Place in dark edges
        const side = Math.random();
        if (side < 0.25) {
            eye.style.left = (Math.random() * 10) + '%';
            eye.style.top = (Math.random() * 100) + '%';
        } else if (side < 0.5) {
            eye.style.right = (Math.random() * 10) + '%';
            eye.style.top = (Math.random() * 100) + '%';
        } else if (side < 0.75) {
            eye.style.top = (Math.random() * 10) + '%';
            eye.style.left = (Math.random() * 100) + '%';
        } else {
            eye.style.bottom = (Math.random() * 10) + '%';
            eye.style.left = (Math.random() * 100) + '%';
        }
        eye.style.animationDelay = (Math.random() * 3) + 's';
        eye.style.animationDuration = (3 + Math.random() * 3) + 's';
        document.body.appendChild(eye);
    }
}

// Blood cursor trail
let bloodTrailActive = false;
function startBloodTrail() {
    bloodTrailActive = true;
}
function stopBloodTrail() {
    bloodTrailActive = false;
}

document.addEventListener('mousemove', (e) => {
    if (!bloodTrailActive) return;
    if (Math.random() > 0.3) return; // Only some movements
    const drop = document.createElement('div');
    drop.className = 'cursor-blood';
    drop.style.left = e.clientX + 'px';
    drop.style.top = e.clientY + 'px';
    drop.style.width = drop.style.height = (Math.random() * 6 + 3) + 'px';
    document.body.appendChild(drop);
    setTimeout(() => drop.remove(), 1200);
});

// Blood splatters on death
function spawnBloodSplatters() {
    const splatEmojis = ['🩸', '💉', '🫀', '🦷', '👁'];
    for (let i = 0; i < 12; i++) {
        const splat = document.createElement('div');
        splat.className = 'blood-splatter';
        splat.textContent = randomFrom(splatEmojis);
        splat.style.left = (Math.random() * 90 + 5) + '%';
        splat.style.top = (Math.random() * 90 + 5) + '%';
        splat.style.fontSize = (Math.random() * 4 + 3) + 'vw';
        splat.style.animationDelay = (Math.random() * 0.5) + 's';
        document.body.appendChild(splat);
        setTimeout(() => splat.remove(), 4000);
    }
}

// Random ambient horror events during gameplay
let ambientHorrorInterval = null;
function startAmbientHorror() {
    horrorEls.vignette.classList.add('breathing');
    horrorEls.heartbeatOverlay.classList.add('active');
    spawnWatchingEyes();
    startBloodTrail();
    
    ambientHorrorInterval = setInterval(() => {
        if (!state.gameActive) return;
        const roll = Math.random();
        if (roll < 0.15) {
            // Subliminal flash
            subliminalFlash(80 + Math.random() * 80);
        } else if (roll < 0.25) {
            // Creepy flicker
            creepyFlicker();
        } else if (roll < 0.32) {
            // Subtle shake
            shakeScreen('shaking-subtle');
        } else if (roll < 0.38) {
            // Brief static
            horrorEls.staticOverlay.classList.add('active');
            setTimeout(() => horrorEls.staticOverlay.classList.remove('active'), 200);
        }
    }, 3000 + Math.random() * 4000);
}

function stopAmbientHorror() {
    horrorEls.vignette.classList.remove('breathing');
    horrorEls.heartbeatOverlay.classList.remove('active');
    horrorEls.creepyHands.classList.remove('active');
    horrorEls.staticOverlay.classList.remove('active');
    stopBloodTrail();
    document.querySelectorAll('.watching-eye').forEach(e => e.remove());
    if (ambientHorrorInterval) {
        clearInterval(ambientHorrorInterval);
        ambientHorrorInterval = null;
    }
}

// Add jumpscare sound
SFX.jumpscare = function() {
    ensureAudioCtx();
    // Loud burst
    const osc1 = audioCtx.createOscillator();
    const gain1 = audioCtx.createGain();
    osc1.connect(gain1);
    gain1.connect(audioCtx.destination);
    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(150, audioCtx.currentTime);
    osc1.frequency.exponentialRampToValueAtTime(2000, audioCtx.currentTime + 0.05);
    osc1.frequency.exponentialRampToValueAtTime(50, audioCtx.currentTime + 0.5);
    gain1.gain.setValueAtTime(0.4, audioCtx.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.6);
    osc1.start();
    osc1.stop(audioCtx.currentTime + 0.6);

    // High screech
    const osc2 = audioCtx.createOscillator();
    const gain2 = audioCtx.createGain();
    osc2.connect(gain2);
    gain2.connect(audioCtx.destination);
    osc2.type = 'square';
    osc2.frequency.setValueAtTime(3000, audioCtx.currentTime);
    osc2.frequency.exponentialRampToValueAtTime(200, audioCtx.currentTime + 0.4);
    gain2.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gain2.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.4);
    osc2.start();
    osc2.stop(audioCtx.currentTime + 0.4);

    // Noise burst
    const bufferSize = audioCtx.sampleRate * 0.3;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1);
    }
    const noise = audioCtx.createBufferSource();
    const noiseGain = audioCtx.createGain();
    noise.buffer = buffer;
    noise.connect(noiseGain);
    noiseGain.connect(audioCtx.destination);
    noiseGain.gain.setValueAtTime(0.3, audioCtx.currentTime);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.3);
    noise.start();
};

// Add heartbeat sound
SFX.heartbeat = function() {
    ensureAudioCtx();
    const playBeat = (delay) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.type = 'sine';
        osc.frequency.value = 60;
        gain.gain.setValueAtTime(0, audioCtx.currentTime + delay);
        gain.gain.linearRampToValueAtTime(0.25, audioCtx.currentTime + delay + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + 0.2);
        osc.start(audioCtx.currentTime + delay);
        osc.stop(audioCtx.currentTime + delay + 0.2);
    };
    playBeat(0);
    playBeat(0.25);
};

// ===== INIT =====
createParticles();
createFogCanvas();
updateUI();
els.highscore.textContent = state.highScore;

// Keyboard support
document.addEventListener('keydown', (e) => {
    if (e.key === '1' || e.key === '2' || e.key === '3') {
        if (!state.canChoose || state.isShuffling) return;
        // Map key to visual position
        const keyPos = parseInt(e.key) - 1;
        // Find which cup is at that visual position
        const cupIndex = state.cupPositions.indexOf(keyPos);
        if (cupIndex !== -1) {
            revealCup(cupIndex);
        }
    }
    if (e.key === 'Enter' || e.key === ' ') {
        if (screens.title.classList.contains('active')) {
            startGame();
        } else if (screens.death.classList.contains('active')) {
            startGame();
        }
    }
});

// Prevent context menu
document.addEventListener('contextmenu', e => e.preventDefault());

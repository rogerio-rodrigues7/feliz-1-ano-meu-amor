const loading = document.getElementById("loading");

const startScreen = document.getElementById("start-screen");
const storyApp = document.getElementById("story-app");

const heartBtn = document.getElementById("heartBtn");

const content = document.getElementById("story-content");
const progressBar = document.getElementById("progress-bar");
const particlesContainer = document.getElementById("particles-container");

const music = document.getElementById("music");
const undaia = document.getElementById("undaia");

const finalScreen = document.getElementById("final-screen");
const undaiaScreen = document.getElementById("undaia-screen");
let transitioning = false;

let current = -1; // 🔥 começa -1 pra garantir render da cena 0
let started = false;
let timerInterval = null;
let wentToUndaia = false;
let heartInterval = null;
let particlesLoop;

/* ================= CENAS ================= */

const scenes = [
    { type: "timer", bg: "#1e1e2f" },

    { text: "E nesse tempo todo...", bg: "#1e1e2f" },
    { text: "eu descobri o que é amar!", bg: "#1e1e2f" },
    { text: "Cada momento com você...", bg: "##1e1e2f" },
    { text: "é inesquecível,", bg: "#1e1e2f" },
    { text: "seu sorriso...", bg: "#1e1e2f" },
    { text: "seu jeito...", bg: "#1e1e2f" },
    { text: "seu olhar...", bg: "#1e1e2f" },
    { text: "tudo em você me faz bem,", bg: "#1e1e2f" },
    { text: "e no meio disso...", bg: "#1e1e2f" },
    { text: "eu me apaixonei! ❤️", bg: "#1e1e2f" },
    { text: "Eu escolho passar o resto da minha vida...", bg: "#1e1e2f" },
    { text: "com você!", bg: "#1e1e2f" },
    { type: "big-love", text: "Eu te amo! 🤟❤️", bg: "#1e1e2f" },

    { type: "undaia", bg: "#1e1e2f" }
];

const storyEndTime = 123; // 2:03
const lastStoryScene = scenes.length - 2;
const undaiaScene = scenes.length - 1;
const sceneDuration = storyEndTime / lastStoryScene;

/* ================= TIMER ================= */

const startDate = new Date(2025, 4, 3, 0, 0, 0);

function startRelationshipTimer() {
    stopRelationshipTimer();
    updateTimer();
    timerInterval = setInterval(updateTimer, 1000);
}

function stopRelationshipTimer() {
    if (timerInterval) clearInterval(timerInterval);
    timerInterval = null;
}

function updateTimer() {
    const daysEl = document.getElementById("days");
    if (!daysEl) return;

    const now = new Date();
    let diff = now - startDate;

    let seconds = Math.floor(diff / 1000);
    let minutes = Math.floor(seconds / 60);
    let hours = Math.floor(minutes / 60);
    let days = Math.floor(hours / 24);

    hours %= 24;
    minutes %= 60;
    seconds %= 60;

    document.getElementById("days").innerText = `${days} dias`;
    document.getElementById("hours").innerText = `${hours} horas`;
    document.getElementById("minutes").innerText = `${minutes} minutos`;
    document.getElementById("seconds").innerText = `${seconds} segundos`;
}

/* ================= LOADING ================= */

window.addEventListener("load", () => {
    setTimeout(() => {
        loading.classList.add("hidden");

        setTimeout(() => {
            loading.style.display = "none";
            startScreen.classList.add("active");
        }, 600);
    }, 2000);
});

/* ================= MUSIC ================= */

function startMusic() {
    music.volume = 0;
    music.play();

    let v = 0;
    const fadeIn = setInterval(() => {
        v = Math.min(v + 0.05, 1); // ← nunca passa de 1
        music.volume = v;
        if (v >= 1) clearInterval(fadeIn);
    }, 80);
}

function startUndaia() {
    undaia.volume = 0;
    undaia.play();

    let v = 0;
    const fadeIn = setInterval(() => {
        v = Math.min(v + 0.05, 1); // ← nunca passa de 1
        undaia.volume = v;
        if (v >= 1) clearInterval(fadeIn);
    }, 80);

    
}

/* ================= START ================= */

heartBtn.addEventListener("click", () => {
    startScreen.classList.remove("active");
    storyApp.classList.add("active");

    startMusic();
    initProgress();
    particlesLoop = setInterval(createHeart, 300);
    requestWakeLock();

    started = true;
    renderScene(0); // agora funciona
});

/* ================= SCENES ================= */

function renderScene(index) {
    if (index === current) return;
    if (transitioning) return; // ← bloqueia se já está em transição

    transitioning = true; // ← trava

    current = index;
    const scene = scenes[index];

    stopRelationshipTimer();

    content.classList.add("hidden");

    setTimeout(() => {
        content.innerHTML = "";

        if (scene.type === "timer") {
            content.innerHTML = `
                <div class="timer-title">Estamos juntos há:</div>
                <div class="time-boxes">
                    <div class="time" id="days"></div>
                    <div class="time" id="hours"></div>
                    <div class="time" id="minutes"></div>
                    <div class="time" id="seconds"></div>
                </div>
            `;
            startRelationshipTimer();
        }
        else if (scene.type === "big-love") {
            content.innerHTML = `<div class="big-love">EU TE AMO! 🤟❤️</div>`;
        }
        else if (scene.type === "undaia") {
            content.classList.remove("hidden");
            showUndaiaScreen();
            startUndaia();
            clearInterval(particlesLoop);
            particlesLoop = setInterval(createLaugh, 200);
            transitioning = false; // ← libera
            return;
        }
        else {
            content.innerHTML = `<div class="scene-text">${scene.text}</div>`;
        }

        content.style.background = scene.bg;
        content.offsetHeight;
        content.classList.remove("hidden");

        transitioning = false; // ← libera após a troca

    }, 500);
}

/* ================= PROGRESS ================= */

function initProgress() {
    progressBar.innerHTML = "";

    scenes.slice(0, -1).forEach(() => {
        const bar = document.createElement("div");
        bar.classList.add("progress");

        const fill = document.createElement("div");
        fill.classList.add("fill");

        bar.appendChild(fill);
        progressBar.appendChild(bar);
    });
}

function updateProgress() {
    const bars = document.querySelectorAll(".fill");
    const t = music.currentTime;

    let activeScene = Math.floor((t / storyEndTime) * lastStoryScene);
    activeScene = Math.min(activeScene, lastStoryScene);

    if (activeScene !== current && activeScene < scenes.length - 1) {
        renderScene(activeScene);
    }

    const sceneStart = activeScene * sceneDuration;
    const progress = (t - sceneStart) / sceneDuration;

    bars.forEach((bar, i) => {
        if (i < activeScene) {
            bar.style.width = "100%";
        } else if (i === activeScene) {
            bar.style.width = `${Math.min(progress * 100, 100)}%`;
        } else {
            bar.style.width = "0%";
        }
    });
}

/* ================= SYNC ================= */

music.addEventListener("timeupdate", () => {
    if (!started) return;

    const t = music.currentTime;

    updateProgress();

    if (t >= storyEndTime && t < music.duration - 0.05) {
        renderScene(lastStoryScene);
        return;
    }

    if ((music.ended || t >= music.duration - 0.05) && !wentToUndaia) {
        wentToUndaia = true;
        clearInterval(particlesLoop);
        renderScene(undaiaScene);
        return;
    }
});

undaia.addEventListener("ended", () => {
    clearInterval(particlesLoop);
    showFinalScreen();
});

function showUndaiaScreen() {
    storyApp.classList.remove("active");
    undaiaScreen.classList.add("active");
}

function showFinalScreen() {
    undaiaScreen.classList.remove("active");
    finalScreen.classList.add("active");
    releaseWakeLock();
}

/* ================= FINAL ================= */

document.getElementById("goToStart").onclick = () => {
    location.reload();
};


/* ================= PARTICULAS ================= */
function createHeart() {
    const heart = document.createElement("div");
    heart.classList.add("heart");

    const colors = ["#ff4d6d", "#ff758f", "#ffb3c1", "#ffffff"];
    const color = colors[Math.floor(Math.random() * colors.length)];

    heart.innerHTML = `
        <svg viewBox="0 0 32 29" width="100%" height="100%" fill="${color}">
            <path d="M23.6,0c-3.4,0-6.4,2-7.6,5C14.8,2,11.8,0,8.4,0
            C3.8,0,0,3.8,0,8.4c0,9.3,16,20.6,16,20.6s16-11.3,16-20.6
            C32,3.8,28.2,0,23.6,0z"/>
        </svg>
    `;

    const size = 15 + Math.random() * 15;
    const duration = 4 + Math.random() * 4;

    heart.style.width = size + "px";
    heart.style.height = size + "px";
    heart.style.left = Math.random() * 100 + "vw";
    heart.style.animationDuration = duration + "s"; // ← define ANTES

    particlesContainer.appendChild(heart); // ← adiciona DEPOIS de tudo
    heart.style.animation = `fallHeart ${duration}s linear forwards`;

    setTimeout(() => heart.remove(), duration * 1000);
}

function createLaugh() {
    const laugh = document.createElement("div");
    laugh.classList.add("laugh");

    const emojis = ["😁","😆","😂","😅","🤣","😝","😌"];
    laugh.innerText = emojis[Math.floor(Math.random() * emojis.length)];

    const size = 20 + Math.random() * 15;
    const duration = 3 + Math.random() * 3;

    laugh.style.fontSize = size + "px";
    laugh.style.left = Math.random() * 100 + "vw";
    laugh.style.animationDuration = duration + "s"; // ← define ANTES

    particlesContainer.appendChild(laugh); // ← adiciona DEPOIS de tudo
    laugh.style.animation = `fallLaugh ${duration}s linear forwards`;

    setTimeout(() => laugh.remove(), duration * 1000);
}''


// ================= WAKE LOCK =================
let wakeLock = null;

async function requestWakeLock() {
    try {
        wakeLock = await navigator.wakeLock.request('screen');
    } catch (err) {
        console.log('Wake Lock não suportado:', err);
    }
}

function releaseWakeLock() {
    if (wakeLock) {
        wakeLock.release();
        wakeLock = null;
    }
}

// reativa se o usuário voltar pra aba
document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState === 'visible' && started) {
        await requestWakeLock();
    }
});


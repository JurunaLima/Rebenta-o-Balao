(() => {
  "use strict";

  // ---------- Configuração ----------
  const QUESTIONS_PER_GAME = 10;   // nº de perguntas por partida
  const START_LIVES = 3;
  const COLORS = ["blue", "red", "green", "yellow"];
  const COLOR_PT = { blue: "azul", red: "vermelho", green: "verde", yellow: "amarelo" };

  // ---------- Elementos ----------
  const $ = (s) => document.querySelector(s);
  const playfield = $("#playfield");
  const questionEl = $("#question");
  const answerEls = [...document.querySelectorAll(".answer")];
  const livesEl = $("#lives");
  const scoreEl = $("#scoreVal");
  const qnumEl = $("#qnum");
  const qtotalEl = $("#qtotal");
  const overlay = $("#overlay");
  const ovTitle = $("#ovTitle");
  const ovText = $("#ovText");
  const startBtn = $("#startBtn");
  const muteBtn = $("#muteBtn");

  // ---------- Áudio (gerado por Web Audio, sem ficheiros) ----------
  const Sound = {
    ctx: null, master: null, music: null, sfx: null,
    muted: false, timer: null, step: 0, nextTime: 0, playing: false,

    init() {
      if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume(); return; }
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 1;
      this.master.connect(this.ctx.destination);
      this.music = this.ctx.createGain(); this.music.gain.value = 0.16; this.music.connect(this.master);
      this.sfx = this.ctx.createGain(); this.sfx.gain.value = 0.5; this.sfx.connect(this.master);
    },

    tone(freq, t, dur, type, vol, dest, slideTo) {
      const c = this.ctx; if (!c) return;
      const o = c.createOscillator(), g = c.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(dest);
      o.start(t); o.stop(t + dur + 0.05);
    },

    noise(t, dur, vol) {
      const c = this.ctx; if (!c) return;
      const len = Math.floor(c.sampleRate * dur);
      const buf = c.createBuffer(1, len, c.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const s = c.createBufferSource(); s.buffer = buf;
      const g = c.createGain(); g.gain.value = vol;
      s.connect(g); g.connect(this.sfx); s.start(t);
    },

    pop() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this.noise(t, 0.12, 0.8);
      this.tone(520, t, 0.1, "sine", 0.5, this.sfx, 120);
    },
    correct() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      [659, 880].forEach((f, i) => this.tone(f, t + i * 0.09, 0.22, "triangle", 0.5, this.sfx));
    },
    wrong() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      this.tone(220, t, 0.3, "sawtooth", 0.35, this.sfx, 110);
    },
    win() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      const n = [523, 659, 784, 1047, 784, 1047, 1319];
      n.forEach((f, i) => this.tone(f, t + i * 0.13, 0.28, "square", 0.25, this.sfx));
      this.tone(1047, t + n.length * 0.13, 0.8, "triangle", 0.4, this.sfx);
    },
    lose() {
      if (!this.ctx) return;
      const t = this.ctx.currentTime;
      [392, 349, 311, 262].forEach((f, i) => this.tone(f, t + i * 0.28, 0.4, "sawtooth", 0.3, this.sfx));
      this.tone(131, t + 1.1, 1.0, "sawtooth", 0.3, this.sfx, 90);
    },

    // Música de fundo: melodia pentatónica + baixo, em loop
    startMusic() {
      if (!this.ctx || this.playing) return;
      this.playing = true; this.step = 0;
      this.nextTime = this.ctx.currentTime + 0.1;
      this.timer = setInterval(() => this.schedule(), 80);
    },
    stopMusic() {
      this.playing = false;
      if (this.timer) { clearInterval(this.timer); this.timer = null; }
    },
    schedule() {
      const c = this.ctx; if (!c) return;
      const stepDur = 0.2; // ~150 BPM em colcheias
      const melody = [
        523, 0, 659, 0, 784, 0, 659, 0,   587, 0, 698, 0, 880, 0, 698, 0,
        659, 0, 784, 0, 988, 0, 784, 0,   523, 659, 784, 659, 523, 0, 392, 0
      ];
      const bass = [131, 175, 196, 131];  // C F G C (uma nota por 8 passos)
      while (this.nextTime < c.currentTime + 0.4) {
        const i = this.step % melody.length;
        if (melody[i]) this.tone(melody[i], this.nextTime, 0.18, "triangle", 0.5, this.music);
        if (i % 4 === 0) this.tone(bass[Math.floor(i / 8) % 4], this.nextTime, 0.35, "sine", 0.7, this.music);
        if (i % 2 === 0) this.tone(8000, this.nextTime, 0.03, "square", 0.04, this.music); // "hi-hat"
        this.nextTime += stepDur; this.step++;
      }
    },

    setMuted(m) {
      this.muted = m;
      if (this.master) this.master.gain.value = m ? 0 : 1;
      muteBtn.textContent = m ? "🔇" : "🔊";
    }
  };

  muteBtn.addEventListener("click", () => Sound.setMuted(!Sound.muted));
  document.addEventListener("visibilitychange", () => {
    if (!Sound.ctx) return;
    if (document.hidden) Sound.ctx.suspend(); else Sound.ctx.resume();
  });

  // ---------- Estado ----------
  let state = null;     // estado da partida
  let round = null;     // estado da ronda atual
  let rafId = null;
  let lastTs = 0;

  const shuffle = (a) => {
    a = a.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  function renderLives() {
    livesEl.textContent = "❤️".repeat(Math.max(0, state.lives)) + "🖤".repeat(Math.max(0, START_LIVES - state.lives));
  }

  function newGame() {
    const list = shuffle(QUESTIONS).slice(0, QUESTIONS_PER_GAME);
    state = { questions: list, idx: 0, lives: START_LIVES, score: 0, total: list.length };
    qtotalEl.textContent = state.total;
    scoreEl.textContent = 0;
    renderLives();
    overlay.classList.add("hidden");
    Sound.init();
    Sound.startMusic();
    nextRound();
  }

  // ---------- Ronda ----------
  function nextRound() {
    clearField();
    if (state.idx >= state.total) return endGame(true);

    const item = state.questions[state.idx];
    qnumEl.textContent = state.idx + 1;
    questionEl.textContent = item.q;

    // Atribuir respostas a cores (aleatório)
    const colors = shuffle(COLORS);
    const answers = shuffle([item.correct, ...item.wrong]);
    answerEls.forEach((el, i) => {
      el.className = "answer c-" + colors[i];
      el.textContent = answers[i];
    });
    const correctColor = colors[answers.indexOf(item.correct)];

    // Criar balões
    const w = playfield.clientWidth, h = playfield.clientHeight;
    const bw = w < 520 ? 62 : 74, bh = w < 520 ? 78 : 92;
    // Níveis 1-4: velocidade fixa. A partir do nível 5 a velocidade aumenta a cada nível.
    const level = state.idx + 1;
    const BASE_DURATION = 9;                                  // segundos a atravessar o ecrã (níveis 1-4)
    const duration = level < 5
      ? BASE_DURATION
      : Math.max(4.2, BASE_DURATION - (level - 4) * 0.8);
    const speed = (h + bh + 50) / duration;                    // px/s
    const lanes = shuffle([0, 1, 2, 3]);
    const laneW = (w - 20) / 4;

    const balloons = shuffle(COLORS).map((color, i) => {
      const el = document.createElement("div");
      el.className = "balloon c-" + color;
      const x = 10 + lanes[i] * laneW + (laneW - bw) / 2 + (Math.random() - 0.5) * Math.min(20, laneW - bw);
      const b = {
        el, color, x,
        y: h + 10 + Math.random() * 70,
        speed: speed * (0.85 + Math.random() * 0.3),
        phase: Math.random() * Math.PI * 2,
        sway: 6 + Math.random() * 10,
        bh, alive: true
      };
      el.addEventListener("pointerdown", (e) => { e.preventDefault(); onPop(b); });
      playfield.appendChild(el);
      place(b);
      return b;
    });

    round = { balloons, correctColor, active: true, time: 0 };
    lastTs = 0;
    if (!rafId) rafId = requestAnimationFrame(loop);
  }

  function place(b) {
    const dx = Math.sin(b.phase) * b.sway;
    b.el.style.setProperty("--t", `translate(${b.x + dx}px, ${b.y}px)`);
    b.el.style.transform = `translate(${b.x + dx}px, ${b.y}px)`;
  }

  function loop(ts) {
    rafId = requestAnimationFrame(loop);
    if (!round) return;
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0;
    lastTs = ts;
    if (!round.active) return;
    round.time += dt;

    for (const b of round.balloons) {
      if (!b.alive) continue;
      b.y -= b.speed * dt;
      b.phase += dt * 2;
      place(b);
      if (b.y < -b.bh - 10) {
        b.alive = false;
        b.el.remove();
        if (b.color === round.correctColor) onMissed();
      }
    }
  }

  function onPop(b) {
    if (!round || !round.active || !b.alive) return;
    b.alive = false;
    Sound.pop();
    burst(b);
    b.el.classList.add("popped");
    setTimeout(() => b.el.remove(), 200);

    if (b.color === round.correctColor) {
      round.active = false;
      const bonus = Math.max(0, Math.round(10 - round.time));
      state.score += 100 + bonus * 10;
      scoreEl.textContent = state.score;
      Sound.correct();
      toast("✔ Certo!", "#22c55e");
      highlightCorrect();
      endRound(false);
    } else {
      round.active = false;
      state.lives--; renderLives();
      Sound.wrong();
      toast("✘ Errado!", "#ef4444");
      highlightCorrect();
      endRound(true);
    }
  }

  function onMissed() {
    if (!round || !round.active) return;
    round.active = false;
    state.lives--; renderLives();
    Sound.wrong();
    toast("Fugiu! 🎈", "#f97316");
    highlightCorrect();
    endRound(true);
  }

  function highlightCorrect() {
    answerEls.forEach((el) => {
      if (el.classList.contains("c-" + round.correctColor)) el.classList.add("right");
      else el.classList.add("dim");
    });
  }

  function endRound(lostLife) {
    // limpar balões restantes com um pequeno atraso
    setTimeout(() => round && round.balloons.forEach((b) => b.alive && (b.alive = false, b.el.remove())), 400);
    setTimeout(() => {
      if (state.lives <= 0) return endGame(false);
      state.idx++;
      nextRound();
    }, 1500);
  }

  function clearField() {
    playfield.innerHTML = "";
    answerEls.forEach((el) => el.classList.remove("right", "dim"));
  }

  function burst(b) {
    const rect = b.el.getBoundingClientRect();
    const pr = playfield.getBoundingClientRect();
    const cx = rect.left - pr.left + rect.width / 2;
    const cy = rect.top - pr.top + rect.height / 2;
    const colorVar = getComputedStyle(document.documentElement).getPropertyValue("--" + b.color);
    for (let i = 0; i < 12; i++) {
      const s = document.createElement("div");
      s.className = "spark";
      const ang = (Math.PI * 2 * i) / 12, dist = 40 + Math.random() * 40;
      s.style.left = cx + "px"; s.style.top = cy + "px";
      s.style.background = colorVar;
      s.style.setProperty("--dx", Math.cos(ang) * dist + "px");
      s.style.setProperty("--dy", Math.sin(ang) * dist + "px");
      playfield.appendChild(s);
      setTimeout(() => s.remove(), 550);
    }
  }

  function toast(text, color) {
    const t = document.createElement("div");
    t.className = "toast"; t.textContent = text; t.style.color = color;
    playfield.appendChild(t);
    setTimeout(() => t.remove(), 950);
  }

  // ---------- Fim de jogo ----------
  function endGame(won) {
    round = null;
    Sound.stopMusic();
    if (won) {
      Sound.win();
      ovTitle.textContent = "🏆 Vitória!";
      ovText.textContent = `Completaste todas as perguntas! Pontuação final: ${state.score}`;
    } else {
      Sound.lose();
      ovTitle.textContent = "💥 Perdeste!";
      ovText.textContent = `Ficaste sem vidas. Pontuação: ${state.score} (pergunta ${state.idx + 1}/${state.total})`;
    }
    startBtn.textContent = "Jogar outra vez";
    overlay.classList.remove("hidden");
  }

  startBtn.addEventListener("click", newGame);
})();

// ======================================================
// 1. Caixinha de música romântica com Web Audio API
// ======================================================
class MusicBox {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.isPlaying = false;
    this.stepIndex = 0;
    this.nextNoteTime = 0;
    this.timerId = null;

    // Melodia original, calma e romântica em Fá maior (estilo caixinha de música)
    // Pares: [notaMelodyHz, notaBassHz | null, duraçãoEmSegundos]
    this.tempoStep = 0.46;
    this.sequence = [
      // Compasso 1 (Fmaj7)
      [523.25, 174.61], // C5 + F3
      [659.25, null],   // E5
      [698.46, 261.63], // F5 + C4
      [880.00, null],   // A5
      [783.99, 220.00], // G5 + A3
      [698.46, null],   // F5
      // Compasso 2 (Dm7)
      [659.25, 146.83], // E5 + D3
      [587.33, null],   // D5
      [523.25, 220.00], // C5 + A3
      [587.33, null],   // D5
      [659.25, 261.63], // E5 + C4
      [523.25, null],   // C5
      // Compasso 3 (Bbmaj7)
      [466.16, 116.54], // Bb4 + Bb2
      [587.33, null],   // D5
      [698.46, 174.61], // F5 + F3
      [783.99, null],   // G5
      [698.46, 233.08], // F5 + Bb3
      [659.25, null],   // E5
      // Compasso 4 (C7sus4 -> C7)
      [587.33, 130.81], // D5 + C3
      [523.25, null],   // C5
      [440.00, 196.00], // A4 + G3
      [523.25, null],   // C5
      [587.33, 233.08], // D5 + Bb3
      [523.25, null],   // C5
      // Compasso 5 (F)
      [698.46, 174.61], // F5 + F3
      [880.00, null],   // A5
      [1046.50, 261.63],// C6 + C4
      [880.00, null],   // A5
      [783.99, 220.00], // G5 + A3
      [698.46, null],   // F5
      // Compasso 6 (Am / C -> F)
      [659.25, 164.81], // E5 + E3
      [587.33, null],   // D5
      [523.25, 196.00], // C5 + G3
      [587.33, null],   // D5
      [523.25, 174.61], // C5 + F3
      [null, null],     // Respiro suave antes de repetir
    ];
  }

  initContext() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    this.ctx = new AudioCtx();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.14; // Volume baixo e confortável

    // Filtro suave para deixar o timbre aveludado
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2800;

    this.masterGain.connect(filter);
    filter.connect(this.ctx.destination);
  }

  playMusicBoxNote(freq, time, duration, peakGain) {
    if (!freq || !this.ctx) return;

    // Oscilador principal (senoidal pura, típica de caixinha de música)
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, time);

    // Harmônico sutil (oitava acima) para brilho de metal/celesta
    const overtone = this.ctx.createOscillator();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, time);

    const noteGain = this.ctx.createGain();
    noteGain.gain.setValueAtTime(0.0001, time);
    noteGain.gain.linearRampToValueAtTime(peakGain, time + 0.015);
    noteGain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.0001, time);
    overtoneGain.gain.linearRampToValueAtTime(peakGain * 0.18, time + 0.01);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, time + duration * 0.45);

    osc.connect(noteGain);
    overtone.connect(overtoneGain);
    noteGain.connect(this.masterGain);
    overtoneGain.connect(this.masterGain);

    osc.start(time);
    overtone.start(time);
    osc.stop(time + duration + 0.05);
    overtone.stop(time + duration + 0.05);
  }

  scheduler() {
    if (!this.isPlaying || !this.ctx) return;

    while (this.nextNoteTime < this.ctx.currentTime + 0.25) {
      const [melody, bass] = this.sequence[this.stepIndex];
      if (melody) {
        this.playMusicBoxNote(melody, this.nextNoteTime, 1.35, 0.55);
      }
      if (bass) {
        this.playMusicBoxNote(bass, this.nextNoteTime, 1.8, 0.28);
      }

      this.nextNoteTime += this.tempoStep;
      this.stepIndex = (this.stepIndex + 1) % this.sequence.length;
    }
  }

  async start() {
    this.initContext();
    if (this.ctx.state === 'suspended') {
      await this.ctx.resume();
    }
    if (this.isPlaying) return;

    this.isPlaying = true;
    this.nextNoteTime = this.ctx.currentTime + 0.06;
    this.scheduler();
    this.timerId = window.setInterval(() => this.scheduler(), 80);
  }

  async pause() {
    this.isPlaying = false;
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
    if (this.ctx && this.ctx.state === 'running') {
      await this.ctx.suspend();
    }
  }

  async toggle() {
    if (this.isPlaying) {
      await this.pause();
    } else {
      await this.start();
    }
    return this.isPlaying;
  }
}

// ======================================================
// 2. Corações caindo em Canvas (suave para celular)
// ======================================================
function initFallingHearts() {
  const canvas = document.getElementById('hearts-canvas');
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const colors = [
    'rgba(244, 114, 182, 0.45)',
    'rgba(251, 207, 232, 0.40)',
    'rgba(219, 39, 119, 0.35)',
    'rgba(255, 182, 217, 0.42)',
  ];

  const hearts = Array.from({ length: 24 }, (_, i) => ({
    x: Math.random(),
    y: Math.random(),
    size: 7 + (i % 5) * 2.4,
    speedY: 0.00055 + Math.random() * 0.00075,
    swayAmp: 0.008 + Math.random() * 0.012,
    swaySpeed: 0.8 + Math.random() * 1.2,
    phase: Math.random() * Math.PI * 2,
    rot: (Math.random() - 0.5) * 0.4,
    color: colors[i % colors.length],
  }));

  function resize() {
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawHeart(x, y, size, rotation, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.fillStyle = color;
    ctx.beginPath();
    const s = size * 0.5;
    ctx.moveTo(0, s * 0.6);
    ctx.bezierCurveTo(-s * 1.2, -s * 0.3, -s * 0.6, -s * 1.4, 0, -s * 0.5);
    ctx.bezierCurveTo(s * 0.6, -s * 1.4, s * 1.2, -s * 0.3, 0, s * 0.6);
    ctx.fill();
    ctx.restore();
  }

  let lastTime = performance.now();
  function animate(now) {
    const dt = Math.min(now - lastTime, 50);
    lastTime = now;
    const t = now * 0.001;

    ctx.clearRect(0, 0, width, height);

    for (const h of hearts) {
      h.y += h.speedY * (dt / 16.67);
      if (h.y > 1.08) {
        h.y = -0.06;
        h.x = Math.random();
      }
      const px = (h.x + Math.sin(t * h.swaySpeed + h.phase) * h.swayAmp) * width;
      const py = h.y * height;
      drawHeart(px, py, h.size, h.rot + Math.sin(t + h.phase) * 0.12, h.color);
    }

    requestAnimationFrame(animate);
  }

  resize();
  window.addEventListener('resize', resize, { passive: true });
  requestAnimationFrame(animate);
}

// ======================================================
// 3. Regra de data: 23/12/2026 vs após 23/12/2026
// ======================================================
function renderDateMessage() {
  const titleEl = document.getElementById('date-message');
  const subEl = document.getElementById('date-sub');

  const now = new Date();
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startMidnight = new Date(2026, 10, 23); // 23/11/2026 (mês 10 = novembro)
  const oneMonthCutoff = new Date(2026, 11, 23); // 23/12/2026 (mês 11 = dezembro)

  if (todayMidnight <= oneMonthCutoff) {
    titleEl.textContent = 'Hoje faz 1 mês que nos conhecemos ❤️';
    subEl.textContent = 'Desde 23/11/2026';
  } else {
    const days = Math.floor((todayMidnight - startMidnight) / 86400000);
    titleEl.textContent = `${days} dias desde que nos conhecemos ❤️`;
    subEl.textContent = 'Contando cada dia desde 23/11/2026';
  }
}

// ======================================================
// 4. Fluxo interativo (Envelope -> Motivos -> Final)
// ======================================================
function initApp() {
  initFallingHearts();
  renderDateMessage();

  const musicBox = new MusicBox();
  const envelopeScreen = document.getElementById('envelope-screen');
  const letterScreen = document.getElementById('letter-screen');
  const envelopeBtn = document.getElementById('envelope-btn');
  const musicToggleBtn = document.getElementById('music-toggle');
  const musicIcon = document.getElementById('music-icon');
  const musicLabel = document.getElementById('music-label');

  const firstReasons = [
    'Você é linda ❤️',
    'Você é inteligente ❤️',
    'Você é estudiosa ❤️',
  ];

  const extraReasons = [
    'Você é cheirosa ❤️',
    'Você é esperta ❤️',
    'Você é educada ❤️',
    'Você é uma pessoa incrível de se ter por perto ❤️',
    'Você é incrível ❤️',
    'Eu estou apaixonado por você ❤️',
    'A cada dia que passa, meu amor por você só aumenta ❤️',
    'Espero te ver logo, meu amor, estou morrendo de saudades ❤️',
  ];

  let phase = 'first'; // 'first' | 'twist' | 'extra' | 'finale'
  let cardIndex = 0;
  let envelopeOpened = false;
  let isTransitioning = false;

  const reasonsSection = document.getElementById('reasons-section');
  const reasonsHeading = document.getElementById('reasons-heading');
  const reasonStage = document.getElementById('reason-stage');
  const twistSection = document.getElementById('twist-section');
  const moreBtn = document.getElementById('more-btn');
  const finaleSection = document.getElementById('finale');
  const finaleLine1 = document.getElementById('finale-line-1');

  function updateMusicButton(playing) {
    musicToggleBtn.setAttribute('aria-pressed', String(!playing));
    musicToggleBtn.setAttribute('aria-label', playing ? 'Pausar música' : 'Tocar música');
    musicIcon.textContent = playing ? '🔊' : '🔇';
    musicLabel.textContent = playing ? 'Pausar' : 'Tocar';
  }

  function renderCurrentCard() {
    const list = phase === 'first' ? firstReasons : extraReasons;
    const phrase = list[cardIndex];

    const cardBtn = document.createElement('button');
    cardBtn.type = 'button';
    cardBtn.className = 'reason-card';

    const badge = document.createElement('span');
    badge.className = 'reason-badge';
    badge.textContent =
      phase === 'first'
        ? `Carta ${cardIndex + 1} de ${firstReasons.length}`
        : `Carta ${cardIndex + 1} de ${extraReasons.length}`;

    const text = document.createElement('p');
    text.className = 'reason-phrase';
    text.textContent = phrase;

    const tap = document.createElement('span');
    tap.className = 'reason-tap';
    tap.textContent = 'Toque para abrir a próxima 💌';

    cardBtn.appendChild(badge);
    cardBtn.appendChild(text);
    cardBtn.appendChild(tap);

    cardBtn.addEventListener('click', () => {
      if (isTransitioning) return;
      isTransitioning = true;
      cardBtn.classList.add('leaving');

      window.setTimeout(() => {
        isTransitioning = false;
        advanceCard();
      }, 220);
    });

    reasonStage.innerHTML = '';
    reasonStage.appendChild(cardBtn);
  }

  function advanceCard() {
    if (phase === 'first') {
      if (cardIndex < firstReasons.length - 1) {
        cardIndex += 1;
        renderCurrentCard();
      } else {
        phase = 'twist';
        reasonsSection.classList.add('hidden');
        twistSection.classList.remove('hidden');
      }
      return;
    }

    if (phase === 'extra') {
      if (cardIndex < extraReasons.length - 1) {
        cardIndex += 1;
        renderCurrentCard();
      } else {
        phase = 'finale';
        reasonsSection.classList.add('hidden');
        finaleSection.classList.remove('hidden');
        window.setTimeout(() => {
          finaleLine1.classList.add('visible');
        }, 250);
      }
    }
  }

  renderCurrentCard();

  envelopeBtn.addEventListener('click', async () => {
    if (envelopeOpened) return;
    envelopeOpened = true;

    envelopeBtn.classList.add('opening');

    // Inicia a música diretamente no gesto de toque
    try {
      await musicBox.start();
      updateMusicButton(true);
    } catch {
      updateMusicButton(false);
    }

    musicToggleBtn.classList.remove('hidden');

    window.setTimeout(() => {
      envelopeScreen.classList.add('hidden');
      letterScreen.classList.remove('hidden');
    }, 780);
  });

  musicToggleBtn.addEventListener('click', async () => {
    const playing = await musicBox.toggle();
    updateMusicButton(playing);
  });

  moreBtn.addEventListener('click', () => {
    phase = 'extra';
    cardIndex = 0;
    twistSection.classList.add('hidden');
    reasonsHeading.textContent = 'Mais motivos pelos quais gosto de você';
    reasonsSection.classList.remove('hidden');
    renderCurrentCard();
  });
}

document.addEventListener('DOMContentLoaded', initApp);

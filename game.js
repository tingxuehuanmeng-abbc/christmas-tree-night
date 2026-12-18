const canvas = document.getElementById("sceneCanvas");
const ctx = canvas.getContext("2d");
const scene = document.getElementById("scene");
const musicButton = document.getElementById("musicButton");
const musicIcon = document.getElementById("musicIcon");
const musicLabel = document.getElementById("musicLabel");
const soundNote = document.getElementById("soundNote");
const lightsButton = document.getElementById("lightsButton");
const lightsLabel = document.getElementById("lightsLabel");

let width = 0;
let height = 0;
let dpr = 1;
let lastFrame = 0;
let elapsed = 0;
let lightsOn = false;
let musicPlaying = false;
let audioContext;
let scheduler;
let nextNoteTime = 0;
let noteIndex = 0;

const snow = [];
const stars = [];
const melody = [
  784, 659, 587, 523, 587, 659, 784, 659,
  880, 784, 659, 587, 523, 587, 659, 784,
  988, 880, 784, 659, 587, 659, 784, 587,
  659, 784, 880, 784, 659, 587, 523, 523
];
const ornaments = [
  [0.00, 0.21, "#e9c779"], [-0.12, 0.39, "#a84d4d"], [0.13, 0.48, "#d7b86f"],
  [-0.22, 0.61, "#d5a74e"], [0.06, 0.65, "#b24f4a"], [0.23, 0.73, "#d8c28c"],
  [-0.32, 0.82, "#c77c59"], [-0.12, 0.85, "#e5bf70"], [0.15, 0.87, "#a64c4b"],
  [0.34, 0.84, "#dfc27e"], [0.00, 0.94, "#c89b56"]
];

function resize() {
  const rect = scene.getBoundingClientRect();
  width = rect.width;
  height = rect.height;
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  makeSnow();
  makeStars();
  draw();
}

function makeSnow() {
  snow.length = 0;
  const count = Math.max(75, Math.round((width * height) / 4200));
  for (let i = 0; i < count; i++) {
    snow.push({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 2.2 + 0.45,
      speed: Math.random() * 22 + 12,
      drift: Math.random() * 11 + 4,
      phase: Math.random() * Math.PI * 2,
      alpha: Math.random() * 0.56 + 0.22
    });
  }
}

function makeStars() {
  stars.length = 0;
  for (let i = 0; i < 54; i++) {
    stars.push({
      x: Math.random() * width,
      y: Math.random() * height * 0.72,
      r: Math.random() * 1.15 + 0.3,
      phase: Math.random() * Math.PI * 2
    });
  }
}

function roundedTreePath(cx, top, treeWidth, treeHeight) {
  const bottom = top + treeHeight;
  ctx.beginPath();
  ctx.moveTo(cx, top);
  ctx.bezierCurveTo(cx - treeWidth * 0.035, top + treeHeight * 0.07, cx - treeWidth * 0.23, top + treeHeight * 0.31, cx - treeWidth * 0.3, top + treeHeight * 0.35);
  ctx.bezierCurveTo(cx - treeWidth * 0.21, top + treeHeight * 0.36, cx - treeWidth * 0.16, top + treeHeight * 0.35, cx - treeWidth * 0.14, top + treeHeight * 0.37);
  ctx.bezierCurveTo(cx - treeWidth * 0.22, top + treeHeight * 0.52, cx - treeWidth * 0.36, top + treeHeight * 0.58, cx - treeWidth * 0.43, top + treeHeight * 0.61);
  ctx.bezierCurveTo(cx - treeWidth * 0.31, top + treeHeight * 0.64, cx - treeWidth * 0.23, top + treeHeight * 0.62, cx - treeWidth * 0.21, top + treeHeight * 0.65);
  ctx.bezierCurveTo(cx - treeWidth * 0.3, top + treeHeight * 0.8, cx - treeWidth * 0.47, top + treeHeight * 0.86, cx - treeWidth * 0.52, top + treeHeight * 0.89);
  ctx.quadraticCurveTo(cx - treeWidth * 0.54, bottom, cx - treeWidth * 0.39, bottom);
  ctx.lineTo(cx + treeWidth * 0.39, bottom);
  ctx.quadraticCurveTo(cx + treeWidth * 0.54, bottom, cx + treeWidth * 0.52, top + treeHeight * 0.89);
  ctx.bezierCurveTo(cx + treeWidth * 0.47, top + treeHeight * 0.86, cx + treeWidth * 0.3, top + treeHeight * 0.8, cx + treeWidth * 0.21, top + treeHeight * 0.65);
  ctx.bezierCurveTo(cx + treeWidth * 0.23, top + treeHeight * 0.62, cx + treeWidth * 0.31, top + treeHeight * 0.64, cx + treeWidth * 0.43, top + treeHeight * 0.61);
  ctx.bezierCurveTo(cx + treeWidth * 0.36, top + treeHeight * 0.58, cx + treeWidth * 0.22, top + treeHeight * 0.52, cx + treeWidth * 0.14, top + treeHeight * 0.37);
  ctx.bezierCurveTo(cx + treeWidth * 0.16, top + treeHeight * 0.35, cx + treeWidth * 0.21, top + treeHeight * 0.36, cx + treeWidth * 0.3, top + treeHeight * 0.35);
  ctx.bezierCurveTo(cx + treeWidth * 0.23, top + treeHeight * 0.31, cx + treeWidth * 0.035, top + treeHeight * 0.07, cx, top);
  ctx.closePath();
}

function drawTree(cx, top, treeWidth, treeHeight) {
  const bottom = top + treeHeight;
  const glow = ctx.createRadialGradient(cx, top + treeHeight * 0.57, 8, cx, top + treeHeight * 0.57, treeWidth * 0.86);
  glow.addColorStop(0, lightsOn ? "rgba(248, 194, 104, 0.19)" : "rgba(123, 171, 146, 0.12)");
  glow.addColorStop(1, "rgba(27, 38, 48, 0)");
  ctx.fillStyle = glow;
  ctx.fillRect(cx - treeWidth, top - 40, treeWidth * 2, treeHeight + 110);

  const trunkWidth = treeWidth * 0.13;
  const trunkHeight = treeHeight * 0.14;
  const trunk = ctx.createLinearGradient(cx - trunkWidth / 2, 0, cx + trunkWidth / 2, 0);
  trunk.addColorStop(0, "#4a352d");
  trunk.addColorStop(0.5, "#76503b");
  trunk.addColorStop(1, "#3d302b");
  ctx.fillStyle = trunk;
  ctx.fillRect(cx - trunkWidth / 2, bottom - treeHeight * 0.05, trunkWidth, trunkHeight);

  roundedTreePath(cx, top, treeWidth, treeHeight);
  const leaves = ctx.createLinearGradient(cx - treeWidth * 0.5, top, cx + treeWidth * 0.5, bottom);
  leaves.addColorStop(0, "#3b705e");
  leaves.addColorStop(0.5, "#285548");
  leaves.addColorStop(1, "#183d38");
  ctx.fillStyle = leaves;
  ctx.shadowColor = "rgba(3, 10, 13, 0.5)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 12;
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;

  ctx.save();
  roundedTreePath(cx, top, treeWidth, treeHeight);
  ctx.clip();
  const garland = ctx.createLinearGradient(cx - treeWidth * 0.38, top, cx + treeWidth * 0.38, bottom);
  garland.addColorStop(0, lightsOn ? "rgba(255, 219, 145, .88)" : "rgba(205, 196, 159, .4)");
  garland.addColorStop(0.55, lightsOn ? "rgba(255, 237, 177, .72)" : "rgba(205, 196, 159, .28)");
  garland.addColorStop(1, lightsOn ? "rgba(225, 167, 92, .82)" : "rgba(205, 196, 159, .34)");
  ctx.strokeStyle = garland;
  ctx.lineWidth = Math.max(1.4, treeWidth * 0.009);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - treeWidth * 0.44, top + treeHeight * 0.29);
  ctx.bezierCurveTo(cx + treeWidth * 0.24, top + treeHeight * 0.35, cx + treeWidth * 0.27, top + treeHeight * 0.44, cx - treeWidth * 0.4, top + treeHeight * 0.53);
  ctx.bezierCurveTo(cx - treeWidth * 0.12, top + treeHeight * 0.57, cx + treeWidth * 0.42, top + treeHeight * 0.61, cx + treeWidth * 0.43, top + treeHeight * 0.68);
  ctx.bezierCurveTo(cx + treeWidth * 0.4, top + treeHeight * 0.77, cx - treeWidth * 0.26, top + treeHeight * 0.83, cx - treeWidth * 0.49, top + treeHeight * 0.9);
  ctx.stroke();
  ctx.restore();

  for (const [ox, oy, color] of ornaments) {
    const x = cx + ox * treeWidth;
    const y = top + oy * treeHeight;
    const radius = Math.max(3, treeWidth * 0.019);
    ctx.beginPath();
    ctx.fillStyle = color;
    ctx.shadowColor = lightsOn ? color : "transparent";
    ctx.shadowBlur = lightsOn ? 17 + Math.sin(elapsed * 2 + oy * 9) * 5 : 0;
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.beginPath();
    ctx.fillStyle = "rgba(255, 247, 219, 0.58)";
    ctx.arc(x - radius * 0.28, y - radius * 0.3, radius * 0.23, 0, Math.PI * 2);
    ctx.fill();
  }

  const starRadius = Math.max(10, treeWidth * 0.055);
  ctx.save();
  ctx.translate(cx, top + 2);
  ctx.rotate(Math.sin(elapsed * 0.45) * 0.07);
  ctx.shadowColor = "#f3ca79";
  ctx.shadowBlur = lightsOn ? 32 : 20;
  ctx.fillStyle = "#f4d28c";
  drawStar(0, 0, starRadius, starRadius * 0.45, 5);
  ctx.fill();
  ctx.restore();
}

function drawStar(cx, cy, outer, inner, points) {
  ctx.beginPath();
  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 === 0 ? outer : inner;
    const angle = -Math.PI / 2 + (i * Math.PI) / points;
    const x = cx + Math.cos(angle) * radius;
    const y = cy + Math.sin(angle) * radius;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
}

function drawBackground() {
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, "#192437");
  sky.addColorStop(0.52, "#293744");
  sky.addColorStop(1, "#46504f");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  const aurora = ctx.createRadialGradient(width * 0.5, height * 0.45, 2, width * 0.5, height * 0.45, width * 0.55);
  aurora.addColorStop(0, "rgba(136, 158, 143, 0.16)");
  aurora.addColorStop(1, "rgba(136, 158, 143, 0)");
  ctx.fillStyle = aurora;
  ctx.fillRect(0, 0, width, height);

  for (const star of stars) {
    ctx.globalAlpha = 0.24 + (Math.sin(elapsed * 0.8 + star.phase) + 1) * 0.2;
    ctx.fillStyle = "#fff0d3";
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const moonX = width * 0.79;
  const moonY = height * 0.23;
  const moonR = Math.min(width, height) * 0.046;
  const moonGlow = ctx.createRadialGradient(moonX, moonY, moonR * 0.3, moonX, moonY, moonR * 4.5);
  moonGlow.addColorStop(0, "rgba(240, 224, 192, 0.18)");
  moonGlow.addColorStop(1, "rgba(240, 224, 192, 0)");
  ctx.fillStyle = moonGlow;
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonR * 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(246, 232, 205, 0.75)";
  ctx.beginPath();
  ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
  ctx.fill();

  const hill = ctx.createLinearGradient(0, height * 0.77, 0, height);
  hill.addColorStop(0, "#c4c6bc");
  hill.addColorStop(1, "#8f9997");
  ctx.fillStyle = hill;
  ctx.beginPath();
  ctx.moveTo(0, height * 0.88);
  ctx.bezierCurveTo(width * 0.2, height * 0.8, width * 0.3, height * 0.87, width * 0.5, height * 0.84);
  ctx.bezierCurveTo(width * 0.72, height * 0.81, width * 0.87, height * 0.88, width, height * 0.8);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = "rgba(249, 246, 230, 0.48)";
  ctx.beginPath();
  ctx.moveTo(0, height * 0.91);
  ctx.bezierCurveTo(width * 0.2, height * 0.84, width * 0.3, height * 0.9, width * 0.5, height * 0.88);
  ctx.bezierCurveTo(width * 0.72, height * 0.86, width * 0.87, height * 0.92, width, height * 0.84);
  ctx.lineTo(width, height * 0.89);
  ctx.bezierCurveTo(width * 0.76, height * 0.96, width * 0.64, height * 0.91, width * 0.43, height * 0.95);
  ctx.bezierCurveTo(width * 0.25, height * 0.98, width * 0.13, height * 0.91, 0, height * 0.97);
  ctx.closePath();
  ctx.fill();
}

function update(dt) {
  elapsed += dt;
  for (const flake of snow) {
    flake.y += flake.speed * dt;
    flake.x += Math.sin(elapsed * 0.55 + flake.phase) * flake.drift * dt;
    if (flake.y > height + 5) {
      flake.y = -5;
      flake.x = Math.random() * width;
    }
    if (flake.x < -5) flake.x = width + 5;
    if (flake.x > width + 5) flake.x = -5;
  }
}

function draw() {
  ctx.clearRect(0, 0, width, height);
  drawBackground();

  const treeHeight = Math.min(height * 0.63, width * 0.62);
  const treeWidth = Math.min(width * 0.43, treeHeight * 0.78);
  const cx = width * 0.56;
  const top = height * 0.22;
  drawTree(cx, top, treeWidth, treeHeight);

  for (const flake of snow) {
    ctx.globalAlpha = flake.alpha;
    ctx.fillStyle = "#fffaf1";
    ctx.beginPath();
    ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function frame(now) {
  const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 0;
  lastFrame = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

function playBell(frequency, start, duration, volume, harmonic = 2) {
  const oscillator = audioContext.createOscillator();
  const overtone = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const overtoneGain = audioContext.createGain();
  oscillator.type = "sine";
  overtone.type = "sine";
  oscillator.frequency.setValueAtTime(frequency, start);
  overtone.frequency.setValueAtTime(frequency * harmonic, start);
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.linearRampToValueAtTime(volume, start + 0.018);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  overtoneGain.gain.setValueAtTime(0.0001, start);
  overtoneGain.gain.linearRampToValueAtTime(volume * 0.22, start + 0.012);
  overtoneGain.gain.exponentialRampToValueAtTime(0.0001, start + duration * 0.65);
  oscillator.connect(gain).connect(audioContext.destination);
  overtone.connect(overtoneGain).connect(audioContext.destination);
  oscillator.start(start);
  overtone.start(start);
  oscillator.stop(start + duration + 0.03);
  overtone.stop(start + duration + 0.03);
}

function scheduleMusic() {
  if (!musicPlaying || !audioContext) return;
  while (nextNoteTime < audioContext.currentTime + 0.18) {
    const frequency = melody[noteIndex % melody.length];
    if (frequency) {
      playBell(frequency, nextNoteTime, 0.78, 0.11, 2);
      if (noteIndex % 4 === 0) {
        playBell(frequency / 2, nextNoteTime, 1.7, 0.035, 1.5);
      }
    }
    nextNoteTime += 0.43;
    noteIndex += 1;
  }
}

async function toggleMusic() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (musicPlaying) {
    musicPlaying = false;
    window.clearInterval(scheduler);
    await audioContext.suspend();
    musicButton.classList.remove("playing");
    musicButton.setAttribute("aria-label", "播放圣诞旋律");
    musicIcon.textContent = "♫";
    musicLabel.textContent = "播放旋律";
    soundNote.textContent = "原创铃音 · 已暂停";
    return;
  }

  await audioContext.resume();
  musicPlaying = true;
  nextNoteTime = audioContext.currentTime + 0.08;
  musicButton.classList.add("playing");
  musicButton.setAttribute("aria-label", "暂停圣诞旋律");
  musicIcon.textContent = "Ⅱ";
  musicLabel.textContent = "暂停旋律";
  soundNote.textContent = "原创铃音 · 正在播放";
  scheduleMusic();
  scheduler = window.setInterval(scheduleMusic, 40);
}

function toggleLights() {
  lightsOn = !lightsOn;
  lightsButton.classList.toggle("lit", lightsOn);
  lightsButton.setAttribute("aria-pressed", String(lightsOn));
  lightsLabel.textContent = lightsOn ? "熄灭树灯" : "点亮树灯";
}

musicButton.addEventListener("click", toggleMusic);
lightsButton.addEventListener("click", toggleLights);
window.addEventListener("resize", resize);
resize();
requestAnimationFrame(frame);

(() => {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const stepPill = document.getElementById("step-pill");
  const tutorialText = document.getElementById("tutorial-text");
  const completionOverlay = document.getElementById("completion-overlay");
  const replayBtn = document.getElementById("replay-btn");
  const resetBtn = document.getElementById("reset-btn");
  const soundToggle = document.getElementById("sound-toggle");

  // Three core pigments arranged around the capstan (120 deg apart)
  const PIGMENTS = [
    { name: "CYAN", hex: "#22d3ee", glow: "rgba(34, 211, 238, 0.45)" },
    { name: "MAGENTA", hex: "#e879f9", glow: "rgba(232, 121, 249, 0.45)" },
    { name: "AMBER", hex: "#fbbf24", glow: "rgba(251, 191, 36, 0.45)" },
  ];

  const CAPSTAN = { x: 290, y: 300, radius: 112, hubRadius: 38 };
  const MECHANISM = { x: 675, y: 300, radius: 64 };
  const TARGET_PIGMENT_INDEX = 2; // AMBER

  let soundEnabled = true;
  let audioCtx = null;

  function ensureAudio() {
    if (!soundEnabled) return null;
    if (!audioCtx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) audioCtx = new AudioContext();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function playTick() {
    const ac = ensureAudio();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(520, ac.currentTime);
    osc.frequency.exponentialRampToValueAtTime(180, ac.currentTime + 0.035);
    gain.gain.setValueAtTime(0.08, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.035);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + 0.04);
  }

  function playActivate(success) {
    const ac = ensureAudio();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = success ? "sine" : "sawtooth";
    if (success) {
      osc.frequency.setValueAtTime(330, ac.currentTime);
      osc.frequency.exponentialRampToValueAtTime(660, ac.currentTime + 0.18);
    } else {
      osc.frequency.setValueAtTime(160, ac.currentTime);
      osc.frequency.exponentialRampToValueAtTime(110, ac.currentTime + 0.12);
    }
    gain.gain.setValueAtTime(0.12, ac.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.22);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start();
    osc.stop(ac.currentTime + 0.24);
  }

  const state = {
    angle: 0, // radians
    angularVelocity: 0,
    totalRotated: 0,
    hasRotatedEnough: false,
    activated: false,
    pulse: 0,
    hubPress: 0,
    conduitFlow: 0,
    lastDetent: 0,
    dragging: false,
    lastPointerAngle: 0,
    keys: { left: false, right: false },
  };

  function resetPhase() {
    state.angle = 0;
    state.angularVelocity = 0;
    state.totalRotated = 0;
    state.hasRotatedEnough = false;
    state.activated = false;
    state.pulse = 0;
    state.hubPress = 0;
    state.conduitFlow = 0;
    state.lastDetent = 0;
    completionOverlay.classList.add("hidden");
    updateTutorialUI();
  }

  function getActivePigmentIndex() {
    // Normalize angle to [0, 2*PI)
    const twoPi = Math.PI * 2;
    const norm = ((state.angle % twoPi) + twoPi) % twoPi;
    const sector = (Math.round((norm / twoPi) * 3) % 3 + 3) % 3;
    return sector;
  }

  function updateTutorialUI() {
    if (state.activated) {
      stepPill.textContent = "COMPLETE";
      tutorialText.innerHTML = "Mechanism activated! Conduit powered.";
      return;
    }

    const activeIdx = getActivePigmentIndex();
    const targetName = PIGMENTS[TARGET_PIGMENT_INDEX].name;

    if (!state.hasRotatedEnough) {
      stepPill.textContent = "STEP 1 / 2";
      tutorialText.innerHTML =
        'Rotate the Capstan: drag the wheel or press <kbd>A</kbd> / <kbd>D</kbd> (or <kbd>←</kbd> / <kbd>→</kbd>).';
    } else if (activeIdx !== TARGET_PIGMENT_INDEX) {
      stepPill.textContent = "STEP 2 / 2";
      tutorialText.innerHTML = `Align the pigment to <strong>${targetName}</strong> to match the target mechanism.`;
    } else {
      stepPill.textContent = "STEP 2 / 2";
      tutorialText.innerHTML =
        'Pigment aligned! Press <kbd>Space</kbd> or <strong>Click the Center Hub</strong> to activate.';
    }
  }

  function tryActivate() {
    if (state.activated) return;
    state.hubPress = 1;
    const activeIdx = getActivePigmentIndex();
    if (activeIdx === TARGET_PIGMENT_INDEX) {
      state.activated = true;
      playActivate(true);
      updateTutorialUI();
      setTimeout(() => {
        completionOverlay.classList.remove("hidden");
      }, 650);
    } else {
      playActivate(false);
    }
  }

  // Pointer helpers
  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener("pointerdown", (e) => {
    const pos = getCanvasPos(e);
    const dx = pos.x - CAPSTAN.x;
    const dy = pos.y - CAPSTAN.y;
    const dist = Math.hypot(dx, dy);

    if (dist <= CAPSTAN.hubRadius) {
      tryActivate();
      return;
    }

    if (dist <= CAPSTAN.radius + 36 && !state.activated) {
      state.dragging = true;
      state.lastPointerAngle = Math.atan2(dy, dx);
      canvas.classList.add("dragging");
      canvas.setPointerCapture(e.pointerId);
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!state.dragging || state.activated) return;
    const pos = getCanvasPos(e);
    const dx = pos.x - CAPSTAN.x;
    const dy = pos.y - CAPSTAN.y;
    const currentAngle = Math.atan2(dy, dx);
    let delta = currentAngle - state.lastPointerAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;

    state.angle += delta;
    state.totalRotated += Math.abs(delta);
    state.angularVelocity = delta * 12;
    state.lastPointerAngle = currentAngle;
  });

  function endDrag() {
    state.dragging = false;
    canvas.classList.remove("dragging");
  }

  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  window.addEventListener("keydown", (e) => {
    if (e.key === "a" || e.key === "A" || e.key === "ArrowLeft") {
      state.keys.left = true;
    } else if (e.key === "d" || e.key === "D" || e.key === "ArrowRight") {
      state.keys.right = true;
    } else if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      tryActivate();
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.key === "a" || e.key === "A" || e.key === "ArrowLeft") {
      state.keys.left = false;
    } else if (e.key === "d" || e.key === "D" || e.key === "ArrowRight") {
      state.keys.right = false;
    }
  });

  replayBtn.addEventListener("click", resetPhase);
  resetBtn.addEventListener("click", resetPhase);
  soundToggle.addEventListener("click", () => {
    soundEnabled = !soundEnabled;
    soundToggle.textContent = soundEnabled ? "🔊" : "🔇";
  });

  function update(dt) {
    state.pulse += dt * 3;
    state.hubPress = Math.max(0, state.hubPress - dt * 4);

    if (!state.activated) {
      const accel = 7.5;
      if (state.keys.left) state.angularVelocity -= accel * dt;
      if (state.keys.right) state.angularVelocity += accel * dt;

      if (!state.dragging) {
        state.angle += state.angularVelocity * dt;
        state.totalRotated += Math.abs(state.angularVelocity * dt);
        state.angularVelocity *= Math.pow(0.06, dt);
      }

      if (!state.hasRotatedEnough && state.totalRotated > 1.2) {
        state.hasRotatedEnough = true;
        updateTutorialUI();
      }

      const detent = Math.round((state.angle / (Math.PI * 2)) * 12);
      if (detent !== state.lastDetent) {
        state.lastDetent = detent;
        playTick();
        updateTutorialUI();
      }
    } else {
      state.conduitFlow = Math.min(1, state.conduitFlow + dt * 1.8);
    }
  }

  function drawGrid() {
    ctx.strokeStyle = "rgba(255, 255, 255, 0.03)";
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += 40) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, canvas.height);
      ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += 40) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(canvas.width, y);
      ctx.stroke();
    }
  }

  function drawConduit(activePigment) {
    const startX = CAPSTAN.x + CAPSTAN.radius + 10;
    const endX = MECHANISM.x - MECHANISM.radius - 10;
    const y = CAPSTAN.y;

    // Outer pipe
    ctx.strokeStyle = "#263140";
    ctx.lineWidth = 16;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(startX, y);
    ctx.lineTo(endX, y);
    ctx.stroke();

    // Inner pigment flow
    const isMatched = getActivePigmentIndex() === TARGET_PIGMENT_INDEX;
    const flowColor = state.activated
      ? PIGMENTS[TARGET_PIGMENT_INDEX].hex
      : isMatched
      ? activePigment.glow
      : "rgba(100, 116, 139, 0.25)";

    ctx.strokeStyle = flowColor;
    ctx.lineWidth = state.activated ? 8 : 5;
    ctx.beginPath();
    ctx.moveTo(startX, y);
    const currentEnd = state.activated
      ? startX + (endX - startX) * state.conduitFlow
      : endX;
    ctx.lineTo(currentEnd, y);
    ctx.stroke();
  }

  function drawCapstan(activePigment) {
    ctx.save();
    ctx.translate(CAPSTAN.x, CAPSTAN.y);

    // Outer ring glow
    ctx.beginPath();
    ctx.arc(0, 0, CAPSTAN.radius + 16, 0, Math.PI * 2);
    ctx.strokeStyle = activePigment.glow;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Rotating wheel & 3 pigment sectors
    ctx.save();
    ctx.rotate(state.angle);

    for (let i = 0; i < 3; i++) {
      const a0 = (i * Math.PI * 2) / 3 - Math.PI / 3;
      const a1 = ((i + 1) * Math.PI * 2) / 3 - Math.PI / 3;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, CAPSTAN.radius, a0, a1);
      ctx.closePath();
      ctx.fillStyle = "rgba(25, 33, 44, 0.9)";
      ctx.fill();
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Pigment node on each arm
      const mid = (a0 + a1) / 2;
      const nx = Math.cos(mid) * (CAPSTAN.radius - 26);
      const ny = Math.sin(mid) * (CAPSTAN.radius - 26);
      ctx.beginPath();
      ctx.arc(nx, ny, 14, 0, Math.PI * 2);
      ctx.fillStyle = PIGMENTS[i].hex;
      ctx.fill();
      ctx.strokeStyle = "#0f172a";
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Capstan handles
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * (CAPSTAN.radius - 4), Math.sin(a) * (CAPSTAN.radius - 4));
      ctx.lineTo(Math.cos(a) * (CAPSTAN.radius + 22), Math.sin(a) * (CAPSTAN.radius + 22));
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";
      ctx.stroke();
    }

    ctx.restore();

    // Top alignment pointer
    ctx.beginPath();
    ctx.moveTo(0, -CAPSTAN.radius - 24);
    ctx.lineTo(-10, -CAPSTAN.radius - 8);
    ctx.lineTo(10, -CAPSTAN.radius - 8);
    ctx.closePath();
    ctx.fillStyle = activePigment.hex;
    ctx.fill();

    // Center Hub (Activate button)
    const hubScale = 1 - state.hubPress * 0.08;
    ctx.scale(hubScale, hubScale);
    ctx.beginPath();
    ctx.arc(0, 0, CAPSTAN.hubRadius, 0, Math.PI * 2);
    ctx.fillStyle = state.activated ? "#10b981" : "#1e293b";
    ctx.fill();
    ctx.strokeStyle = activePigment.hex;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 11px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(state.activated ? "ACTIVE" : "ENGAGE", 0, 0);

    ctx.restore();
  }

  function drawMechanism() {
    const target = PIGMENTS[TARGET_PIGMENT_INDEX];
    ctx.save();
    ctx.translate(MECHANISM.x, MECHANISM.y);

    // Outer housing
    ctx.beginPath();
    ctx.arc(0, 0, MECHANISM.radius + 10, 0, Math.PI * 2);
    ctx.fillStyle = "#1a222d";
    ctx.fill();
    ctx.strokeStyle = state.activated ? "#34d399" : "#334155";
    ctx.lineWidth = 4;
    ctx.stroke();

    // Target pigment core
    const pulseR = state.activated ? 4 * Math.sin(state.pulse) : 0;
    ctx.beginPath();
    ctx.arc(0, 0, MECHANISM.radius - 14 + pulseR, 0, Math.PI * 2);
    ctx.fillStyle = state.activated ? target.hex : "rgba(251, 191, 36, 0.2)";
    ctx.fill();
    ctx.strokeStyle = target.hex;
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 12px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("TARGET: " + target.name, 0, MECHANISM.radius + 32);

    ctx.restore();
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    update(dt);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid();

    const activePigment = PIGMENTS[getActivePigmentIndex()];
    drawConduit(activePigment);
    drawCapstan(activePigment);
    drawMechanism();

    requestAnimationFrame(loop);
  }

  updateTutorialUI();
  requestAnimationFrame(loop);
})();

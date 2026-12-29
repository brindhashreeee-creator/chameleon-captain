(() => {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const phaseTitle = document.getElementById("phase-title");
  const tabPhase1 = document.getElementById("tab-phase-1");
  const tabPhase2 = document.getElementById("tab-phase-2");
  const stepPill = document.getElementById("step-pill");
  const tutorialText = document.getElementById("tutorial-text");
  const completionOverlay = document.getElementById("completion-overlay");
  const completionBadge = document.getElementById("completion-badge");
  const completionTitle = document.getElementById("completion-title");
  const completionDesc = document.getElementById("completion-desc");
  const replayBtn = document.getElementById("replay-btn");
  const nextPhaseBtn = document.getElementById("next-phase-btn");
  const resetBtn = document.getElementById("reset-btn");
  const soundToggle = document.getElementById("sound-toggle");

  // Phase 1 constants
  const PIGMENTS = [
    { name: "CYAN", hex: "#22d3ee", glow: "rgba(34, 211, 238, 0.45)" },
    { name: "MAGENTA", hex: "#e879f9", glow: "rgba(232, 121, 249, 0.45)" },
    { name: "AMBER", hex: "#fbbf24", glow: "rgba(251, 191, 36, 0.45)" },
  ];
  const CAPSTAN = { x: 290, y: 300, radius: 112, hubRadius: 38 };
  const MECHANISM = { x: 675, y: 300, radius: 64 };
  const TARGET_PIGMENT_INDEX = 2; // AMBER

  // Phase 2 constants
  const RATCHET = { x: 250, y: 305, radius: 108, hubRadius: 34 };

  let soundEnabled = true;
  let audioCtx = null;
  let currentPhase = 1;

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

  function playTick(pitch = 520) {
    const ac = ensureAudio();
    if (!ac) return;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(pitch, ac.currentTime);
    osc.frequency.exponentialRampToValueAtTime(pitch * 0.35, ac.currentTime + 0.035);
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
    angle: 0,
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

    // Phase 2 specific
    lastDirection: 0, // 1 = CW, -1 = CCW, 0 = none
    upperVineGrowth: 0.25, // 0..1 (grows on CW)
    lowerVineGrowth: 0.25, // 0..1 (grows on CCW)
    cwExplored: false,
    ccwTargetReached: false,
  };

  function setPhase(phase) {
    currentPhase = phase;
    tabPhase1.classList.toggle("active", phase === 1);
    tabPhase2.classList.toggle("active", phase === 2);
    phaseTitle.textContent =
      phase === 1 ? "Capstan Introduction" : "Ratchet Rotation";
    resetPhase();
  }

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
    state.lastDirection = 0;
    state.upperVineGrowth = 0.25;
    state.lowerVineGrowth = 0.25;
    state.cwExplored = false;
    state.ccwTargetReached = false;
    completionOverlay.classList.add("hidden");
    updateTutorialUI();
  }

  function getActivePigmentIndex() {
    const twoPi = Math.PI * 2;
    const norm = ((state.angle % twoPi) + twoPi) % twoPi;
    return ((Math.round((norm / twoPi) * 3) % 3) + 3) % 3;
  }

  function showCompletion(badge, title, desc, showNext) {
    completionBadge.textContent = badge;
    completionTitle.textContent = title;
    completionDesc.textContent = desc;
    nextPhaseBtn.style.display = showNext ? "inline-block" : "none";
    completionOverlay.classList.remove("hidden");
  }

  function updateTutorialUI() {
    if (currentPhase === 1) {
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
    } else {
      if (state.activated) {
        stepPill.textContent = "COMPLETE";
        tutorialText.innerHTML =
          "Shadeward vine reached the Target Blossom! Ratchet control mastered.";
        return;
      }

      if (!state.cwExplored) {
        stepPill.textContent = "STEP 1 / 2";
        tutorialText.innerHTML =
          'Rotate <strong>Clockwise</strong> (<kbd>D</kbd> / <kbd>→</kbd> or drag CW) to extend the <strong>Sunward Vine</strong>.';
      } else {
        stepPill.textContent = "STEP 2 / 2";
        tutorialText.innerHTML =
          'Now rotate <strong>Counter-Clockwise</strong> (<kbd>A</kbd> / <kbd>←</kbd> or drag CCW) to grow the <strong>Shadeward Vine</strong> to the Target Blossom.';
      }
    }
  }

  function tryActivate() {
    if (currentPhase !== 1 || state.activated) return;
    state.hubPress = 1;
    const activeIdx = getActivePigmentIndex();
    if (activeIdx === TARGET_PIGMENT_INDEX) {
      state.activated = true;
      playActivate(true);
      updateTutorialUI();
      setTimeout(() => {
        showCompletion(
          "MECHANISM ACTIVATED",
          "Phase 1 Complete",
          "You've mastered the basic pigment-shift capstan controls: rotating to shift pigments and engaging the hub to activate the mechanism.",
          true
        );
      }, 650);
    } else {
      playActivate(false);
    }
  }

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
    const wheel = currentPhase === 1 ? CAPSTAN : RATCHET;
    const dx = pos.x - wheel.x;
    const dy = pos.y - wheel.y;
    const dist = Math.hypot(dx, dy);

    if (currentPhase === 1 && dist <= wheel.hubRadius) {
      tryActivate();
      return;
    }

    if (dist <= wheel.radius + 36 && !state.activated) {
      state.dragging = true;
      state.lastPointerAngle = Math.atan2(dy, dx);
      canvas.classList.add("dragging");
      canvas.setPointerCapture(e.pointerId);
    }
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!state.dragging || state.activated) return;
    const pos = getCanvasPos(e);
    const wheel = currentPhase === 1 ? CAPSTAN : RATCHET;
    const dx = pos.x - wheel.x;
    const dy = pos.y - wheel.y;
    const currentAngle = Math.atan2(dy, dx);
    let delta = currentAngle - state.lastPointerAngle;
    if (delta > Math.PI) delta -= Math.PI * 2;
    if (delta < -Math.PI) delta += Math.PI * 2;

    applyRotationDelta(delta);
    state.angularVelocity = delta * 12;
    state.lastPointerAngle = currentAngle;
  });

  function applyRotationDelta(delta) {
    state.angle += delta;
    state.totalRotated += Math.abs(delta);

    if (currentPhase === 2 && Math.abs(delta) > 0.001) {
      if (delta > 0) {
        state.lastDirection = 1;
        state.upperVineGrowth = Math.min(1, state.upperVineGrowth + delta * 0.28);
        state.lowerVineGrowth = Math.max(0.15, state.lowerVineGrowth - delta * 0.18);
        if (state.upperVineGrowth >= 0.85 && !state.cwExplored) {
          state.cwExplored = true;
          updateTutorialUI();
        }
      } else {
        state.lastDirection = -1;
        const mag = Math.abs(delta);
        state.lowerVineGrowth = Math.min(1, state.lowerVineGrowth + mag * 0.28);
        state.upperVineGrowth = Math.max(0.15, state.upperVineGrowth - mag * 0.18);
        if (state.cwExplored && state.lowerVineGrowth >= 0.96 && !state.activated) {
          state.activated = true;
          playActivate(true);
          updateTutorialUI();
          setTimeout(() => {
            showCompletion(
              "VINE NETWORK ALIGNED",
              "Phase 2 Complete",
              "You've learned how clockwise and counter-clockwise ratchet rotation shifts growth across the connected vine network.",
              false
            );
          }, 650);
        }
      }
    }
  }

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

  tabPhase1.addEventListener("click", () => setPhase(1));
  tabPhase2.addEventListener("click", () => setPhase(2));
  replayBtn.addEventListener("click", resetPhase);
  nextPhaseBtn.addEventListener("click", () => setPhase(2));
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
        const delta = state.angularVelocity * dt;
        applyRotationDelta(delta);
        state.angularVelocity *= Math.pow(0.06, dt);
      }

      if (currentPhase === 1 && !state.hasRotatedEnough && state.totalRotated > 1.2) {
        state.hasRotatedEnough = true;
        updateTutorialUI();
      }

      const detent = Math.round((state.angle / (Math.PI * 2)) * 12);
      if (detent !== state.lastDetent) {
        state.lastDetent = detent;
        const pitch = state.lastDirection >= 0 ? 540 : 400;
        playTick(pitch);
        if (currentPhase === 1) updateTutorialUI();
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

  // --- PHASE 1 RENDERING ---
  function drawConduit(activePigment) {
    const startX = CAPSTAN.x + CAPSTAN.radius + 10;
    const endX = MECHANISM.x - MECHANISM.radius - 10;
    const y = CAPSTAN.y;

    ctx.strokeStyle = "#263140";
    ctx.lineWidth = 16;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(startX, y);
    ctx.lineTo(endX, y);
    ctx.stroke();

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

    ctx.beginPath();
    ctx.arc(0, 0, CAPSTAN.radius + 16, 0, Math.PI * 2);
    ctx.strokeStyle = activePigment.glow;
    ctx.lineWidth = 4;
    ctx.stroke();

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

    ctx.beginPath();
    ctx.moveTo(0, -CAPSTAN.radius - 24);
    ctx.lineTo(-10, -CAPSTAN.radius - 8);
    ctx.lineTo(10, -CAPSTAN.radius - 8);
    ctx.closePath();
    ctx.fillStyle = activePigment.hex;
    ctx.fill();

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

    ctx.beginPath();
    ctx.arc(0, 0, MECHANISM.radius + 10, 0, Math.PI * 2);
    ctx.fillStyle = "#1a222d";
    ctx.fill();
    ctx.strokeStyle = state.activated ? "#34d399" : "#334155";
    ctx.lineWidth = 4;
    ctx.stroke();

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

  // --- PHASE 2 RENDERING ---
  function drawRatchet() {
    ctx.save();
    ctx.translate(RATCHET.x, RATCHET.y);

    const dirColor =
      state.lastDirection === 1
        ? "#fbbf24"
        : state.lastDirection === -1
        ? "#34d399"
        : "#38bdf8";

    ctx.beginPath();
    ctx.arc(0, 0, RATCHET.radius + 18, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(148, 163, 184, 0.2)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    ctx.rotate(state.angle);

    // Sawtooth ratchet gear teeth (12 teeth)
    const teeth = 12;
    ctx.beginPath();
    for (let i = 0; i < teeth; i++) {
      const a0 = (i / teeth) * Math.PI * 2;
      const a1 = ((i + 0.65) / teeth) * Math.PI * 2;
      const rIn = RATCHET.radius - 10;
      const rOut = RATCHET.radius + 8;
      if (i === 0) ctx.moveTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
      else ctx.lineTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
      ctx.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
    }
    ctx.closePath();
    ctx.fillStyle = "#1e293b";
    ctx.fill();
    ctx.strokeStyle = dirColor;
    ctx.lineWidth = 3;
    ctx.stroke();

    // Spokes
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (RATCHET.radius - 12), Math.sin(a) * (RATCHET.radius - 12));
      ctx.strokeStyle = "#475569";
      ctx.lineWidth = 6;
      ctx.stroke();
    }

    ctx.restore();

    // Center Hub showing direction
    ctx.beginPath();
    ctx.arc(0, 0, RATCHET.hubRadius, 0, Math.PI * 2);
    ctx.fillStyle = "#0f172a";
    ctx.fill();
    ctx.strokeStyle = dirColor;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const label =
      state.lastDirection === 1
        ? "CW ↻"
        : state.lastDirection === -1
        ? "CCW ↺"
        : "RATCHET";
    ctx.fillText(label, 0, 0);

    ctx.restore();
  }

  function drawVineBranch(x0, y0, x1, y1, cpX, cpY, growth, color, label) {
    // Guide track
    ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
    ctx.lineWidth = 6;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.quadraticCurveTo(cpX, cpY, x1, y1);
    ctx.stroke();

    // Active growing vine
    const steps = 24;
    const maxStep = Math.floor(steps * growth);
    if (maxStep > 0) {
      ctx.strokeStyle = color;
      ctx.lineWidth = 9;
      ctx.beginPath();
      for (let i = 0; i <= maxStep; i++) {
        const t = i / steps;
        const omt = 1 - t;
        const px = omt * omt * x0 + 2 * omt * t * cpX + t * t * x1;
        const py = omt * omt * y0 + 2 * omt * t * cpY + t * t * y1;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Leaf nodes along the grown vine
      for (let i = 6; i <= maxStep; i += 6) {
        const t = i / steps;
        const omt = 1 - t;
        const px = omt * omt * x0 + 2 * omt * t * cpX + t * t * x1;
        const py = omt * omt * y0 + 2 * omt * t * cpY + t * t * y1;
        ctx.beginPath();
        ctx.arc(px, py, 6, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      }
    }

    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 11px Segoe UI, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(label, x1 - 70, y1 - 16);
  }

  function drawVineNetwork() {
    const rootX = RATCHET.x + RATCHET.radius + 26;
    const rootY = RATCHET.y;

    // Trunk from ratchet to junction
    const jx = rootX + 90;
    const jy = rootY;
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 10;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(RATCHET.x + RATCHET.radius + 8, rootY);
    ctx.lineTo(jx, jy);
    ctx.stroke();

    // Junction node
    ctx.beginPath();
    ctx.arc(jx, jy, 12, 0, Math.PI * 2);
    ctx.fillStyle = "#1e293b";
    ctx.fill();
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Upper branch (Sunward - CW)
    drawVineBranch(
      jx,
      jy,
      740,
      175,
      580,
      165,
      state.upperVineGrowth,
      "#fbbf24",
      "SUNWARD VINE (CW)"
    );

    // Lower branch (Shadeward - CCW)
    drawVineBranch(
      jx,
      jy,
      740,
      430,
      580,
      440,
      state.lowerVineGrowth,
      "#34d399",
      "SHADEWARD VINE (CCW)"
    );

    // Target Blossom on Lower Branch
    const tx = 740;
    const ty = 430;
    const pulse = state.activated ? 4 * Math.sin(state.pulse) : 0;
    ctx.beginPath();
    ctx.arc(tx, ty, 22 + pulse, 0, Math.PI * 2);
    ctx.fillStyle = state.activated ? "#34d399" : "rgba(52, 211, 153, 0.18)";
    ctx.fill();
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 11px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("TARGET BLOSSOM", tx, ty + 40);
  }

  let lastTime = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - lastTime) / 1000);
    lastTime = now;

    update(dt);

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawGrid();

    if (currentPhase === 1) {
      const activePigment = PIGMENTS[getActivePigmentIndex()];
      drawConduit(activePigment);
      drawCapstan(activePigment);
      drawMechanism();
    } else {
      drawVineNetwork();
      drawRatchet();
    }

    requestAnimationFrame(loop);
  }

  updateTutorialUI();
  requestAnimationFrame(loop);
})();

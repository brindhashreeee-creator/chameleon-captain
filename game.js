(() => {
  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");

  const phaseTitle = document.getElementById("phase-title");
  const tabPhase1 = document.getElementById("tab-phase-1");
  const tabPhase2 = document.getElementById("tab-phase-2");
  const tabPhase3 = document.getElementById("tab-phase-3");
  const tabPhase4 = document.getElementById("tab-phase-4");
  const tabPhase5 = document.getElementById("tab-phase-5");
  const tabPhase6 = document.getElementById("tab-phase-6");
  const tabPhase7 = document.getElementById("tab-phase-7");
  const tabPhase8 = document.getElementById("tab-phase-8");
  const tabPhase9 = document.getElementById("tab-phase-9");
  const tabPhase10 = document.getElementById("tab-phase-10");
  const tabPhase11 = document.getElementById("tab-phase-11");
  const tabPhase12 = document.getElementById("tab-phase-12");
  const tabPhase13 = document.getElementById("tab-phase-13");
  const tabPhase14 = document.getElementById("tab-phase-14");
  const tabPhase15 = document.getElementById("tab-phase-15");
  const tabPhase16 = document.getElementById("tab-phase-16");
  const tabPhase17 = document.getElementById("tab-phase-17");
  const tabPhase18 = document.getElementById("tab-phase-18");
  const tabPhase19 = document.getElementById("tab-phase-19");
  const tabPhase20 = document.getElementById("tab-phase-20");
  const tabPhase21 = document.getElementById("tab-phase-21");
  const tabPhase22 = document.getElementById("tab-phase-22");
  const tabPhase23 = document.getElementById("tab-phase-23");
  const tabPhase24 = document.getElementById("tab-phase-24");
  const tabPhase25 = document.getElementById("tab-phase-25");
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

  // Phase 3 constants
  const P3_CAPSTANS = [
    { x: 220, y: 175, radius: 74, hubRadius: 24, targetIdx: 0, label: "TOP: CYAN" },
    { x: 220, y: 400, radius: 74, hubRadius: 24, targetIdx: 1, label: "BOTTOM: MAGENTA" },
  ];
  const P3_JUNCTION = { x: 520, y: 288, radius: 36 };

  // Phase 4 constants
  const P4_CAPSTAN = { x: 185, y: 295, radius: 86, hubRadius: 28 };
  const P4_BARGE_START_X = 760;
  const P4_BARGE_END_X = 365;
  const P4_WATER_Y = 330;

  // Phase 5 constants
  const P5_COLOR_CAPSTAN = { x: 145, y: 180, radius: 66, hubRadius: 22, targetIdx: 1 }; // MAGENTA
  const P5_RATCHET = { x: 145, y: 405, radius: 74, hubRadius: 24 };

  // Phase 21 constants
  const P21_NODES = [
    { x: 180, y: 180, radius: 58, color: "#22d3ee", label: "N1" },
    { x: 410, y: 180, radius: 58, color: "#fbbf24", label: "N2" },
    { x: 410, y: 390, radius: 58, color: "#e879f9", label: "N3" },
    { x: 640, y: 390, radius: 58, color: "#34d399", label: "N4" },
  ];

  // Phase 7 constants
  const P7_CAPSTANS = [
    { x: 210, y: 295, radius: 76, hubRadius: 26, color: "#22d3ee", label: "CAPSTAN A" },
    { x: 455, y: 295, radius: 76, hubRadius: 26, color: "#fbbf24", label: "CAPSTAN B" },
  ];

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

    // Phase 3 specific
    p3Angles: [2.1, 0], // start offset from targets (0=CYAN, 1=MAGENTA)
    p3Velocities: [0, 0],
    p3Selected: 0, // 0 or 1
    p3DraggingIdx: -1,
    p3LastDetents: [0, 0],

    // Phase 4 specific
    bargeProgress: 0, // 0 (start) -> 1 (destination)

    // Phase 5 specific
    p5ColorAngle: 0,
    p5ColorVel: 0,
    p5RatchetAngle: 0,
    p5RatchetVel: 0,
    p5Selected: 0, // 0 = color capstan, 1 = ratchet
    p5DraggingIdx: -1,
    p5LastDetents: [0, 0],

    // Phase 7 specific
    p7Angles: [0, 0],
    p7Velocities: [0, 0],
    p7Charges: [0, 0], // 0..1
    p7Selected: 0,
    p7DraggingIdx: -1,
    p7LastDetents: [0, 0],
    // Phase 8/9 specific
    bargeLane: 0, // 0 = upper lane, 1 = lower lane

    // Phase 11/12 specific
    sentryAlert: 0,
    noiseLevel: 0,
    // Phase 21 specific
    p21Angles: [0, 0, 0, 0],
    p21Vels: [0, 0, 0, 0],
    p21Charges: [0, 0, 0, 0],
    p21Selected: 0,
    p21DraggingIdx: -1,
    // Phase 22 specific
    p22Step: 0, // 0, 1, 2
  };

  function setPhase(phase) {
    currentPhase = phase;
    tabPhase1.classList.toggle("active", phase === 1);
    tabPhase2.classList.toggle("active", phase === 2);
    tabPhase3.classList.toggle("active", phase === 3);
    tabPhase4.classList.toggle("active", phase === 4);
    tabPhase5.classList.toggle("active", phase === 5);
    tabPhase6.classList.toggle("active", phase === 6);
    tabPhase7.classList.toggle("active", phase === 7);
    tabPhase8.classList.toggle("active", phase === 8);
    tabPhase9.classList.toggle("active", phase === 9);
    tabPhase10.classList.toggle("active", phase === 10);
    tabPhase11.classList.toggle("active", phase === 11);
    tabPhase12.classList.toggle("active", phase === 12);
    tabPhase13.classList.toggle("active", phase === 13);
    tabPhase14.classList.toggle("active", phase === 14);
    tabPhase15.classList.toggle("active", phase === 15);
    tabPhase16.classList.toggle("active", phase === 16);
    tabPhase17.classList.toggle("active", phase === 17);
    tabPhase18.classList.toggle("active", phase === 18);
    tabPhase19.classList.toggle("active", phase === 19);
    tabPhase20.classList.toggle("active", phase === 20);
    tabPhase21.classList.toggle("active", phase === 21);
    tabPhase22.classList.toggle("active", phase === 22);
    tabPhase23.classList.toggle("active", phase === 23);
    tabPhase24.classList.toggle("active", phase === 24);
    tabPhase25.classList.toggle("active", phase === 25);
    phaseTitle.textContent =
      phase === 1
        ? "Capstan Introduction"
        : phase === 2
        ? "Ratchet Rotation"
        : phase === 3
        ? "Color Matching"
        : phase === 4
        ? "Barge Movement"
        : phase === 5
        ? "First Challenge"
        : phase === 6
        ? "Moving Currents"
        : phase === 7
        ? "Double Capstans"
        : phase === 8
        ? "Direction Control"
        : phase === 9
        ? "Jungle Obstacles"
        : phase === 10
        ? "Heavy Barge"
        : phase === 11
        ? "Sentry Introduction"
        : phase === 12
        ? "Silent Operation"
        : phase === 13
        ? "Patrol Timing"
        : phase === 14
        ? "Multiple Mechanisms"
        : phase === 15
        ? "Silent Barge Challenge"
        : phase === 16
        ? "Predator Introduction"
        : phase === 17
        ? "Detection Zones"
        : phase === 18
        ? "Rapid Repositioning"
        : phase === 19
        ? "Combined Threat"
        : phase === 20
        ? "Dangerous Passage"
        : phase === 21
        ? "Multi Node Network"
        : phase === 22
        ? "Advanced Pigment Logics"
        : phase === 23
        ? "Ultimate Stealth"
        : phase === 24
        ? "Final Barge Challenge"
        : "Jungle Master Finale";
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
    state.p3Angles = [2.1, 0];
    state.p3Velocities = [0, 0];
    state.p3Selected = 0;
    state.p3DraggingIdx = -1;
    state.p3LastDetents = [0, 0];
    state.bargeProgress = 0;
    state.p5ColorAngle = 0;
    state.p5ColorVel = 0;
    state.p5RatchetAngle = 0;
    state.p5RatchetVel = 0;
    state.p5Selected = 0;
    state.p5DraggingIdx = -1;
    state.p5LastDetents = [0, 0];
    state.p7Angles = [0, 0];
    state.p7Velocities = [0, 0];
    state.p7Charges = [0, 0];
    state.p7Selected = 0;
    state.p7DraggingIdx = -1;
    state.p7LastDetents = [0, 0];
    state.bargeLane = 0;
    state.sentryAlert = 0;
    state.noiseLevel = 0;
    state.p21Angles = [0, 0, 0, 0];
    state.p21Vels = [0, 0, 0, 0];
    state.p21Charges = [0, 0, 0, 0];
    state.p21Selected = 0;
    state.p21DraggingIdx = -1;
    state.p22Step = 0;
    completionOverlay.classList.add("hidden");
    updateTutorialUI();
  }

  function getActivePigmentIndex(angle = state.angle) {
    const twoPi = Math.PI * 2;
    const norm = ((angle % twoPi) + twoPi) % twoPi;
    return ((Math.round((norm / twoPi) * 3) % 3) + 3) % 3;
  }

  function isP3AllMatched() {
    return P3_CAPSTANS.every(
      (cap, idx) => getActivePigmentIndex(state.p3Angles[idx]) === cap.targetIdx
    );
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

    if (currentPhase === 3) {
      if (state.activated) {
        stepPill.textContent = "COMPLETE";
        tutorialText.innerHTML = "Vine network activated with matched pigments!";
        return;
      }
      if (!isP3AllMatched()) {
        stepPill.textContent = "STEP 1 / 2";
        tutorialText.innerHTML =
          'Match both coloured capstans to their targets (<strong>CYAN</strong> & <strong>MAGENTA</strong>). Drag either wheel or click to select + <kbd>A</kbd>/<kbd>D</kbd>.';
      } else {
        stepPill.textContent = "STEP 2 / 2";
        tutorialText.innerHTML =
          'Both pigments matched! Press <kbd>Space</kbd> or <strong>Click the Vine Junction</strong> to activate the network.';
      }
    }

    if (currentPhase === 4) {
      if (state.activated) {
        stepPill.textContent = "COMPLETE";
        tutorialText.innerHTML = "Barge moored at destination!";
        return;
      }
      stepPill.textContent = "PULL BARGE";
      tutorialText.innerHTML =
        'Rotate the Capstan <strong>Clockwise</strong> (<kbd>D</kbd> / <kbd>→</kbd> or drag CW) to reel in the rope and pull the barge to the mooring.';
    }

    if (currentPhase === 5) {
      if (state.activated) {
        stepPill.textContent = "LEVEL 1 COMPLETE";
        tutorialText.innerHTML = "Barge hauled! First Challenge complete.";
        return;
      }
      const matched = getActivePigmentIndex(state.p5ColorAngle) === P5_COLOR_CAPSTAN.targetIdx;
      if (!matched) {
        stepPill.textContent = "STEP 1 / 2";
        tutorialText.innerHTML =
          'Match the top Pigment Capstan to <strong>MAGENTA</strong> to unlock the Ratchet Winch.';
      } else {
        stepPill.textContent = "STEP 2 / 2";
        tutorialText.innerHTML =
          'Winch unlocked! Rotate the bottom <strong>Ratchet Clockwise</strong> to haul the barge to the destination.';
      }
    }

    if (currentPhase === 6) {
      if (state.activated) {
        stepPill.textContent = "COMPLETE";
        tutorialText.innerHTML = "You overcame the shifting currents and moored the barge!";
        return;
      }
      stepPill.textContent = "LEVEL 2";
      tutorialText.innerHTML =
        'Shifting currents push the barge back! Keep rotating the Capstan <strong>Clockwise</strong> (<kbd>D</kbd> / <kbd>→</kbd> or drag CW) to overcome the current.';
    }

    if (currentPhase === 7) {
      if (state.activated) {
        stepPill.textContent = "COMPLETE";
        tutorialText.innerHTML = "Both capstans engaged in sequence! Dual-Lock Gate open.";
        return;
      }
      if (state.p7Charges[0] < 1) {
        stepPill.textContent = "STEP 1 / 2";
        tutorialText.innerHTML =
          'Rotate <strong>Capstan A</strong> (left) clockwise to charge and lock it first.';
      } else {
        stepPill.textContent = "STEP 2 / 2";
        tutorialText.innerHTML =
          'Capstan A locked! Now rotate <strong>Capstan B</strong> (right) clockwise to open the gate.';
      }
    }

    if (currentPhase === 8) {
      if (state.activated) {
        stepPill.textContent = "COMPLETE";
        tutorialText.innerHTML = "Direction control mastered! Barge moored.";
        return;
      }
      if (state.bargeProgress < 0.5) {
        stepPill.textContent = "STEP 1 / 2";
        tutorialText.innerHTML =
          'Rotate <strong>Clockwise (CW ↻)</strong> to pull the barge to 50%. Wrong direction slows it down!';
      } else {
        stepPill.textContent = "STEP 2 / 2";
        tutorialText.innerHTML =
          'Clutch flipped! Switch to <strong>Counter-Clockwise (CCW ↺)</strong> to finish hauling the barge.';
      }
    }

    if (currentPhase === 9) {
      if (state.activated) {
        stepPill.textContent = "COMPLETE";
        tutorialText.innerHTML = "Barge guided safely past all jungle obstacles!";
        return;
      }
      stepPill.textContent = "STEER VINES";
      tutorialText.innerHTML =
        'Rotate the Vine Ratchet <strong>CW</strong> (Upper Lane) or <strong>CCW</strong> (Lower Lane) to steer the barge around floating obstacles.';
    }

    if (currentPhase === 10) {
      if (state.activated) {
        stepPill.textContent = "LEVEL 2 COMPLETE";
        tutorialText.innerHTML = "Heavy barge moored against the strong currents!";
        return;
      }
      stepPill.textContent = "HEAVY HAUL";
      tutorialText.innerHTML =
        'Strong currents! Rotate the Capstan <strong>Clockwise</strong> (<kbd>D</kbd> / <kbd>→</kbd> or drag CW) steadily to haul the Heavy Barge.';
    }

    if (currentPhase === 11) {
      if (state.activated) {
        stepPill.textContent = "COMPLETE";
        tutorialText.innerHTML = "Capstan charged undetected! Silent Walkway cleared.";
        return;
      }
      stepPill.textContent = "LEVEL 3 — STEALTH";
      tutorialText.innerHTML =
        'Observe the <strong>Sentries</strong> on the central walkway. Rotate the Capstan <strong>only when they are far away</strong>!';
    }

    if (currentPhase === 12) {
      if (state.activated) {
        stepPill.textContent = "COMPLETE";
        tutorialText.innerHTML = "Mechanism operated silently!";
        return;
      }
      stepPill.textContent = "SILENT OPERATION";
      tutorialText.innerHTML =
        'Rotate the Capstan <strong>slowly and carefully</strong>! Rotating too fast spikes the <strong>Noise Meter</strong> and alerts the sentry.';
    }

    if (currentPhase === 13) {
      if (state.activated) {
        stepPill.textContent = "COMPLETE";
        tutorialText.innerHTML = "Barge moored with perfect patrol timing!";
        return;
      }
      stepPill.textContent = "PATROL TIMING";
      tutorialText.innerHTML =
        'Sentries move between patrol points <strong>P1–P3</strong>. Pull the barge <strong>Clockwise</strong> when they are away from <strong>P1</strong>!';
    }

    if (currentPhase === 14) {
      if (state.activated) {
        stepPill.textContent = "COMPLETE";
        tutorialText.innerHTML = "Both mechanisms activated undetected!";
        return;
      }
      stepPill.textContent = state.p7Charges[0] < 1 ? "STEP 1 / 2" : "STEP 2 / 2";
      tutorialText.innerHTML =
        state.p7Charges[0] < 1
          ? 'Charge <strong>Capstan A</strong> while avoiding the patrolling sentry!'
          : 'Capstan A locked! Now charge <strong>Capstan B</strong> while avoiding the sentry.';
    }

    if (currentPhase === 15) {
      if (state.activated) {
        stepPill.textContent = "LEVEL 3 COMPLETE";
        tutorialText.innerHTML = "Barge hauled silently through the central walkway!";
        return;
      }
      stepPill.textContent = "SILENT BARGE";
      tutorialText.innerHTML =
        'Haul the barge <strong>Clockwise</strong> gently when sentries are away. Avoid both <strong>Patrols</strong> and <strong>Loud Noise</strong>!';
    }

    if (currentPhase === 16) {
      if (state.activated) {
        stepPill.textContent = "COMPLETE";
        tutorialText.innerHTML = "Predators evaded! Capstan charged.";
        return;
      }
      stepPill.textContent = "LEVEL 4 — PREDATORS";
      tutorialText.innerHTML =
        'Watch the jungle vines for <strong>glowing predator eyes</strong>. Pause when their <strong>detection zone</strong> is active!';
    }

    if (currentPhase === 17) {
      if (state.activated) {
        stepPill.textContent = "COMPLETE";
        tutorialText.innerHTML = "Avoided all sweeping detection zones!";
        return;
      }
      stepPill.textContent = "DETECTION ZONES";
      tutorialText.innerHTML =
        'The predator sweeps its <strong>viewing direction</strong>. Rotate the Capstan only when its cone points <strong>away</strong>!';
    }

    if (currentPhase === 18) {
      if (state.activated) {
        stepPill.textContent = "COMPLETE";
        tutorialText.innerHTML = "Moving capstan charged! Rapid repositioning mastered.";
        return;
      }
      stepPill.textContent = "RAPID REPOSITION";
      tutorialText.innerHTML =
        'The <strong>Capstan</strong> moves along the track! Rotate it when it is <strong>outside</strong> the predator\'s shifting zone.';
    }

    if (currentPhase === 19) {
      if (state.activated) {
        stepPill.textContent = "COMPLETE";
        tutorialText.innerHTML = "All combined threats overcome! Barge moored.";
        return;
      }
      stepPill.textContent = "COMBINED THREAT";
      tutorialText.innerHTML =
        'Overcome <strong>Currents</strong> while avoiding the <strong>Sentry</strong> and <strong>Predator Eyes</strong>!';
    }

    if (currentPhase === 20) {
      if (state.activated) {
        stepPill.textContent = "LEVEL 4 COMPLETE";
        tutorialText.innerHTML = "Dangerous Passage cleared! Heavy barge moored safely.";
        return;
      }
      stepPill.textContent = "DANGEROUS PASSAGE";
      tutorialText.innerHTML =
        'Steer <strong>CW</strong> (Upper) / <strong>CCW</strong> (Lower) around obstacles, fight strong currents, and pause when <strong>Predator Eyes</strong> open!';
    }

    if (currentPhase === 21) {
      if (state.activated) {
        stepPill.textContent = "COMPLETE";
        tutorialText.innerHTML = "Multi-node chromatic network powered!";
        return;
      }
      const nextIdx = state.p21Charges.findIndex((c) => c < 1);
      stepPill.textContent = `NODE ${nextIdx + 1} / 4`;
      tutorialText.innerHTML = `Activate the interconnected nodes in sequence: rotate <strong>N${nextIdx + 1}</strong> clockwise to 100%.`;
    }

    if (currentPhase === 22) {
      if (state.activated) {
        stepPill.textContent = "COMPLETE";
        tutorialText.innerHTML = "Final vine mechanism unlocked!";
        return;
      }
      const seq = [
        { color: "CYAN", dir: "CW ↻" },
        { color: "MAGENTA", dir: "CCW ↺" },
        { color: "AMBER", dir: "CW ↻" },
      ];
      const cur = seq[state.p22Step];
      stepPill.textContent = `STEP ${state.p22Step + 1} / 3`;
      tutorialText.innerHTML = `Rotate <strong>${cur.dir}</strong> to <strong>${cur.color}</strong>, then press <kbd>Space</kbd> or click Hub to lock.`;
    }

    if (currentPhase === 23) {
      if (state.activated) {
        stepPill.textContent = "COMPLETE";
        tutorialText.innerHTML = "Ultimate Stealth achieved! All sentries and predators evaded.";
        return;
      }
      stepPill.textContent = "ULTIMATE STEALTH";
      tutorialText.innerHTML =
        'Evade <strong>2 Sentries</strong> AND <strong>2 Camouflage Predators</strong>! Rotate only when all are clear.';
    }

    if (currentPhase === 24) {
      if (state.activated) {
        stepPill.textContent = "ALL PHASES COMPLETE";
        tutorialText.innerHTML = "Final Barge Challenge conquered! You are a Chromatic Jungle Master.";
        return;
      }
      stepPill.textContent = "FINAL CHALLENGE";
      tutorialText.innerHTML =
        'Haul the <strong>Extremely Heavy Barge</strong>: rotate <strong>CW</strong> (Upper) / <strong>CCW</strong> (Lower) around obstacles against strong currents!';
    }

    if (currentPhase === 25) {
      if (state.activated) {
        stepPill.textContent = "VICTORY";
        tutorialText.innerHTML = "JUNGLE MASTER FINALE COMPLETE!";
        return;
      }
      stepPill.textContent = "FINALE";
      tutorialText.innerHTML =
        'Combine everything: steer <strong>CW/CCW</strong> around obstacles, fight strong currents, and pause for <strong>Predator Eyes</strong>!';
    }
  }

  function tryActivate() {
    if (state.activated) return;
    if (currentPhase === 1) {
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
    } else if (currentPhase === 22) {
      state.hubPress = 1;
      const targets = [
        { idx: 0, dir: 1 },
        { idx: 1, dir: -1 },
        { idx: 2, dir: 1 },
      ];
      const cur = targets[state.p22Step];
      if (getActivePigmentIndex() === cur.idx && state.lastDirection === cur.dir) {
        playActivate(true);
        state.p22Step++;
        if (state.p22Step >= 3) {
          state.activated = true;
          updateTutorialUI();
          setTimeout(() => {
            showCompletion(
              "CHROMATIC LOGIC SOLVED",
              "Phase 22 Complete",
              "You combined pigment colors and ratchet directions to unlock the final vine mechanism!",
              false
            );
          }, 650);
        } else {
          updateTutorialUI();
        }
      } else {
        playActivate(false);
      }
    } else if (currentPhase === 3) {
      state.hubPress = 1;
      if (isP3AllMatched()) {
        state.activated = true;
        playActivate(true);
        updateTutorialUI();
        setTimeout(() => {
          showCompletion(
            "VINE NETWORK ACTIVATED",
            "Phase 3 Complete",
            "You matched both coloured capstans to their target pigments and energized the entire vine network.",
            false
          );
        }, 700);
      } else {
        playActivate(false);
      }
    } else if (currentPhase === 22) {
      state.hubPress = 1;
      const targets = [
        { idx: 0, dir: 1 },
        { idx: 1, dir: -1 },
        { idx: 2, dir: 1 },
      ];
      const cur = targets[state.p22Step];
      if (getActivePigmentIndex() === cur.idx && state.lastDirection === cur.dir) {
        playActivate(true);
        state.p22Step++;
        if (state.p22Step >= 3) {
          state.activated = true;
          updateTutorialUI();
          setTimeout(() => {
            showCompletion(
              "CHROMATIC LOGIC SOLVED",
              "Phase 22 Complete",
              "You combined pigment colors and ratchet directions to unlock the final vine mechanism!",
              false
            );
          }, 650);
        } else {
          updateTutorialUI();
        }
      } else {
        playActivate(false);
      }
    }
  }

  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
      // Phase 8/9 specific
    bargeLane: 0, // 0 = upper lane, 1 = lower lane

    // Phase 11/12 specific
    sentryAlert: 0,
    noiseLevel: 0,
    // Phase 21 specific
    p21Angles: [0, 0, 0, 0],
    p21Vels: [0, 0, 0, 0],
    p21Charges: [0, 0, 0, 0],
    p21Selected: 0,
    p21DraggingIdx: -1,
    // Phase 22 specific
    p22Step: 0, // 0, 1, 2
  };
  }

  canvas.addEventListener("pointerdown", (e) => {
    const pos = getCanvasPos(e);
    if (currentPhase === 21) {
      for (let i = 0; i < P21_NODES.length; i++) {
        const n = P21_NODES[i];
        const dx = pos.x - n.x;
        const dy = pos.y - n.y;
        if (Math.hypot(dx, dy) <= n.radius + 20 && !state.activated) {
          state.p21Selected = i;
          state.p21DraggingIdx = i;
          state.lastPointerAngle = Math.atan2(dy, dx);
          canvas.classList.add("dragging");
          canvas.setPointerCapture(e.pointerId);
          return;
        }
      }
      return;
    }
    if (currentPhase === 7 || currentPhase === 14) {
      for (let i = 0; i < P7_CAPSTANS.length; i++) {
        const w = P7_CAPSTANS[i];
        const dx = pos.x - w.x;
        const dy = pos.y - w.y;
        if (Math.hypot(dx, dy) <= w.radius + 26 && !state.activated) {
          state.p7Selected = i;
          state.p7DraggingIdx = i;
          state.lastPointerAngle = Math.atan2(dy, dx);
          canvas.classList.add("dragging");
          canvas.setPointerCapture(e.pointerId);
          return;
        }
      }
      return;
    }
    if (currentPhase === 5) {
      const wheels = [P5_COLOR_CAPSTAN, P5_RATCHET];
      for (let i = 0; i < wheels.length; i++) {
        const w = wheels[i];
        const dx = pos.x - w.x;
        const dy = pos.y - w.y;
        if (Math.hypot(dx, dy) <= w.radius + 26 && !state.activated) {
          state.p5Selected = i;
          state.p5DraggingIdx = i;
          state.lastPointerAngle = Math.atan2(dy, dx);
          canvas.classList.add("dragging");
          canvas.setPointerCapture(e.pointerId);
          return;
        }
      }
      return;
    }
    if (currentPhase === 3) {
      const jDist = Math.hypot(pos.x - P3_JUNCTION.x, pos.y - P3_JUNCTION.y);
      if (jDist <= P3_JUNCTION.radius + 10) {
        tryActivate();
        return;
      }
      for (let i = 0; i < P3_CAPSTANS.length; i++) {
        const cap = P3_CAPSTANS[i];
        const dx = pos.x - cap.x;
        const dy = pos.y - cap.y;
        if (Math.hypot(dx, dy) <= cap.radius + 28 && !state.activated) {
          state.p3Selected = i;
          state.p3DraggingIdx = i;
          state.lastPointerAngle = Math.atan2(dy, dx);
          canvas.classList.add("dragging");
          canvas.setPointerCapture(e.pointerId);
          return;
        }
      }
      return;
    }

    const wheel =
      currentPhase === 1 || currentPhase === 22
        ? CAPSTAN
        : currentPhase === 2
        ? RATCHET
        : currentPhase === 18
        ? { x: P4_CAPSTAN.x, y: 295 + Math.sin(state.pulse * 0.7) * 110, radius: P4_CAPSTAN.radius }
        : P4_CAPSTAN;
    const dx = pos.x - wheel.x;
    const dy = pos.y - wheel.y;
    const dist = Math.hypot(dx, dy);

    if ((currentPhase === 1 || currentPhase === 22) && dist <= wheel.hubRadius) {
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
    if (state.activated) return;
    const pos = getCanvasPos(e);

    if (currentPhase === 21 && state.p21DraggingIdx !== -1) {
      const idx = state.p21DraggingIdx;
      const n = P21_NODES[idx];
      const dx = pos.x - n.x;
      const dy = pos.y - n.y;
      const currentAngle = Math.atan2(dy, dx);
      let delta = currentAngle - state.lastPointerAngle;
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      state.p21Angles[idx] += delta;
      state.p21Vels[idx] = delta * 12;
      applyP21Delta(idx, delta);
      state.lastPointerAngle = currentAngle;
      return;
    }

    if ((currentPhase === 7 || currentPhase === 14) && state.p7DraggingIdx !== -1) {
      const idx = state.p7DraggingIdx;
      const w = P7_CAPSTANS[idx];
      const dx = pos.x - w.x;
      const dy = pos.y - w.y;
      const currentAngle = Math.atan2(dy, dx);
      let delta = currentAngle - state.lastPointerAngle;
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      state.p7Angles[idx] += delta;
      state.p7Velocities[idx] = delta * 12;
      applyP7Delta(idx, delta);
      state.lastPointerAngle = currentAngle;
      return;
    }

    if (currentPhase === 5 && state.p5DraggingIdx !== -1) {
      const w = state.p5DraggingIdx === 0 ? P5_COLOR_CAPSTAN : P5_RATCHET;
      const dx = pos.x - w.x;
      const dy = pos.y - w.y;
      const currentAngle = Math.atan2(dy, dx);
      let delta = currentAngle - state.lastPointerAngle;
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      if (state.p5DraggingIdx === 0) {
        state.p5ColorAngle += delta;
        state.p5ColorVel = delta * 12;
      } else {
        state.p5RatchetAngle += delta;
        state.p5RatchetVel = delta * 12;
        applyP5RatchetDelta(delta);
      }
      state.lastPointerAngle = currentAngle;
      return;
    }

    if (currentPhase === 3 && state.p3DraggingIdx !== -1) {
      const cap = P3_CAPSTANS[state.p3DraggingIdx];
      const dx = pos.x - cap.x;
      const dy = pos.y - cap.y;
      const currentAngle = Math.atan2(dy, dx);
      let delta = currentAngle - state.lastPointerAngle;
      if (delta > Math.PI) delta -= Math.PI * 2;
      if (delta < -Math.PI) delta += Math.PI * 2;
      state.p3Angles[state.p3DraggingIdx] += delta;
      state.p3Velocities[state.p3DraggingIdx] = delta * 12;
      state.lastPointerAngle = currentAngle;
      return;
    }

    if (!state.dragging) return;
    const wheel =
      currentPhase === 1
        ? CAPSTAN
        : currentPhase === 2
        ? RATCHET
        : currentPhase === 18
        ? { x: P4_CAPSTAN.x, y: 295 + Math.sin(state.pulse * 0.7) * 110, radius: P4_CAPSTAN.radius }
        : P4_CAPSTAN;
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

    if (currentPhase === 24 && Math.abs(delta) > 0.002 && !state.activated) {
      state.bargeLane = delta > 0 ? 0 : 1;
      state.bargeProgress = Math.min(1, state.bargeProgress + Math.abs(delta) * 0.065);
    }

    if (currentPhase === 23 && Math.abs(delta) > 0.002 && !state.activated) {
      const s1x = 520 + Math.sin(state.pulse * 0.55) * 210;
      const s2x = 520 - Math.sin(state.pulse * 0.42) * 210;
      const p1Active = Math.sin(state.pulse * 0.65) > 0.25;
      const p2Active = Math.sin(state.pulse * 0.65 + 2.4) > 0.25;
      if (s1x < 420 || s2x < 420 || p1Active || p2Active) {
        state.sentryAlert = 1;
        state.bargeProgress = Math.max(0, state.bargeProgress - Math.abs(delta) * 0.25);
        playActivate(false);
      } else {
        state.bargeProgress = Math.min(1, state.bargeProgress + Math.abs(delta) * 0.12);
        if (state.bargeProgress >= 0.98) {
          state.bargeProgress = 1;
          state.activated = true;
          playActivate(true);
          updateTutorialUI();
          setTimeout(() => {
            showCompletion(
              "ULTIMATE STEALTH",
              "Phase 23 Complete",
              "You timed every capstan adjustment to evade both patrolling sentries and camouflage predators!",
              false
            );
          }, 650);
        }
      }
    }

    if (currentPhase === 22 && Math.abs(delta) > 0.001) {
      state.lastDirection = delta > 0 ? 1 : -1;
    }

    if ((currentPhase === 20 || currentPhase === 25) && Math.abs(delta) > 0.002 && !state.activated) {
      state.bargeLane = delta > 0 ? 0 : 1;
      const predActive = Math.sin(state.pulse * 0.65) > 0.35;
      if (predActive) {
        state.sentryAlert = 1;
        state.bargeProgress = Math.max(0, state.bargeProgress - Math.abs(delta) * 0.14);
        playActivate(false);
      } else {
        state.bargeProgress = Math.min(1, state.bargeProgress + Math.abs(delta) * 0.08);
      }
    }

    if (currentPhase === 19 && Math.abs(delta) > 0.002 && !state.activated) {
      const sx = 540 + Math.sin(state.pulse * 0.5) * 200;
      const predActive = Math.sin(state.pulse * 0.65) > 0.35;
      if (sx < 395 || predActive) {
        state.sentryAlert = 1;
        state.bargeProgress = Math.max(0, state.bargeProgress - Math.abs(delta) * 0.14);
        playActivate(false);
      } else if (delta > 0) {
        state.bargeProgress = Math.min(1, state.bargeProgress + delta * 0.08);
        if (state.bargeProgress >= 0.98) {
          state.bargeProgress = 1;
          state.activated = true;
          playActivate(true);
          updateTutorialUI();
          setTimeout(() => {
            showCompletion(
              "THREATS OVERCOME",
              "Phase 19 Complete",
              "You coordinated your pulls against shifting currents, sentry patrols, and camouflage predators!",
              false
            );
          }, 650);
        }
      }
    }

    if (currentPhase === 18 && Math.abs(delta) > 0.002 && !state.activated) {
      const capY = 295 + Math.sin(state.pulse * 0.7) * 110;
      const predUpper = Math.sin(state.pulse * 0.45) > 0;
      const inZone = predUpper ? capY < 295 : capY >= 295;
      if (inZone) {
        state.sentryAlert = 1;
        state.bargeProgress = Math.max(0, state.bargeProgress - Math.abs(delta) * 0.2);
        playActivate(false);
      } else {
        state.bargeProgress = Math.min(1, state.bargeProgress + Math.abs(delta) * 0.12);
        if (state.bargeProgress >= 0.98) {
          state.bargeProgress = 1;
          state.activated = true;
          playActivate(true);
          updateTutorialUI();
          setTimeout(() => {
            showCompletion(
              "REPOSITIONED",
              "Phase 18 Complete",
              "You tracked the moving capstan and responded quickly to the predator's shifting detection zone.",
              false
            );
          }, 650);
        }
      }
    }

    if (currentPhase === 17 && Math.abs(delta) > 0.002 && !state.activated) {
      // Predator viewing angle sweeps between 0 (right/safe) and PI (left/watching capstan)
      const viewAngle = Math.PI * (0.5 + 0.5 * Math.sin(state.pulse * 0.55));
      const watchingCapstan = viewAngle > Math.PI * 0.65;
      if (watchingCapstan) {
        state.sentryAlert = 1;
        state.bargeProgress = Math.max(0, state.bargeProgress - Math.abs(delta) * 0.22);
        playActivate(false);
      } else {
        state.bargeProgress = Math.min(1, state.bargeProgress + Math.abs(delta) * 0.11);
        if (state.bargeProgress >= 0.98) {
          state.bargeProgress = 1;
          state.activated = true;
          playActivate(true);
          updateTutorialUI();
          setTimeout(() => {
            showCompletion(
              "DETECTION AVOIDED",
              "Phase 17 Complete",
              "You timed your capstan adjustments around the predator's sweeping viewing direction.",
              false
            );
          }, 650);
        }
      }
    }

    if (currentPhase === 16 && Math.abs(delta) > 0.002 && !state.activated) {
      const p1Active = Math.sin(state.pulse * 0.65) > 0.25;
      const p2Active = Math.sin(state.pulse * 0.65 + 2.4) > 0.25;
      if (p1Active || p2Active) {
        state.sentryAlert = 1;
        state.bargeProgress = Math.max(0, state.bargeProgress - Math.abs(delta) * 0.22);
        playActivate(false);
      } else {
        state.bargeProgress = Math.min(1, state.bargeProgress + Math.abs(delta) * 0.11);
        if (state.bargeProgress >= 0.98) {
          state.bargeProgress = 1;
          state.activated = true;
          playActivate(true);
          updateTutorialUI();
          setTimeout(() => {
            showCompletion(
              "PREDATORS EVADED",
              "Phase 16 Complete",
              "You spotted the camouflage predators' glowing eyes and froze whenever their detection zones opened.",
              false
            );
          }, 650);
        }
      }
    }

    if (currentPhase === 15 && Math.abs(delta) > 0.002 && !state.activated) {
      const speed = Math.abs(state.angularVelocity);
      state.noiseLevel = Math.min(1, state.noiseLevel + speed * 0.042);
      const s1x = 520 + Math.sin(state.pulse * 0.55) * 200;
      const s2x = 520 - Math.sin(state.pulse * 0.42) * 200;
      const heard = s1x < 400 || s2x < 400 || state.noiseLevel > 0.82;
      if (heard) {
        state.sentryAlert = 1;
        state.bargeProgress = Math.max(0, state.bargeProgress - Math.abs(delta) * 0.14);
        playActivate(false);
      } else if (delta > 0) {
        state.bargeProgress = Math.min(1, state.bargeProgress + delta * 0.075);
        if (state.bargeProgress >= 0.98) {
          state.bargeProgress = 1;
          state.activated = true;
          playActivate(true);
          updateTutorialUI();
          setTimeout(() => {
            showCompletion(
              "LEVEL 3 COMPLETE",
              "Silent Barge Challenge Complete",
              "You hauled the barge silently through the central walkway without alerting the sentries!",
              false
            );
          }, 650);
        }
      }
    }

    if (currentPhase === 13 && Math.abs(delta) > 0.002 && !state.activated) {
      // Sentry patrols between P1 (340), P2 (540), P3 (740)
      const sx = 540 + Math.sin(state.pulse * 0.5) * 200;
      if (sx < 410) {
        state.sentryAlert = 1;
        state.bargeProgress = Math.max(0, state.bargeProgress - Math.abs(delta) * 0.12);
        playActivate(false);
      } else if (delta > 0) {
        state.bargeProgress = Math.min(1, state.bargeProgress + delta * 0.075);
        if (state.bargeProgress >= 0.98) {
          state.bargeProgress = 1;
          state.activated = true;
          playActivate(true);
          updateTutorialUI();
          setTimeout(() => {
            showCompletion(
              "PATROL TIMING MASTERED",
              "Phase 13 Complete",
              "You timed your capstan pulls between sentry patrols to keep the barge progressing safely.",
              false
            );
          }, 650);
        }
      }
    }

    if (currentPhase === 12 && Math.abs(delta) > 0.001 && !state.activated) {
      const speed = Math.abs(state.angularVelocity);
      state.noiseLevel = Math.min(1, state.noiseLevel + speed * 0.045);
      if (state.noiseLevel > 0.8) {
        state.sentryAlert = 1;
        state.bargeProgress = Math.max(0, state.bargeProgress - Math.abs(delta) * 0.2);
        playActivate(false);
      } else {
        state.bargeProgress = Math.min(1, state.bargeProgress + Math.abs(delta) * 0.1);
        if (state.bargeProgress >= 0.98) {
          state.bargeProgress = 1;
          state.activated = true;
          playActivate(true);
          updateTutorialUI();
          setTimeout(() => {
            showCompletion(
              "SILENT OPERATION",
              "Phase 12 Complete",
              "You controlled your rotation speed to keep noise below the sentry's threshold.",
              false
            );
          }, 650);
        }
      }
    }

    if (currentPhase === 11 && Math.abs(delta) > 0.002 && !state.activated) {
      // Check if either sentry is within hearing range of the capstan
      const s1x = 520 + Math.sin(state.pulse * 0.55) * 210;
      const s2x = 520 - Math.sin(state.pulse * 0.42) * 210;
      const heard = s1x < 420 || s2x < 420;
      if (heard) {
        state.sentryAlert = 1;
        state.bargeProgress = Math.max(0, state.bargeProgress - Math.abs(delta) * 0.25);
        playActivate(false);
      } else {
        state.bargeProgress = Math.min(1, state.bargeProgress + Math.abs(delta) * 0.12);
        if (state.bargeProgress >= 0.98) {
          state.bargeProgress = 1;
          state.activated = true;
          playActivate(true);
          updateTutorialUI();
          setTimeout(() => {
            showCompletion(
              "UNDETECTED",
              "Phase 11 Complete",
              "You observed the sound-sensitive sentries and operated the capstan silently while they were out of earshot.",
              false
            );
          }, 650);
        }
      }
    }

    if (currentPhase === 9 && Math.abs(delta) > 0.001) {
      state.bargeLane = delta > 0 ? 0 : 1; // CW = Upper, CCW = Lower
    }

    if (currentPhase === 8 && Math.abs(delta) > 0.001) {
      const reqDir = state.bargeProgress < 0.5 ? 1 : -1;
      const actualDir = delta > 0 ? 1 : -1;
      state.lastDirection = actualDir;
      if (actualDir === reqDir) {
        state.bargeProgress = Math.min(1, state.bargeProgress + Math.abs(delta) * 0.075);
      } else {
        // Incorrect direction slows down / drags barge back
        state.bargeProgress = Math.max(0, state.bargeProgress - Math.abs(delta) * 0.03);
      }
      updateTutorialUI();
      if (state.bargeProgress >= 0.98 && !state.activated) {
        state.bargeProgress = 1;
        state.activated = true;
        playActivate(true);
        updateTutorialUI();
        setTimeout(() => {
          showCompletion(
            "DIRECTION CONTROL MASTERED",
            "Phase 8 Complete",
            "You switched ratchet directions on cue to keep the pulling mechanism moving smoothly.",
            false
          );
        }, 650);
      }
    }

    if ((currentPhase === 4 || currentPhase === 6 || currentPhase === 10) && Math.abs(delta) > 0.001) {
      // Clockwise (delta > 0) reels in the rope and pulls the barge
      const pullRate = currentPhase === 10 ? 0.048 : 0.065;
      state.bargeProgress = Math.max(
        0,
        Math.min(1, state.bargeProgress + delta * pullRate)
      );
      if (state.bargeProgress >= 0.98 && !state.activated) {
        state.bargeProgress = 1;
        state.activated = true;
        playActivate(true);
        updateTutorialUI();
        setTimeout(() => {
          showCompletion(
            currentPhase === 10 ? "LEVEL 2 COMPLETE" : currentPhase === 4 ? "BARGE MOORED" : "CURRENTS OVERCOME",
            currentPhase === 10 ? "Phase 10 Complete" : currentPhase === 4 ? "Phase 4 Complete" : "Phase 6 Complete",
            currentPhase === 10
              ? "You hauled the heavy barge against the stronger currents and completed Level 2!"
              : currentPhase === 4
              ? "You operated the dockside capstan to reel in the tow rope and pull the barge safely across the calm water."
              : "You adjusted the capstan to overcome the shifting water currents and moored the barge!",
            false
          );
        }, 650);
      }
    }
  }

  function endDrag() {
    state.dragging = false;
    state.p3DraggingIdx = -1;
    state.p5DraggingIdx = -1;
    state.p7DraggingIdx = -1;
    state.p21DraggingIdx = -1;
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
  tabPhase3.addEventListener("click", () => setPhase(3));
  tabPhase4.addEventListener("click", () => setPhase(4));
  tabPhase5.addEventListener("click", () => setPhase(5));
  tabPhase6.addEventListener("click", () => setPhase(6));
  tabPhase7.addEventListener("click", () => setPhase(7));
  tabPhase8.addEventListener("click", () => setPhase(8));
  tabPhase9.addEventListener("click", () => setPhase(9));
  tabPhase10.addEventListener("click", () => setPhase(10));
  tabPhase11.addEventListener("click", () => setPhase(11));
  tabPhase12.addEventListener("click", () => setPhase(12));
  tabPhase13.addEventListener("click", () => setPhase(13));
  tabPhase14.addEventListener("click", () => setPhase(14));
  tabPhase15.addEventListener("click", () => setPhase(15));
  tabPhase16.addEventListener("click", () => setPhase(16));
  tabPhase17.addEventListener("click", () => setPhase(17));
  tabPhase18.addEventListener("click", () => setPhase(18));
  tabPhase19.addEventListener("click", () => setPhase(19));
  tabPhase20.addEventListener("click", () => setPhase(20));
  tabPhase21.addEventListener("click", () => setPhase(21));
  tabPhase22.addEventListener("click", () => setPhase(22));
  tabPhase23.addEventListener("click", () => setPhase(23));
  tabPhase24.addEventListener("click", () => setPhase(24));
  tabPhase25.addEventListener("click", () => setPhase(25));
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
    state.sentryAlert = Math.max(0, state.sentryAlert - dt * 1.5);
    state.noiseLevel = Math.max(0, state.noiseLevel - dt * 0.65);

    if (!state.activated) {
      const accel = 7.5;
      if (currentPhase === 21) {
        const idx = state.p21Selected;
        if (state.keys.left) state.p21Vels[idx] -= accel * dt;
        if (state.keys.right) state.p21Vels[idx] += accel * dt;
        for (let i = 0; i < 4; i++) {
          if (state.p21DraggingIdx !== i) {
            const d = state.p21Vels[i] * dt;
            state.p21Angles[i] += d;
            state.p21Vels[i] *= Math.pow(0.06, dt);
            applyP21Delta(i, d);
          }
        }
        return;
      }

      if (currentPhase === 7 || currentPhase === 14) {
        const idx = state.p7Selected;
        if (state.keys.left) state.p7Velocities[idx] -= accel * dt;
        if (state.keys.right) state.p7Velocities[idx] += accel * dt;
        for (let i = 0; i < 2; i++) {
          if (state.p7DraggingIdx !== i) {
            const d = state.p7Velocities[i] * dt;
            state.p7Angles[i] += d;
            state.p7Velocities[i] *= Math.pow(0.06, dt);
            applyP7Delta(i, d);
          }
          const det = Math.round((state.p7Angles[i] / (Math.PI * 2)) * 12);
          if (det !== state.p7LastDetents[i]) {
            state.p7LastDetents[i] = det;
            playTick(440 + i * 110);
          }
        }
        return;
      }

      if (currentPhase === 5) {
        if (state.keys.left) {
          if (state.p5Selected === 0) state.p5ColorVel -= accel * dt;
          else state.p5RatchetVel -= accel * dt;
        }
        if (state.keys.right) {
          if (state.p5Selected === 0) state.p5ColorVel += accel * dt;
          else state.p5RatchetVel += accel * dt;
        }
        if (state.p5DraggingIdx !== 0) {
          state.p5ColorAngle += state.p5ColorVel * dt;
          state.p5ColorVel *= Math.pow(0.06, dt);
        }
        if (state.p5DraggingIdx !== 1) {
          const d = state.p5RatchetVel * dt;
          state.p5RatchetAngle += d;
          state.p5RatchetVel *= Math.pow(0.06, dt);
          applyP5RatchetDelta(d);
        }
        const d0 = Math.round((state.p5ColorAngle / (Math.PI * 2)) * 12);
        if (d0 !== state.p5LastDetents[0]) {
          state.p5LastDetents[0] = d0;
          playTick(500);
          updateTutorialUI();
        }
        const d1 = Math.round((state.p5RatchetAngle / (Math.PI * 2)) * 12);
        if (d1 !== state.p5LastDetents[1]) {
          state.p5LastDetents[1] = d1;
          playTick(420);
        }
        return;
      }

      if (currentPhase === 3) {
        const idx = state.p3Selected;
        if (state.keys.left) state.p3Velocities[idx] -= accel * dt;
        if (state.keys.right) state.p3Velocities[idx] += accel * dt;

        for (let i = 0; i < P3_CAPSTANS.length; i++) {
          if (state.p3DraggingIdx !== i) {
            state.p3Angles[i] += state.p3Velocities[i] * dt;
            state.p3Velocities[i] *= Math.pow(0.06, dt);
          }
          const detent = Math.round((state.p3Angles[i] / (Math.PI * 2)) * 12);
          if (detent !== state.p3LastDetents[i]) {
            state.p3LastDetents[i] = detent;
            playTick(480 + i * 100);
            updateTutorialUI();
          }
        }
        return;
      }

      if (state.keys.left) state.angularVelocity -= accel * dt;
      if (state.keys.right) state.angularVelocity += accel * dt;

      if (!state.dragging) {
        const delta = state.angularVelocity * dt;
        applyRotationDelta(delta);
        state.angularVelocity *= Math.pow(0.06, dt);
      }

      if (currentPhase === 6 || currentPhase === 10 || currentPhase === 19) {
        const base = currentPhase === 10 ? 0.085 : currentPhase === 19 ? 0.045 : 0.055;
        const currentStrength = base + 0.045 * Math.sin(state.pulse * 0.55);
        state.bargeProgress = Math.max(0, state.bargeProgress - currentStrength * dt);
      }

      if (currentPhase === 9 || currentPhase === 20 || currentPhase === 24 || currentPhase === 25) {
        if (currentPhase === 20 || currentPhase === 24 || currentPhase === 25) {
          // Strong current pushes heavy barge back
          const push = currentPhase === 24 || currentPhase === 25 ? 0.048 : 0.035;
          state.bargeProgress = Math.max(0, state.bargeProgress - push * dt);
        } else {
          state.bargeProgress = Math.min(1, state.bargeProgress + 0.085 * dt);
        }
        // Obstacles: Upper lane at 0.32..0.42, Lower lane at 0.65..0.75
        const hitUpper = state.bargeLane === 0 && state.bargeProgress > 0.31 && state.bargeProgress < 0.41;
        const hitLower = state.bargeLane === 1 && state.bargeProgress > 0.64 && state.bargeProgress < 0.74;
        if (hitUpper || hitLower) {
          state.bargeProgress = Math.max(0, state.bargeProgress - 0.18 * dt);
        }
        if (state.bargeProgress >= 0.98 && !state.activated) {
          state.bargeProgress = 1;
          state.activated = true;
          playActivate(true);
          updateTutorialUI();
          setTimeout(() => {
            showCompletion(
              currentPhase === 25
                ? "JUNGLE MASTER VICTORY"
                : currentPhase === 24
                ? "LEVEL 5 COMPLETE"
                : currentPhase === 20
                ? "LEVEL 4 COMPLETE"
                : "OBSTACLES CLEARED",
              currentPhase === 25
                ? "All 25 Phases Complete!"
                : currentPhase === 24
                ? "Final Barge Challenge Complete"
                : currentPhase === 20
                ? "Dangerous Passage Complete"
                : "Phase 9 Complete",
              currentPhase === 25
                ? "Congratulations! You mastered every capstan, ratchet, current, sentry, and predator challenge in Chameleon Caption!"
                : currentPhase === 24
                ? "You mastered all capstan networks, steered around jungle obstacles, and hauled the extremely heavy barge against strong currents!"
                : currentPhase === 20
                ? "You guided the heavy barge through the dangerous jungle waterway, avoiding predators, obstacles, and strong currents!"
                : "You adjusted the vine network to steer the barge safely past the floating jungle obstacles.",
              false
            );
          }, 650);
        }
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

  // --- PHASE 3 RENDERING ---
  function drawPhase3() {
    const allMatched = isP3AllMatched();

    // Conduits from each capstan to the Vine Junction
    P3_CAPSTANS.forEach((cap, idx) => {
      const activeIdx = getActivePigmentIndex(state.p3Angles[idx]);
      const matched = activeIdx === cap.targetIdx;
      const targetColor = PIGMENTS[cap.targetIdx].hex;

      ctx.strokeStyle = "#263140";
      ctx.lineWidth = 12;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cap.x + cap.radius + 8, cap.y);
      ctx.quadraticCurveTo(380, cap.y, P3_JUNCTION.x, P3_JUNCTION.y);
      ctx.stroke();

      ctx.strokeStyle = matched ? targetColor : "rgba(100, 116, 139, 0.25)";
      ctx.lineWidth = matched ? 6 : 3;
      ctx.beginPath();
      ctx.moveTo(cap.x + cap.radius + 8, cap.y);
      ctx.quadraticCurveTo(380, cap.y, P3_JUNCTION.x, P3_JUNCTION.y);
      ctx.stroke();
    });

    // Downstream Vine Network (3 blooming branches)
    const branches = [
      { x: 770, y: 150, cpX: 640, cpY: 160, color: "#22d3ee" },
      { x: 790, y: 288, cpX: 650, cpY: 288, color: "#34d399" },
      { x: 770, y: 426, cpX: 640, cpY: 416, color: "#e879f9" },
    ];
    const vineGrowth = state.activated ? state.conduitFlow : allMatched ? 0.35 : 0.12;

    branches.forEach((b) => {
      ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(P3_JUNCTION.x, P3_JUNCTION.y);
      ctx.quadraticCurveTo(b.cpX, b.cpY, b.x, b.y);
      ctx.stroke();

      const steps = 20;
      const maxStep = Math.floor(steps * vineGrowth);
      if (maxStep > 0) {
        ctx.strokeStyle = state.activated ? b.color : "#34d399";
        ctx.lineWidth = state.activated ? 8 : 5;
        ctx.beginPath();
        for (let i = 0; i <= maxStep; i++) {
          const t = i / steps;
          const omt = 1 - t;
          const px = omt * omt * P3_JUNCTION.x + 2 * omt * t * b.cpX + t * t * b.x;
          const py = omt * omt * P3_JUNCTION.y + 2 * omt * t * b.cpY + t * t * b.y;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.stroke();
      }

      // Blossom node
      ctx.beginPath();
      ctx.arc(b.x, b.y, state.activated ? 16 + 3 * Math.sin(state.pulse) : 12, 0, Math.PI * 2);
      ctx.fillStyle = state.activated ? b.color : "#1e293b";
      ctx.fill();
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 3;
      ctx.stroke();
    });

    // Central Vine Junction (Activate button)
    ctx.save();
    ctx.translate(P3_JUNCTION.x, P3_JUNCTION.y);
    const jScale = 1 - state.hubPress * 0.08;
    ctx.scale(jScale, jScale);
    ctx.beginPath();
    ctx.arc(0, 0, P3_JUNCTION.radius, 0, Math.PI * 2);
    ctx.fillStyle = state.activated ? "#10b981" : allMatched ? "#1e293b" : "#151b24";
    ctx.fill();
    ctx.strokeStyle = state.activated ? "#34d399" : allMatched ? "#fbbf24" : "#475569";
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 10px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(state.activated ? "ACTIVE" : allMatched ? "ACTIVATE" : "LOCKED", 0, 0);
    ctx.restore();

    // Coloured Capstans
    P3_CAPSTANS.forEach((cap, idx) => {
      const angle = state.p3Angles[idx];
      const activeIdx = getActivePigmentIndex(angle);
      const activePigment = PIGMENTS[activeIdx];
      const targetPigment = PIGMENTS[cap.targetIdx];
      const matched = activeIdx === cap.targetIdx;
      const isSelected = state.p3Selected === idx;

      ctx.save();
      ctx.translate(cap.x, cap.y);

      // Selection / Target ring
      ctx.beginPath();
      ctx.arc(0, 0, cap.radius + 14, 0, Math.PI * 2);
      ctx.strokeStyle = matched ? targetPigment.hex : isSelected ? "#38bdf8" : "rgba(148,163,184,0.2)";
      ctx.lineWidth = matched || isSelected ? 4 : 2;
      ctx.stroke();

      ctx.save();
      ctx.rotate(angle);
      for (let i = 0; i < 3; i++) {
        const a0 = (i * Math.PI * 2) / 3 - Math.PI / 3;
        const a1 = ((i + 1) * Math.PI * 2) / 3 - Math.PI / 3;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, cap.radius, a0, a1);
        ctx.closePath();
        ctx.fillStyle = "rgba(25, 33, 44, 0.9)";
        ctx.fill();
        ctx.strokeStyle = "#334155";
        ctx.lineWidth = 2;
        ctx.stroke();

        const mid = (a0 + a1) / 2;
        const nx = Math.cos(mid) * (cap.radius - 20);
        const ny = Math.sin(mid) * (cap.radius - 20);
        ctx.beginPath();
        ctx.arc(nx, ny, 11, 0, Math.PI * 2);
        ctx.fillStyle = PIGMENTS[i].hex;
        ctx.fill();
      }
      ctx.restore();

      // Top pointer
      ctx.beginPath();
      ctx.moveTo(0, -cap.radius - 18);
      ctx.lineTo(-8, -cap.radius - 5);
      ctx.lineTo(8, -cap.radius - 5);
      ctx.closePath();
      ctx.fillStyle = activePigment.hex;
      ctx.fill();

      // Hub
      ctx.beginPath();
      ctx.arc(0, 0, cap.hubRadius, 0, Math.PI * 2);
      ctx.fillStyle = matched ? targetPigment.hex : "#1e293b";
      ctx.fill();
      ctx.strokeStyle = targetPigment.hex;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = matched ? "#0f172a" : "#f8fafc";
      ctx.font = "700 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(matched ? "OK" : activePigment.name.slice(0, 3), 0, 0);

      // Target label
      ctx.fillStyle = targetPigment.hex;
      ctx.font = "700 11px Segoe UI, sans-serif";
      ctx.fillText(cap.label, 0, cap.radius + 28);

      ctx.restore();
    });
  }

  // --- PHASE 4 RENDERING ---
  function drawPhase4() {
    // Calm water
    const waterGrad = ctx.createLinearGradient(0, P4_WATER_Y, 0, canvas.height);
    waterGrad.addColorStop(0, "rgba(14, 116, 144, 0.35)");
    waterGrad.addColorStop(1, "rgba(15, 23, 42, 0.9)");
    ctx.fillStyle = waterGrad;
    ctx.fillRect(280, P4_WATER_Y, canvas.width - 280, canvas.height - P4_WATER_Y);

    // Subtle water ripples
    ctx.strokeStyle = "rgba(56, 189, 248, 0.2)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const rx = 340 + i * 115 + Math.sin(state.pulse * 0.6 + i) * 12;
      const ry = P4_WATER_Y + 38 + (i % 2) * 28;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx + 46, ry);
      ctx.stroke();
    }

    // Left Dock
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, P4_WATER_Y - 12, 300, canvas.height - P4_WATER_Y + 12);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, P4_WATER_Y - 12);
    ctx.lineTo(300, P4_WATER_Y - 12);
    ctx.lineTo(300, canvas.height);
    ctx.stroke();

    // Destination Mooring Post
    ctx.fillStyle = state.activated ? "#34d399" : "#fbbf24";
    ctx.fillRect(P4_BARGE_END_X - 42, P4_WATER_Y - 52, 10, 42);
    ctx.beginPath();
    ctx.arc(P4_BARGE_END_X - 37, P4_WATER_Y - 56, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 11px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("DESTINATION", P4_BARGE_END_X - 37, P4_WATER_Y - 72);

    // Barge position
    const bargeX =
      P4_BARGE_START_X + (P4_BARGE_END_X - P4_BARGE_START_X) * state.bargeProgress;
    const bobY = Math.sin(state.pulse * 0.9) * 3;
    const bargeY = P4_WATER_Y - 4 + bobY;

    // Tow Rope from Capstan to Barge bow
    ctx.strokeStyle = "#d97706";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(P4_CAPSTAN.x + 28, P4_CAPSTAN.y);
    ctx.lineTo(bargeX - 48, bargeY - 10);
    ctx.stroke();

    // Small Barge
    ctx.save();
    ctx.translate(bargeX, bargeY);
    ctx.beginPath();
    ctx.moveTo(-55, -14);
    ctx.lineTo(55, -14);
    ctx.lineTo(42, 16);
    ctx.lineTo(-42, 16);
    ctx.closePath();
    ctx.fillStyle = "#334155";
    ctx.fill();
    ctx.strokeStyle = state.activated ? "#34d399" : "#94a3b8";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Cargo crate on barge
    ctx.fillStyle = "#fbbf24";
    ctx.fillRect(-20, -34, 40, 20);
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2;
    ctx.strokeRect(-20, -34, 40, 20);
    ctx.restore();

    // Dockside Capstan
    ctx.save();
    ctx.translate(P4_CAPSTAN.x, P4_CAPSTAN.y);
    ctx.beginPath();
    ctx.arc(0, 0, P4_CAPSTAN.radius + 12, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.35)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    ctx.rotate(state.angle);
    ctx.beginPath();
    ctx.arc(0, 0, P4_CAPSTAN.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#1e293b";
    ctx.fill();
    ctx.strokeStyle = "#64748b";
    ctx.lineWidth = 3;
    ctx.stroke();

    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (P4_CAPSTAN.radius + 18), Math.sin(a) * (P4_CAPSTAN.radius + 18));
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.stroke();
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 0, P4_CAPSTAN.hubRadius, 0, Math.PI * 2);
    ctx.fillStyle = state.activated ? "#10b981" : "#0f172a";
    ctx.fill();
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 10px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(Math.round(state.bargeProgress * 100) + "%", 0, 0);
    ctx.restore();
  }

  function applyP5RatchetDelta(delta) {
    const matched = getActivePigmentIndex(state.p5ColorAngle) === P5_COLOR_CAPSTAN.targetIdx;
    if (!matched || state.activated || Math.abs(delta) <= 0.001) return;
    state.bargeProgress = Math.max(0, Math.min(1, state.bargeProgress + delta * 0.065));
    if (state.bargeProgress >= 0.98 && !state.activated) {
      state.bargeProgress = 1;
      state.activated = true;
      playActivate(true);
      updateTutorialUI();
      setTimeout(() => {
        showCompletion(
          "LEVEL 1 COMPLETE",
          "First Challenge Complete",
          "You combined pigment color matching with ratchet rotation to unlock the winch and haul the barge safely to its destination!",
          false
        );
      }, 650);
    }
  }

  // --- PHASE 5 RENDERING ---
  function drawPhase5() {
    const matched = getActivePigmentIndex(state.p5ColorAngle) === P5_COLOR_CAPSTAN.targetIdx;

    // Water & Dock
    const waterGrad = ctx.createLinearGradient(0, P4_WATER_Y, 0, canvas.height);
    waterGrad.addColorStop(0, "rgba(14, 116, 144, 0.35)");
    waterGrad.addColorStop(1, "rgba(15, 23, 42, 0.9)");
    ctx.fillStyle = waterGrad;
    ctx.fillRect(260, P4_WATER_Y, canvas.width - 260, canvas.height - P4_WATER_Y);

    ctx.fillStyle = "#1e293b";
    ctx.fillRect(0, 0, 260, canvas.height);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(260, 0);
    ctx.lineTo(260, canvas.height);
    ctx.stroke();

    // Destination Mooring
    ctx.fillStyle = state.activated ? "#34d399" : "#fbbf24";
    ctx.fillRect(P4_BARGE_END_X - 42, P4_WATER_Y - 52, 10, 42);
    ctx.beginPath();
    ctx.arc(P4_BARGE_END_X - 37, P4_WATER_Y - 56, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 11px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("DESTINATION", P4_BARGE_END_X - 37, P4_WATER_Y - 72);

    // Barge & Tow Rope
    const bargeX = P4_BARGE_START_X + (P4_BARGE_END_X - P4_BARGE_START_X) * state.bargeProgress;
    const bargeY = P4_WATER_Y - 4 + Math.sin(state.pulse * 0.9) * 3;

    ctx.strokeStyle = matched ? "#d97706" : "rgba(148, 163, 184, 0.35)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(P5_RATCHET.x + 28, P5_RATCHET.y);
    ctx.lineTo(bargeX - 48, bargeY - 10);
    ctx.stroke();

    ctx.save();
    ctx.translate(bargeX, bargeY);
    ctx.beginPath();
    ctx.moveTo(-55, -14);
    ctx.lineTo(55, -14);
    ctx.lineTo(42, 16);
    ctx.lineTo(-42, 16);
    ctx.closePath();
    ctx.fillStyle = "#334155";
    ctx.fill();
    ctx.strokeStyle = state.activated ? "#34d399" : "#94a3b8";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#e879f9";
    ctx.fillRect(-20, -34, 40, 20);
    ctx.strokeRect(-20, -34, 40, 20);
    ctx.restore();

    // Clutch link between Color Capstan & Ratchet
    ctx.strokeStyle = matched ? "#e879f9" : "#334155";
    ctx.lineWidth = matched ? 6 : 3;
    ctx.beginPath();
    ctx.moveTo(P5_COLOR_CAPSTAN.x, P5_COLOR_CAPSTAN.y + P5_COLOR_CAPSTAN.radius);
    ctx.lineTo(P5_RATCHET.x, P5_RATCHET.y - P5_RATCHET.radius);
    ctx.stroke();

    // Top: Color Capstan
    ctx.save();
    ctx.translate(P5_COLOR_CAPSTAN.x, P5_COLOR_CAPSTAN.y);
    const activePigment = PIGMENTS[getActivePigmentIndex(state.p5ColorAngle)];
    ctx.beginPath();
    ctx.arc(0, 0, P5_COLOR_CAPSTAN.radius + 10, 0, Math.PI * 2);
    ctx.strokeStyle = matched ? "#e879f9" : state.p5Selected === 0 ? "#38bdf8" : "rgba(148,163,184,0.2)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    ctx.rotate(state.p5ColorAngle);
    for (let i = 0; i < 3; i++) {
      const a0 = (i * Math.PI * 2) / 3 - Math.PI / 3;
      const a1 = ((i + 1) * Math.PI * 2) / 3 - Math.PI / 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.arc(0, 0, P5_COLOR_CAPSTAN.radius, a0, a1);
      ctx.closePath();
      ctx.fillStyle = "rgba(25, 33, 44, 0.9)";
      ctx.fill();
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 2;
      ctx.stroke();
      const mid = (a0 + a1) / 2;
      ctx.beginPath();
      ctx.arc(Math.cos(mid) * (P5_COLOR_CAPSTAN.radius - 18), Math.sin(mid) * (P5_COLOR_CAPSTAN.radius - 18), 10, 0, Math.PI * 2);
      ctx.fillStyle = PIGMENTS[i].hex;
      ctx.fill();
    }
    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 0, P5_COLOR_CAPSTAN.hubRadius, 0, Math.PI * 2);
    ctx.fillStyle = matched ? "#e879f9" : "#1e293b";
    ctx.fill();
    ctx.strokeStyle = activePigment.hex;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = matched ? "#0f172a" : "#f8fafc";
    ctx.font = "700 9px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(matched ? "UNLOCKED" : "MAGENTA", 0, 0);
    ctx.restore();

    // Bottom: Ratchet Winch
    ctx.save();
    ctx.translate(P5_RATCHET.x, P5_RATCHET.y);
    ctx.beginPath();
    ctx.arc(0, 0, P5_RATCHET.radius + 10, 0, Math.PI * 2);
    ctx.strokeStyle = state.p5Selected === 1 ? "#38bdf8" : "rgba(148,163,184,0.2)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.save();
    ctx.rotate(state.p5RatchetAngle);
    ctx.beginPath();
    for (let i = 0; i < 12; i++) {
      const a0 = (i / 12) * Math.PI * 2;
      const a1 = ((i + 0.65) / 12) * Math.PI * 2;
      const rIn = P5_RATCHET.radius - 8;
      const rOut = P5_RATCHET.radius + 6;
      if (i === 0) ctx.moveTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
      else ctx.lineTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
      ctx.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
    }
    ctx.closePath();
    ctx.fillStyle = "#1e293b";
    ctx.fill();
    ctx.strokeStyle = matched ? "#fbbf24" : "#475569";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.arc(0, 0, P5_RATCHET.hubRadius, 0, Math.PI * 2);
    ctx.fillStyle = state.activated ? "#10b981" : "#0f172a";
    ctx.fill();
    ctx.strokeStyle = matched ? "#fbbf24" : "#475569";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 10px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(matched ? Math.round(state.bargeProgress * 100) + "%" : "LOCKED", 0, 0);
    ctx.restore();
  }

  function drawPhase6() {
    drawPhase4();

    // Overlay animated current arrows/streaks on the water
    const strength = 0.55 + 0.45 * Math.sin(state.pulse * 0.55);
    ctx.save();
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.25 + strength * 0.35})`;
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 6; i++) {
      const offset = ((state.pulse * (55 + strength * 40) + i * 95) % 540);
      const sx = 320 + offset;
      const sy = P4_WATER_Y + 32 + (i % 3) * 38;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 34, sy);
      ctx.lineTo(sx + 26, sy - 6);
      ctx.moveTo(sx + 34, sy);
      ctx.lineTo(sx + 26, sy + 6);
      ctx.stroke();
    }

    ctx.fillStyle = "#38bdf8";
    ctx.font = "700 11px Segoe UI, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(
      `CURRENT: ${strength > 0.65 ? "STRONG EBB ➔" : "MODERATE EBB ➔"}`,
      canvas.width - 24,
      P4_WATER_Y + 24
    );
    ctx.restore();
  }

  function applyP7Delta(idx, delta) {
    if (state.activated || Math.abs(delta) <= 0.001) return;
    if (idx === 1 && state.p7Charges[0] < 1) return; // Must complete A before B

    if (currentPhase === 14) {
      const sx = 330 + Math.sin(state.pulse * 0.55) * 160;
      const capX = P7_CAPSTANS[idx].x;
      if (Math.abs(sx - capX) < 95) {
        state.sentryAlert = 1;
        state.p7Charges[idx] = Math.max(0, state.p7Charges[idx] - Math.abs(delta) * 0.22);
        playActivate(false);
        return;
      }
    }

    if (delta > 0) {
      state.p7Charges[idx] = Math.min(1, state.p7Charges[idx] + delta * 0.14);
      if (idx === 0 && state.p7Charges[0] >= 1) {
        updateTutorialUI();
      }
      if (idx === 1 && state.p7Charges[1] >= 1 && !state.activated) {
        state.activated = true;
        playActivate(true);
        updateTutorialUI();
        setTimeout(() => {
          showCompletion(
            "SEQUENCE COMPLETE",
            "Phase 7 Complete",
            "You operated both interconnected capstans in the correct sequence to unlock the Dual-Lock Gate.",
            false
          );
        }, 650);
      }
    }
  }

  // --- PHASE 7 RENDERING ---
  function drawPhase7() {
    const aDone = state.p7Charges[0] >= 1;

    // Interconnect chain between Capstan A and Capstan B
    ctx.strokeStyle = aDone ? "#22d3ee" : "#334155";
    ctx.lineWidth = aDone ? 8 : 5;
    ctx.beginPath();
    ctx.moveTo(P7_CAPSTANS[0].x + P7_CAPSTANS[0].radius, P7_CAPSTANS[0].y);
    ctx.lineTo(P7_CAPSTANS[1].x - P7_CAPSTANS[1].radius, P7_CAPSTANS[1].y);
    ctx.stroke();

    // Conduit from Capstan B to Dual-Lock Gate
    ctx.strokeStyle = state.activated ? "#34d399" : "#334155";
    ctx.lineWidth = state.activated ? 8 : 5;
    ctx.beginPath();
    ctx.moveTo(P7_CAPSTANS[1].x + P7_CAPSTANS[1].radius, P7_CAPSTANS[1].y);
    ctx.lineTo(720, 295);
    ctx.stroke();

    // Dual-Lock Gate
    ctx.save();
    ctx.translate(740, 295);
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-35, -75, 70, 150);
    ctx.strokeStyle = state.activated ? "#34d399" : "#475569";
    ctx.lineWidth = 4;
    ctx.strokeRect(-35, -75, 70, 150);
    ctx.fillStyle = state.activated ? "#34d399" : "#fbbf24";
    ctx.font = "700 11px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(state.activated ? "GATE OPEN" : "LOCKED", 0, 4);
    ctx.restore();

    // Draw Capstan A and Capstan B
    P7_CAPSTANS.forEach((cap, idx) => {
      const charge = state.p7Charges[idx];
      const locked = idx === 1 && !aDone;
      const isSelected = state.p7Selected === idx;

      ctx.save();
      ctx.translate(cap.x, cap.y);

      // Charge arc
      ctx.beginPath();
      ctx.arc(0, 0, cap.radius + 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * charge);
      ctx.strokeStyle = cap.color;
      ctx.lineWidth = 5;
      ctx.stroke();

      if (isSelected && !locked) {
        ctx.beginPath();
        ctx.arc(0, 0, cap.radius + 20, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.save();
      ctx.rotate(state.p7Angles[idx]);
      ctx.beginPath();
      ctx.arc(0, 0, cap.radius, 0, Math.PI * 2);
      ctx.fillStyle = "#1e293b";
      ctx.fill();
      ctx.strokeStyle = locked ? "#475569" : cap.color;
      ctx.lineWidth = 3;
      ctx.stroke();

      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * (cap.radius + 12), Math.sin(a) * (cap.radius + 12));
        ctx.strokeStyle = locked ? "#475569" : "#94a3b8";
        ctx.lineWidth = 6;
        ctx.lineCap = "round";
        ctx.stroke();
      }
      ctx.restore();

      ctx.beginPath();
      ctx.arc(0, 0, cap.hubRadius, 0, Math.PI * 2);
      ctx.fillStyle = charge >= 1 ? cap.color : "#0f172a";
      ctx.fill();
      ctx.strokeStyle = locked ? "#475569" : cap.color;
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.fillStyle = charge >= 1 ? "#0f172a" : "#f8fafc";
      ctx.font = "700 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(locked ? "LOCKED" : Math.round(charge * 100) + "%", 0, 0);

      ctx.fillStyle = "#e2e8f0";
      ctx.font = "700 11px Segoe UI, sans-serif";
      ctx.fillText(cap.label, 0, cap.radius + 32);
      ctx.restore();
    });
  }

  function drawPhase8() {
    drawPhase4();

    const reqDir = state.bargeProgress < 0.5 ? 1 : -1;
    const isWrong = state.lastDirection !== 0 && state.lastDirection !== reqDir && !state.activated;

    ctx.save();
    ctx.fillStyle = isWrong ? "#f87171" : "#34d399";
    ctx.font = "700 13px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      isWrong
        ? "WRONG DIRECTION — SLOWED!"
        : reqDir === 1
        ? "REQUIRED: CLOCKWISE (CW ↻)"
        : "REQUIRED: COUNTER-CLOCKWISE (CCW ↺)",
      P4_CAPSTAN.x,
      P4_CAPSTAN.y - P4_CAPSTAN.radius - 28
    );
    ctx.restore();
  }

  function drawPhase9() {
    // Water channel
    const waterGrad = ctx.createLinearGradient(0, 170, 0, 450);
    waterGrad.addColorStop(0, "rgba(14, 116, 144, 0.3)");
    waterGrad.addColorStop(1, "rgba(15, 23, 42, 0.85)");
    ctx.fillStyle = waterGrad;
    ctx.fillRect(280, 170, canvas.width - 280, 280);

    const laneY = [245, 375];
    // Lane guide lines
    ctx.setLineDash([8, 8]);
    ctx.strokeStyle = "rgba(52, 211, 153, 0.25)";
    ctx.lineWidth = 2;
    laneY.forEach((y) => {
      ctx.beginPath();
      ctx.moveTo(300, y);
      ctx.lineTo(820, y);
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Floating Jungle Obstacles (Logs)
    const obs = [
      { x: 340 + 420 * 0.36, y: laneY[0], label: "LOG" },
      { x: 340 + 420 * 0.69, y: laneY[1], label: "ROCK" },
    ];
    obs.forEach((o) => {
      ctx.fillStyle = "#78350f";
      ctx.fillRect(o.x - 24, o.y - 16, 48, 32);
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 2;
      ctx.strokeRect(o.x - 24, o.y - 16, 48, 32);
      ctx.fillStyle = "#fde68a";
      ctx.font = "700 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(o.label, o.x, o.y + 4);
    });

    // Barge
    const bx = 340 + 440 * state.bargeProgress;
    const by = laneY[state.bargeLane];
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(P4_CAPSTAN.x + 40, P4_CAPSTAN.y);
    ctx.lineTo(bx - 40, by);
    ctx.stroke();

    ctx.save();
    ctx.translate(bx, by);
    ctx.fillStyle = "#334155";
    ctx.fillRect(-38, -14, 76, 28);
    ctx.strokeStyle = state.activated ? "#34d399" : "#e2e8f0";
    ctx.lineWidth = 3;
    ctx.strokeRect(-38, -14, 76, 28);
    ctx.restore();

    // Vine Ratchet on left
    ctx.save();
    ctx.translate(P4_CAPSTAN.x, P4_CAPSTAN.y);
    ctx.rotate(state.angle);
    ctx.beginPath();
    ctx.arc(0, 0, P4_CAPSTAN.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#1e293b";
    ctx.fill();
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 3;
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (P4_CAPSTAN.radius + 14), Math.sin(a) * (P4_CAPSTAN.radius + 14));
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 6;
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = "#34d399";
    ctx.font = "700 12px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(
      state.bargeLane === 0 ? "LANE: UPPER (CW)" : "LANE: LOWER (CCW)",
      P4_CAPSTAN.x,
      P4_CAPSTAN.y + P4_CAPSTAN.radius + 34
    );
  }

  function drawPhase10() {
    drawPhase6();
    ctx.fillStyle = "#f59e0b";
    ctx.font = "700 12px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("HEAVY BARGE — STRONG CURRENT", 560, 120);
  }

  function drawPhase11() {
    // Central Walkway
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(300, 220, 520, 150);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 3;
    ctx.strokeRect(300, 220, 520, 150);
    ctx.fillStyle = "#64748b";
    ctx.font = "700 11px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("CENTRAL WALKWAY", 560, 206);

    // Sound-sensitive Sentries patrolling
    const sentries = [
      { x: 520 + Math.sin(state.pulse * 0.55) * 210, y: 265 },
      { x: 520 - Math.sin(state.pulse * 0.42) * 210, y: 325 },
    ];
    sentries.forEach((s) => {
      const near = s.x < 420;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 110, 0, Math.PI * 2);
      ctx.fillStyle = state.sentryAlert > 0.1 && near ? "rgba(248, 113, 113, 0.22)" : "rgba(251, 191, 36, 0.08)";
      ctx.fill();
      ctx.strokeStyle = near ? "#f87171" : "rgba(251, 191, 36, 0.35)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(s.x, s.y, 14, 0, Math.PI * 2);
      ctx.fillStyle = state.sentryAlert > 0.1 && near ? "#ef4444" : "#fbbf24";
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.font = "700 11px Segoe UI, sans-serif";
      ctx.fillText(state.sentryAlert > 0.1 && near ? "!" : "S", s.x, s.y + 4);
    });

    // Capstan on left
    ctx.save();
    ctx.translate(P4_CAPSTAN.x, P4_CAPSTAN.y);
    ctx.beginPath();
    ctx.arc(0, 0, P4_CAPSTAN.radius + 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * state.bargeProgress);
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.save();
    ctx.rotate(state.angle);
    ctx.beginPath();
    ctx.arc(0, 0, P4_CAPSTAN.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#1e293b";
    ctx.fill();
    ctx.strokeStyle = state.sentryAlert > 0.1 ? "#f87171" : "#34d399";
    ctx.lineWidth = 3;
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (P4_CAPSTAN.radius + 14), Math.sin(a) * (P4_CAPSTAN.radius + 14));
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 6;
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(Math.round(state.bargeProgress * 100) + "%", 0, 4);
    ctx.restore();
  }

  function drawPhase12() {
    drawPhase11();

    // Noise Meter above Capstan
    const mx = P4_CAPSTAN.x - 70;
    const my = P4_CAPSTAN.y - P4_CAPSTAN.radius - 46;
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(mx, my, 140, 14);
    ctx.fillStyle = state.noiseLevel > 0.8 ? "#ef4444" : state.noiseLevel > 0.5 ? "#fbbf24" : "#34d399";
    ctx.fillRect(mx + 2, my + 2, 136 * state.noiseLevel, 10);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 2;
    ctx.strokeRect(mx, my, 140, 14);

    ctx.fillStyle = state.noiseLevel > 0.8 ? "#f87171" : "#e2e8f0";
    ctx.font = "700 10px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(state.noiseLevel > 0.8 ? "TOO LOUD!" : "NOISE METER", P4_CAPSTAN.x, my - 6);
  }

  function drawPhase13() {
    drawPhase4();

    // Patrol Points P1, P2, P3 above the water
    const points = [
      { x: 340, label: "P1" },
      { x: 540, label: "P2" },
      { x: 740, label: "P3" },
    ];
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(340, 185);
    ctx.lineTo(740, 185);
    ctx.stroke();

    points.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, 185, 8, 0, Math.PI * 2);
      ctx.fillStyle = "#1e293b";
      ctx.fill();
      ctx.strokeStyle = p.label === "P1" ? "#f87171" : "#64748b";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#94a3b8";
      ctx.font = "700 10px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(p.label, p.x, 168);
    });

    // Patrolling Sentry
    const sx = 540 + Math.sin(state.pulse * 0.5) * 200;
    const nearP1 = sx < 410;
    ctx.beginPath();
    ctx.arc(sx, 185, 14, 0, Math.PI * 2);
    ctx.fillStyle = state.sentryAlert > 0.1 && nearP1 ? "#ef4444" : "#fbbf24";
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.font = "700 11px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(state.sentryAlert > 0.1 && nearP1 ? "!" : "S", sx, 189);
  }

  function drawPhase14() {
    drawPhase7();

    // Patrolling Sentry above Capstans A & B
    const sx = 330 + Math.sin(state.pulse * 0.55) * 160;
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(170, 145);
    ctx.lineTo(490, 145);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(sx, 145, 95, 0, Math.PI * 2);
    ctx.fillStyle = state.sentryAlert > 0.1 ? "rgba(248, 113, 113, 0.2)" : "rgba(251, 191, 36, 0.08)";
    ctx.fill();
    ctx.strokeStyle = state.sentryAlert > 0.1 ? "#f87171" : "rgba(251, 191, 36, 0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(sx, 145, 14, 0, Math.PI * 2);
    ctx.fillStyle = state.sentryAlert > 0.1 ? "#ef4444" : "#fbbf24";
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.font = "700 11px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(state.sentryAlert > 0.1 ? "!" : "S", sx, 149);
  }

  function drawPhase15() {
    drawPhase4();
    drawPhase12();
  }

  function drawPhase16() {
    // Jungle Vine Canopy on right
    ctx.fillStyle = "rgba(20, 83, 45, 0.35)";
    ctx.fillRect(420, 110, 420, 340);
    ctx.strokeStyle = "#166534";
    ctx.lineWidth = 3;
    ctx.strokeRect(420, 110, 420, 340);

    const predators = [
      { x: 560, y: 205, active: Math.sin(state.pulse * 0.65) > 0.25 },
      { x: 690, y: 355, active: Math.sin(state.pulse * 0.65 + 2.4) > 0.25 },
    ];

    predators.forEach((p) => {
      if (p.active) {
        // Temporary Detection Zone
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.arc(p.x, p.y, 260, Math.PI - 0.55, Math.PI + 0.55);
        ctx.closePath();
        ctx.fillStyle = state.sentryAlert > 0.1 ? "rgba(239, 68, 68, 0.28)" : "rgba(251, 191, 36, 0.16)";
        ctx.fill();
        ctx.strokeStyle = state.sentryAlert > 0.1 ? "#ef4444" : "#fbbf24";
        ctx.lineWidth = 2;
        ctx.stroke();

        // Glowing Eyes
        ctx.fillStyle = state.sentryAlert > 0.1 ? "#ef4444" : "#fde047";
        ctx.beginPath();
        ctx.arc(p.x - 10, p.y - 4, 5, 0, Math.PI * 2);
        ctx.arc(p.x + 10, p.y - 4, 5, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // Camouflaged (eyes closed)
        ctx.strokeStyle = "#15803d";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(p.x - 14, p.y);
        ctx.lineTo(p.x - 4, p.y);
        ctx.moveTo(p.x + 4, p.y);
        ctx.lineTo(p.x + 14, p.y);
        ctx.stroke();
      }
    });

    // Capstan on left
    ctx.save();
    ctx.translate(P4_CAPSTAN.x, P4_CAPSTAN.y);
    ctx.beginPath();
    ctx.arc(0, 0, P4_CAPSTAN.radius + 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * state.bargeProgress);
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.save();
    ctx.rotate(state.angle);
    ctx.beginPath();
    ctx.arc(0, 0, P4_CAPSTAN.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#1e293b";
    ctx.fill();
    ctx.strokeStyle = state.sentryAlert > 0.1 ? "#ef4444" : "#34d399";
    ctx.lineWidth = 3;
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (P4_CAPSTAN.radius + 14), Math.sin(a) * (P4_CAPSTAN.radius + 14));
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 6;
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(Math.round(state.bargeProgress * 100) + "%", 0, 4);
    ctx.restore();
  }

  function drawPhase17() {
    const px = 560;
    const py = 295;
    const viewAngle = Math.PI * (0.5 + 0.5 * Math.sin(state.pulse * 0.55));
    const watching = viewAngle > Math.PI * 0.65;

    // Sweeping Detection Cone
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.arc(px, py, 320, viewAngle - 0.45, viewAngle + 0.45);
    ctx.closePath();
    ctx.fillStyle = watching
      ? state.sentryAlert > 0.1
        ? "rgba(239, 68, 68, 0.3)"
        : "rgba(251, 191, 36, 0.18)"
      : "rgba(52, 211, 153, 0.1)";
    ctx.fill();
    ctx.strokeStyle = watching ? "#fbbf24" : "#34d399";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Predator Body
    ctx.beginPath();
    ctx.arc(px, py, 18, 0, Math.PI * 2);
    ctx.fillStyle = watching ? "#fbbf24" : "#166534";
    ctx.fill();
    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 3;
    ctx.stroke();

    // Capstan on left
    ctx.save();
    ctx.translate(P4_CAPSTAN.x, P4_CAPSTAN.y);
    ctx.beginPath();
    ctx.arc(0, 0, P4_CAPSTAN.radius + 12, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * state.bargeProgress);
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.save();
    ctx.rotate(state.angle);
    ctx.beginPath();
    ctx.arc(0, 0, P4_CAPSTAN.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#1e293b";
    ctx.fill();
    ctx.strokeStyle = state.sentryAlert > 0.1 ? "#ef4444" : "#34d399";
    ctx.lineWidth = 3;
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (P4_CAPSTAN.radius + 14), Math.sin(a) * (P4_CAPSTAN.radius + 14));
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 6;
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(Math.round(state.bargeProgress * 100) + "%", 0, 4);
    ctx.restore();
  }

  function drawPhase18() {
    const capY = 295 + Math.sin(state.pulse * 0.7) * 110;
    const predUpper = Math.sin(state.pulse * 0.45) > 0;

    // Track for moving capstan
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(P4_CAPSTAN.x, 160);
    ctx.lineTo(P4_CAPSTAN.x, 430);
    ctx.stroke();

    // Predator's active zone (Upper or Lower)
    const zy = predUpper ? 110 : 295;
    ctx.fillStyle = state.sentryAlert > 0.1 ? "rgba(239, 68, 68, 0.22)" : "rgba(251, 191, 36, 0.12)";
    ctx.fillRect(100, zy, 700, 185);
    ctx.strokeStyle = "#fbbf24";
    ctx.lineWidth = 2;
    ctx.strokeRect(100, zy, 700, 185);

    ctx.fillStyle = "#fbbf24";
    ctx.font = "700 12px Segoe UI, sans-serif";
    ctx.textAlign = "right";
    ctx.fillText(predUpper ? "PREDATOR ZONE (UPPER)" : "PREDATOR ZONE (LOWER)", 780, zy + 24);

    // Moving Capstan
    ctx.save();
    ctx.translate(P4_CAPSTAN.x, capY);
    ctx.beginPath();
    ctx.arc(0, 0, P4_CAPSTAN.radius + 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * state.bargeProgress);
    ctx.strokeStyle = "#34d399";
    ctx.lineWidth = 5;
    ctx.stroke();

    ctx.save();
    ctx.rotate(state.angle);
    ctx.beginPath();
    ctx.arc(0, 0, P4_CAPSTAN.radius, 0, Math.PI * 2);
    ctx.fillStyle = "#1e293b";
    ctx.fill();
    ctx.strokeStyle = state.sentryAlert > 0.1 ? "#ef4444" : "#34d399";
    ctx.lineWidth = 3;
    ctx.stroke();
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(a) * (P4_CAPSTAN.radius + 12), Math.sin(a) * (P4_CAPSTAN.radius + 12));
      ctx.strokeStyle = "#94a3b8";
      ctx.lineWidth = 6;
      ctx.stroke();
    }
    ctx.restore();

    ctx.fillStyle = "#f8fafc";
    ctx.font = "700 12px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(Math.round(state.bargeProgress * 100) + "%", 0, 4);
    ctx.restore();
  }

  function drawPhase19() {
    drawPhase13();

    // Camouflage Predator Eyes in upper-right canopy
    const predActive = Math.sin(state.pulse * 0.65) > 0.35;
    const px = 720;
    const py = 120;
    if (predActive) {
      ctx.fillStyle = state.sentryAlert > 0.1 ? "rgba(239, 68, 68, 0.25)" : "rgba(251, 191, 36, 0.16)";
      ctx.beginPath();
      ctx.arc(px, py, 90, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = state.sentryAlert > 0.1 ? "#ef4444" : "#fde047";
      ctx.beginPath();
      ctx.arc(px - 10, py, 5, 0, Math.PI * 2);
      ctx.arc(px + 10, py, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = "#15803d";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px - 14, py);
      ctx.lineTo(px - 4, py);
      ctx.moveTo(px + 4, py);
      ctx.lineTo(px + 14, py);
      ctx.stroke();
    }
  }

  function drawPhase20() {
    drawPhase9();

    // Camouflage Predator Eyes in upper-right canopy
    const predActive = Math.sin(state.pulse * 0.65) > 0.35;
    const px = 720;
    const py = 115;
    if (predActive) {
      ctx.fillStyle = state.sentryAlert > 0.1 ? "rgba(239, 68, 68, 0.25)" : "rgba(251, 191, 36, 0.16)";
      ctx.beginPath();
      ctx.arc(px, py, 85, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = state.sentryAlert > 0.1 ? "#ef4444" : "#fde047";
      ctx.beginPath();
      ctx.arc(px - 10, py, 5, 0, Math.PI * 2);
      ctx.arc(px + 10, py, 5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = "#15803d";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px - 14, py);
      ctx.lineTo(px - 4, py);
      ctx.moveTo(px + 4, py);
      ctx.lineTo(px + 14, py);
      ctx.stroke();
    }
  }

  function applyP21Delta(idx, delta) {
    if (state.activated || Math.abs(delta) <= 0.001) return;
    if (idx > 0 && state.p21Charges[idx - 1] < 1) return;
    if (delta > 0) {
      state.p21Charges[idx] = Math.min(1, state.p21Charges[idx] + delta * 0.16);
      if (state.p21Charges[idx] >= 1) {
        updateTutorialUI();
        if (idx === 3 && !state.activated) {
          state.activated = true;
          playActivate(true);
          updateTutorialUI();
          setTimeout(() => {
            showCompletion(
              "NETWORK POWERED",
              "Phase 21 Complete",
              "You activated all four interconnected capstan nodes in the correct sequence!",
              false
            );
          }, 650);
        }
      }
    }
  }

  function drawPhase21() {
    // Interconnect lines N1 -> N2 -> N3 -> N4
    for (let i = 0; i < P21_NODES.length - 1; i++) {
      const a = P21_NODES[i];
      const b = P21_NODES[i + 1];
      const done = state.p21Charges[i] >= 1;
      ctx.strokeStyle = done ? a.color : "#334155";
      ctx.lineWidth = done ? 6 : 3;
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }

    P21_NODES.forEach((n, idx) => {
      const charge = state.p21Charges[idx];
      const locked = idx > 0 && state.p21Charges[idx - 1] < 1;
      const isSelected = state.p21Selected === idx;

      ctx.save();
      ctx.translate(n.x, n.y);

      ctx.beginPath();
      ctx.arc(0, 0, n.radius + 10, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * charge);
      ctx.strokeStyle = n.color;
      ctx.lineWidth = 4;
      ctx.stroke();

      if (isSelected && !locked) {
        ctx.beginPath();
        ctx.arc(0, 0, n.radius + 16, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(56, 189, 248, 0.45)";
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      ctx.save();
      ctx.rotate(state.p21Angles[idx]);
      ctx.beginPath();
      ctx.arc(0, 0, n.radius, 0, Math.PI * 2);
      ctx.fillStyle = "#1e293b";
      ctx.fill();
      ctx.strokeStyle = locked ? "#475569" : n.color;
      ctx.lineWidth = 3;
      ctx.stroke();
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * (n.radius + 10), Math.sin(a) * (n.radius + 10));
        ctx.strokeStyle = locked ? "#475569" : "#94a3b8";
        ctx.lineWidth = 5;
        ctx.stroke();
      }
      ctx.restore();

      ctx.fillStyle = charge >= 1 ? n.color : "#f8fafc";
      ctx.font = "700 12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(locked ? "LOCK" : n.label, 0, 4);
      ctx.restore();
    });
  }

  function drawPhase22() {
    const activePigment = PIGMENTS[getActivePigmentIndex()];
    drawConduit(activePigment);
    drawCapstan(activePigment);

    // 3-Step Sequence Display on the right
    const seq = [
      { label: "1. CYAN (CW ↻)", color: "#22d3ee" },
      { label: "2. MAGENTA (CCW ↺)", color: "#e879f9" },
      { label: "3. AMBER (CW ↻)", color: "#fbbf24" },
    ];
    seq.forEach((s, i) => {
      const y = 195 + i * 70;
      const done = state.p22Step > i || state.activated;
      const current = state.p22Step === i && !state.activated;
      ctx.fillStyle = done ? s.color : "#1e293b";
      ctx.fillRect(580, y, 220, 44);
      ctx.strokeStyle = current ? "#38bdf8" : s.color;
      ctx.lineWidth = current ? 3 : 2;
      ctx.strokeRect(580, y, 220, 44);
      ctx.fillStyle = done ? "#0f172a" : "#f8fafc";
      ctx.font = "700 12px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(done ? "✓ " + s.label : s.label, 690, y + 26);
    });
  }

  function drawPhase23() {
    drawPhase16();
    // Overlay 2 patrolling sentries on the central walkway
    const sentries = [
      { x: 520 + Math.sin(state.pulse * 0.55) * 210, y: 265 },
      { x: 520 - Math.sin(state.pulse * 0.42) * 210, y: 325 },
    ];
    sentries.forEach((s) => {
      const near = s.x < 420;
      ctx.beginPath();
      ctx.arc(s.x, s.y, 14, 0, Math.PI * 2);
      ctx.fillStyle = state.sentryAlert > 0.1 && near ? "#ef4444" : "#fbbf24";
      ctx.fill();
      ctx.fillStyle = "#0f172a";
      ctx.font = "700 11px Segoe UI, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(state.sentryAlert > 0.1 && near ? "!" : "S", s.x, s.y + 4);
    });
  }

  function drawPhase24() {
    drawPhase9();
    ctx.fillStyle = "#f59e0b";
    ctx.font = "700 12px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("EXTREMELY HEAVY BARGE — STRONG CURRENTS", 560, 145);
  }

  function drawPhase25() {
    drawPhase20();
    ctx.fillStyle = "#34d399";
    ctx.font = "700 12px Segoe UI, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("JUNGLE MASTER FINALE", 560, 145);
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
    } else if (currentPhase === 2) {
      drawVineNetwork();
      drawRatchet();
    } else if (currentPhase === 3) {
      drawPhase3();
    } else if (currentPhase === 4) {
      drawPhase4();
    } else if (currentPhase === 5) {
      drawPhase5();
    } else if (currentPhase === 6) {
      drawPhase6();
    } else if (currentPhase === 7) {
      drawPhase7();
    } else if (currentPhase === 8) {
      drawPhase8();
    } else if (currentPhase === 9) {
      drawPhase9();
    } else if (currentPhase === 10) {
      drawPhase10();
    } else if (currentPhase === 11) {
      drawPhase11();
    } else if (currentPhase === 12) {
      drawPhase12();
    } else if (currentPhase === 13) {
      drawPhase13();
    } else if (currentPhase === 14) {
      drawPhase14();
    } else if (currentPhase === 15) {
      drawPhase15();
    } else if (currentPhase === 16) {
      drawPhase16();
    } else if (currentPhase === 17) {
      drawPhase17();
    } else if (currentPhase === 18) {
      drawPhase18();
    } else if (currentPhase === 19) {
      drawPhase19();
    } else if (currentPhase === 20) {
      drawPhase20();
    } else if (currentPhase === 21) {
      drawPhase21();
    } else if (currentPhase === 22) {
      drawPhase22();
    } else if (currentPhase === 23) {
      drawPhase23();
    } else if (currentPhase === 24) {
      drawPhase24();
    } else {
      drawPhase25();
    }

    requestAnimationFrame(loop);
  }

  updateTutorialUI();
  requestAnimationFrame(loop);
})();

/* =====================================================================
   Unicorn Doctor — Main Interactive Clinic Game Logic
   ===================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'unicorn_doctor_save_v1';

  const TOOL_META = {
    wash: { emoji: '🫧', label: 'Wash' },
    brush: { emoji: '🪮', label: 'Brush' },
    heal: { emoji: '🩹', label: 'Band-Aid' },
    polish: { emoji: '✨', label: 'Polish' },
    checkup: { emoji: '🩺', label: 'Heart' },
    potion: { emoji: '🧪', label: 'Potion' }
  };

  // Approximate center coords in SVG viewBox (360 x 320) for forgiving hit detection
  const ZONE_CENTERS = {
    wash: { x: 170, y: 208, r: 95 },
    brush: { x: 172, y: 155, r: 118 },
    heal: { x: 219, y: 244, r: 62 },
    polish: { x: 252, y: 74, r: 68 },
    checkup: { x: 194, y: 196, r: 72 },
    potion: { x: 256, y: 148, r: 78 }
  };

  // DOM References
  const titleScreen = document.getElementById('title-screen');
  const gameScreen = document.getElementById('game-screen');
  const titlePreview = document.getElementById('title-unicorn-preview');
  const playBtn = document.getElementById('play-btn');
  const homeBtn = document.getElementById('home-btn');
  const soundBtn = document.getElementById('sound-btn');
  const stickersBtn = document.getElementById('stickers-btn');
  const installHintBtn = document.getElementById('install-hint-btn');

  const titleHearts = document.getElementById('title-hearts');
  const titleHelped = document.getElementById('title-helped');
  const stickerCountBadge = document.getElementById('sticker-count-badge');

  const patientNameEl = document.getElementById('patient-name');
  const patientMoodEl = document.getElementById('patient-mood-emoji');
  const careProgressFill = document.getElementById('care-progress-fill');
  const clueBubble = document.getElementById('clue-bubble');
  const clueIcon = document.getElementById('clue-icon');
  const clueText = document.getElementById('clue-text');
  const issueChipsEl = document.getElementById('issue-chips');

  const unicornArena = document.getElementById('unicorn-arena');
  const unicornWrapper = document.getElementById('unicorn-wrapper');
  const fxLayer = document.getElementById('fx-layer');
  const toolCursor = document.getElementById('active-tool-cursor');
  const toolButtons = Array.from(document.querySelectorAll('.tool-btn'));

  const celebrationModal = document.getElementById('celebration-modal');
  const celebrationTitle = document.getElementById('celebration-title');
  const celebrationSubtitle = document.getElementById('celebration-subtitle');
  const rewardStickerEmoji = document.getElementById('reward-sticker-emoji');
  const rewardStickerName = document.getElementById('reward-sticker-name');
  const nextUnicornBtn = document.getElementById('next-unicorn-btn');

  const stickerModal = document.getElementById('sticker-modal');
  const closeStickersBtn = document.getElementById('close-stickers-btn');
  const modalHearts = document.getElementById('modal-hearts');
  const modalHelped = document.getElementById('modal-helped');
  const stickerGrid = document.getElementById('sticker-grid');

  // Persistent Save State
  let save = loadSave();

  // Current Game Session State
  let lastUnicornIndex = -1;
  let currentUnicorn = null;
  let issues = []; // [{ id, progress: 0..1, done: bool }]
  let selectedTool = null;
  let isPointerDown = false;
  let lastPointerPos = null;
  let isCelebrating = false;
  let checkupInterval = null;
  let lastWrongBeep = 0;
  let renderPending = false;

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          hearts: Number(parsed.hearts) || 0,
          helped: Number(parsed.helped) || 0,
          stickers: Array.isArray(parsed.stickers) ? parsed.stickers : []
        };
      }
    } catch (_) {}
    return { hearts: 0, helped: 0, stickers: [] };
  }

  function persistSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
    } catch (_) {}
    updateStatsUI();
  }

  function updateStatsUI() {
    titleHearts.textContent = String(save.hearts);
    titleHelped.textContent = String(save.helped);
    stickerCountBadge.textContent = String(save.stickers.length);
    modalHearts.textContent = String(save.hearts);
    modalHelped.textContent = String(save.helped);
  }

  function updateSoundIcon() {
    soundBtn.textContent = SoundFX.isMuted() ? '🔇' : '🔊';
  }

  function showTitleHintIfSafari() {
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    const dismissed = sessionStorage.getItem('hide_install_hint') === '1';
    if (isIOS && !isStandalone && !dismissed) {
      installHintBtn.classList.remove('hidden');
    }
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // Pick a new unicorn patient & random set of 4 care tasks
  function startNewPatient() {
    isCelebrating = false;
    stopCheckupTimer();
    celebrationModal.classList.add('hidden');
    unicornWrapper.classList.remove('happy-bounce', 'rub-wiggle');

    // Rotate through unicorns without immediate repeat
    let idx = Math.floor(Math.random() * UNICORN_ROSTER.length);
    if (idx === lastUnicornIndex) {
      idx = (idx + 1) % UNICORN_ROSTER.length;
    }
    lastUnicornIndex = idx;
    currentUnicorn = UNICORN_ROSTER[idx];

    const groomingPool = shuffle(['wash', 'brush', 'polish']);
    const clinicPool = shuffle(['heal', 'checkup', 'potion']);
    // 2 grooming + 2 medical/care tasks = 4 fun steps per unicorn
    const chosenIds = shuffle([
      groomingPool[0],
      groomingPool[1],
      clinicPool[0],
      clinicPool[1]
    ]);

    issues = chosenIds.map((id) => ({
      id,
      progress: 0,
      done: false
    }));

    patientNameEl.textContent = currentUnicorn.name;
    // Automatically select the first needed tool so kids can jump right in!
    selectTool(issues[0].id, false);
    renderIssueChips();
    renderUnicorn();
    updateProgressUI();
    showClueForNextIssue();
  }

  function getActiveIssue(toolId) {
    return issues.find((item) => item.id === toolId && !item.done) || null;
  }

  function getFirstUndoneIssue() {
    return issues.find((item) => !item.done) || null;
  }

  function selectTool(toolId, playSound = true) {
    selectedTool = toolId;
    if (playSound) SoundFX.selectTool();

    toolButtons.forEach((btn) => {
      const id = btn.dataset.tool;
      btn.classList.toggle('selected', id === selectedTool);
      btn.classList.toggle('needed', Boolean(getActiveIssue(id)));
    });

    toolCursor.textContent = TOOL_META[toolId] ? TOOL_META[toolId].emoji : '✨';

    const matchingIssue = getActiveIssue(toolId);
    if (matchingIssue) {
      const def = ISSUE_DEFS[toolId];
      setClue(def.icon, `${currentUnicorn.name} ${def.prompt}`);
    } else if (!isCelebrating) {
      const next = getFirstUndoneIssue();
      if (next) {
        const def = ISSUE_DEFS[next.id];
        setClue(def.icon, `Try ${TOOL_META[next.id].label} next! ${def.icon}`);
      }
    }

    renderIssueChips();
  }

  function setClue(icon, text) {
    clueIcon.textContent = icon;
    clueText.textContent = text;
    clueBubble.classList.remove('pulse');
    void clueBubble.offsetWidth;
    clueBubble.classList.add('pulse');
  }

  function showClueForNextIssue() {
    const next = getFirstUndoneIssue();
    if (!next) {
      setClue('💖', `${currentUnicorn.name} feels AMAZING!`);
      return;
    }
    const def = ISSUE_DEFS[next.id];
    setClue(def.icon, `${currentUnicorn.name} ${def.prompt}`);
  }

  function renderIssueChips() {
    issueChipsEl.innerHTML = '';
    issues.forEach((item) => {
      const def = ISSUE_DEFS[item.id];
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'issue-chip';
      if (item.done) {
        chip.classList.add('done');
      } else if (item.id === selectedTool) {
        chip.classList.add('active');
      }
      chip.innerHTML = `<span>${item.done ? '✅' : def.icon}</span><span>${def.label}</span>`;
      chip.addEventListener('click', () => {
        SoundFX.unlock();
        if (!item.done) {
          selectTool(item.id, true);
        }
      });
      issueChipsEl.appendChild(chip);
    });
  }

  function renderUnicorn() {
    const wash = issues.find((i) => i.id === 'wash');
    const brush = issues.find((i) => i.id === 'brush');
    const heal = issues.find((i) => i.id === 'heal');
    const polish = issues.find((i) => i.id === 'polish');
    const checkup = issues.find((i) => i.id === 'checkup');
    const potion = issues.find((i) => i.id === 'potion');

    const allDone = issues.every((i) => i.done);
    const doneCount = issues.filter((i) => i.done).length;
    const mood = allDone ? 'happy' : doneCount >= 2 ? 'calm' : 'worried';

    const state = {
      mood,
      mudOpacity: wash && !wash.done ? Math.max(0, 1 - wash.progress) : 0,
      tangleOpacity: brush && !brush.done ? Math.max(0, 1 - brush.progress) : 0,
      booBooVisible: Boolean(heal),
      bandaidPlaced: Boolean(heal && heal.done),
      hornShine: polish ? (polish.done ? 1 : polish.progress * 0.8) : 1,
      feverActive: Boolean(potion && !potion.done),
      checkupActive: Boolean(checkup && !checkup.done),
      checkupPct: checkup ? checkup.progress : 0,
      allBetter: allDone
    };

    unicornWrapper.innerHTML = buildUnicornSVG(currentUnicorn, state);
    patientMoodEl.textContent = allDone ? '🥰' : doneCount >= 2 ? '😊' : '🥹';
  }

  function scheduleRenderUnicorn() {
    if (renderPending) return;
    renderPending = true;
    requestAnimationFrame(() => {
      renderPending = false;
      renderUnicorn();
    });
  }

  function updateProgressUI() {
    const total = issues.length || 1;
    const sum = issues.reduce((acc, item) => acc + (item.done ? 1 : item.progress), 0);
    const pct = Math.min(100, Math.round((sum / total) * 100));
    careProgressFill.style.width = `${pct}%`;

    toolButtons.forEach((btn) => {
      const id = btn.dataset.tool;
      btn.classList.toggle('needed', Boolean(getActiveIssue(id)));
    });
  }

  // Convert screen pointer coordinates into SVG viewBox (360 x 320) coords
  function pointerToSvgCoords(clientX, clientY) {
    const svg = unicornWrapper.querySelector('svg');
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const x = ((clientX - rect.left) / rect.width) * 360;
    const y = ((clientY - rect.top) / rect.height) * 320;
    return { x, y };
  }

  function isInsideZone(svgPt, toolId) {
    if (!svgPt) return false;
    const zone = ZONE_CENTERS[toolId];
    if (!zone) return false;
    const dx = svgPt.x - zone.x;
    const dy = svgPt.y - zone.y;
    return Math.sqrt(dx * dx + dy * dy) <= zone.r;
  }

  function positionToolCursor(clientX, clientY, isTouch) {
    const arenaRect = unicornArena.getBoundingClientRect();
    const x = clientX - arenaRect.left;
    // Offset slightly above finger on touch so the child sees the tool clearly
    const y = clientY - arenaRect.top - (isTouch ? 34 : 0);
    toolCursor.style.left = `${x}px`;
    toolCursor.style.top = `${y}px`;
    toolCursor.classList.remove('hidden');
  }

  // Spawn visual particles inside fxLayer
  function spawnParticles(clientX, clientY, toolId, count = 3) {
    const arenaRect = unicornArena.getBoundingClientRect();
    const baseX = clientX - arenaRect.left;
    const baseY = clientY - arenaRect.top;

    for (let i = 0; i < count; i++) {
      const el = document.createElement('span');
      const dx = (Math.random() - 0.5) * 86;
      const dy = -28 - Math.random() * 64;
      const rot = `${Math.round((Math.random() - 0.5) * 140)}deg`;

      el.style.left = `${baseX}px`;
      el.style.top = `${baseY}px`;
      el.style.setProperty('--dx', `${dx}px`);
      el.style.setProperty('--dy', `${dy}px`);
      el.style.setProperty('--rot', rot);

      if (toolId === 'wash') {
        el.className = 'bubble-particle';
        const size = 12 + Math.random() * 18;
        el.style.width = `${size}px`;
        el.style.height = `${size}px`;
      } else {
        el.className = 'particle';
        const palette = {
          brush: ['✨', '🍃', '🌸', '💜'],
          heal: ['💖', '⭐', '✨', '🩹'],
          polish: ['✨', '⭐', '🌟', '💫'],
          checkup: ['💓', '💖', '💗'],
          potion: ['🫧', '🌈', '✨', '💧']
        };
        const icons = palette[toolId] || ['✨', '💖'];
        el.textContent = icons[Math.floor(Math.random() * icons.length)];
        el.style.fontSize = `${16 + Math.random() * 12}px`;
      }

      fxLayer.appendChild(el);
      setTimeout(() => el.remove(), 980);
    }
  }

  function applyToolWork(toolId, amount, clientX, clientY) {
    if (isCelebrating) return;
    const issue = getActiveIssue(toolId);
    if (!issue) {
      const now = Date.now();
      if (now - lastWrongBeep > 700) {
        lastWrongBeep = now;
        SoundFX.wrongTool();
        const next = getFirstUndoneIssue();
        if (next) {
          setClue(ISSUE_DEFS[next.id].icon, `Tap ${TOOL_META[next.id].label} for the next step!`);
        }
      }
      return;
    }

    issue.progress = Math.min(1, issue.progress + amount);
    spawnParticles(clientX, clientY, toolId, toolId === 'wash' ? 2 : 1);

    if (toolId === 'wash') SoundFX.bubble();
    else if (toolId === 'brush') SoundFX.brush();
    else if (toolId === 'polish') SoundFX.sparkle();
    else if (toolId === 'heal') SoundFX.bandaid();
    else if (toolId === 'checkup') SoundFX.heartbeat();
    else if (toolId === 'potion') SoundFX.potion();

    unicornWrapper.classList.add('rub-wiggle');

    if (issue.progress >= 1 && !issue.done) {
      completeIssue(issue, clientX, clientY);
    } else {
      scheduleRenderUnicorn();
      updateProgressUI();
    }
  }

  function completeIssue(issue, clientX, clientY) {
    issue.done = true;
    issue.progress = 1;
    stopCheckupTimer();
    unicornWrapper.classList.remove('rub-wiggle');

    SoundFX.stepDone();
    save.hearts += 1;
    persistSave();

    spawnParticles(clientX, clientY, issue.id, 10);
    renderUnicorn();
    renderIssueChips();
    updateProgressUI();

    const next = getFirstUndoneIssue();
    if (next) {
      unicornWrapper.classList.remove('happy-bounce');
      void unicornWrapper.offsetWidth;
      unicornWrapper.classList.add('happy-bounce');
      setTimeout(() => {
        unicornWrapper.classList.remove('happy-bounce');
      }, 900);
      // Automatically hand the player the next needed tool!
      selectTool(next.id, false);
    } else {
      triggerCelebration();
    }
  }

  function triggerCelebration() {
    isCelebrating = true;
    toolCursor.classList.add('hidden');
    SoundFX.celebrate();

    save.helped += 1;
    save.hearts += 3;

    // Award a new sticker if any locked remain; otherwise pick a bonus favorite
    const locked = STICKERS.filter((s) => !save.stickers.includes(s.id));
    const reward = locked.length > 0
      ? locked[0]
      : STICKERS[Math.floor(Math.random() * STICKERS.length)];

    if (!save.stickers.includes(reward.id)) {
      save.stickers.push(reward.id);
    }
    persistSave();

    setClue('🎉', `${currentUnicorn.name} is ALL BETTER!`);
    unicornWrapper.classList.remove('rub-wiggle');
    unicornWrapper.classList.add('happy-bounce');
    launchConfetti();

    setTimeout(() => {
      celebrationTitle.textContent = `Yay! ${currentUnicorn.name} is All Better!`;
      celebrationSubtitle.textContent = 'You earned 3 bonus hearts!';
      rewardStickerEmoji.textContent = reward.emoji;
      rewardStickerName.textContent = reward.name;
      celebrationModal.classList.remove('hidden');
    }, 650);
  }

  function launchConfetti() {
    const colors = ['#FF6EB4', '#FFE066', '#73DBFF', '#C78BFF', '#5BE0B5', '#FF9B71'];
    for (let i = 0; i < 36; i++) {
      const piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = `${Math.random() * 100}vw`;
      piece.style.top = `${-10 - Math.random() * 30}px`;
      piece.style.background = colors[i % colors.length];
      piece.style.setProperty('--dx', `${(Math.random() - 0.5) * 180}px`);
      piece.style.setProperty('--rot', `${360 + Math.random() * 540}deg`);
      piece.style.animationDelay = `${Math.random() * 0.45}s`;
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 2200);
    }
  }

  function stopCheckupTimer() {
    if (checkupInterval) {
      clearInterval(checkupInterval);
      checkupInterval = null;
    }
  }

  function handlePointerDown(e) {
    if (isCelebrating || !selectedTool) return;
    SoundFX.unlock();
    isPointerDown = true;
    lastPointerPos = { x: e.clientX, y: e.clientY };

    const isTouch = e.pointerType === 'touch';
    positionToolCursor(e.clientX, e.clientY, isTouch);
    toolCursor.classList.add('rubbing');

    if (unicornArena.setPointerCapture) {
      try { unicornArena.setPointerCapture(e.pointerId); } catch (_) {}
    }

    const svgPt = pointerToSvgCoords(e.clientX, e.clientY);
    if (!isInsideZone(svgPt, selectedTool)) return;

    // Instant tap actions for band-aid, generous progress for rubbing tools
    if (selectedTool === 'heal') {
      applyToolWork('heal', 1.0, e.clientX, e.clientY);
    } else if (selectedTool === 'checkup') {
      applyToolWork('checkup', 0.25, e.clientX, e.clientY);
      stopCheckupTimer();
      checkupInterval = setInterval(() => {
        if (!isPointerDown || selectedTool !== 'checkup') {
          stopCheckupTimer();
          return;
        }
        applyToolWork('checkup', 0.14, lastPointerPos.x, lastPointerPos.y);
      }, 210);
    } else if (selectedTool === 'potion') {
      applyToolWork('potion', 0.36, e.clientX, e.clientY);
    } else {
      applyToolWork(selectedTool, 0.22, e.clientX, e.clientY);
    }
  }

  function handlePointerMove(e) {
    if (!isPointerDown || isCelebrating || !selectedTool) return;
    const isTouch = e.pointerType === 'touch';
    positionToolCursor(e.clientX, e.clientY, isTouch);

    const dist = lastPointerPos
      ? Math.hypot(e.clientX - lastPointerPos.x, e.clientY - lastPointerPos.y)
      : 0;
    lastPointerPos = { x: e.clientX, y: e.clientY };

    if (dist < 4) return;

    const svgPt = pointerToSvgCoords(e.clientX, e.clientY);
    if (!isInsideZone(svgPt, selectedTool)) {
      unicornWrapper.classList.remove('rub-wiggle');
      return;
    }

    if (selectedTool === 'wash' || selectedTool === 'brush' || selectedTool === 'polish') {
      const rubAmount = Math.min(0.11, dist / 240);
      applyToolWork(selectedTool, rubAmount, e.clientX, e.clientY);
    } else if (selectedTool === 'potion') {
      applyToolWork('potion', Math.min(0.08, dist / 300), e.clientX, e.clientY);
    }
  }

  function handlePointerUp() {
    isPointerDown = false;
    lastPointerPos = null;
    stopCheckupTimer();
    toolCursor.classList.remove('rubbing');
    toolCursor.classList.add('hidden');
    unicornWrapper.classList.remove('rub-wiggle');
  }

  function renderStickerBook() {
    stickerGrid.innerHTML = '';
    STICKERS.forEach((st) => {
      const unlocked = save.stickers.includes(st.id);
      const tile = document.createElement('div');
      tile.className = `sticker-tile ${unlocked ? '' : 'locked'}`;
      tile.innerHTML = `
        <div class="sticker-tile-emoji">${st.emoji}</div>
        <div class="sticker-tile-name">${unlocked ? st.name : 'Locked'}</div>
      `;
      stickerGrid.appendChild(tile);
    });
  }

  // Event Listeners
  playBtn.addEventListener('click', () => {
    SoundFX.unlock();
    SoundFX.click();
    titleScreen.classList.remove('active');
    gameScreen.classList.add('active');
    startNewPatient();
  });

  homeBtn.addEventListener('click', () => {
    SoundFX.unlock();
    SoundFX.click();
    stopCheckupTimer();
    gameScreen.classList.remove('active');
    titleScreen.classList.add('active');
    updateStatsUI();
  });

  soundBtn.addEventListener('click', () => {
    SoundFX.toggleMute();
    updateSoundIcon();
  });

  stickersBtn.addEventListener('click', () => {
    SoundFX.unlock();
    SoundFX.click();
    renderStickerBook();
    updateStatsUI();
    stickerModal.classList.remove('hidden');
  });

  closeStickersBtn.addEventListener('click', () => {
    SoundFX.click();
    stickerModal.classList.add('hidden');
  });

  stickerModal.addEventListener('click', (e) => {
    if (e.target === stickerModal) stickerModal.classList.add('hidden');
  });

  nextUnicornBtn.addEventListener('click', () => {
    SoundFX.unlock();
    SoundFX.click();
    startNewPatient();
  });

  installHintBtn.addEventListener('click', () => {
    sessionStorage.setItem('hide_install_hint', '1');
    installHintBtn.classList.add('hidden');
  });

  toolButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      SoundFX.unlock();
      const toolId = btn.dataset.tool;
      selectTool(toolId, true);
    });
  });

  unicornArena.addEventListener('pointerdown', handlePointerDown);
  unicornArena.addEventListener('pointermove', handlePointerMove);
  unicornArena.addEventListener('pointerup', handlePointerUp);
  unicornArena.addEventListener('pointercancel', handlePointerUp);
  window.addEventListener('pointerup', handlePointerUp);

  // Prevent iOS Safari double-tap zoom & context menu on playfield
  unicornArena.addEventListener('contextmenu', (e) => e.preventDefault());

  // Initialize
  function init() {
    titlePreview.innerHTML = buildUnicornSVG(UNICORN_ROSTER[0], {
      mood: 'happy',
      hornShine: 1,
      allBetter: false
    });
    updateSoundIcon();
    updateStatsUI();
    showTitleHintIfSafari();

    // Register Service Worker for offline play & Home Screen install
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }
  }

  init();
})();

/**
 * SINTETIZADOR RETRO WEB AUDIO API (SIN ARCHIVOS EXTERNOS)
 */
const SoundFX = (() => {
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        ctx = new AudioCtx();
      }
    }
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, durationSec, type = 'sine', volume = 0.08, endFreq = null, delaySec = 0) {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime + delaySec;
    const osc = audio.createOscillator();
    const gain = audio.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + durationSec);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  return {
    isEnabled() {
      return enabled;
    },
    toggle() {
      enabled = !enabled;
      if (enabled) {
        playTone(520, 0.09, 'triangle', 0.07, 780);
      }
      return enabled;
    },
    startRound() {
      playTone(330, 0.08, 'triangle', 0.07, 440, 0);
      playTone(440, 0.11, 'triangle', 0.07, 660, 0.07);
    },
    swap() {
      playTone(175, 0.09, 'sine', 0.05, 250, 0);
    },
    win() {
      playTone(523.25, 0.1, 'triangle', 0.08, null, 0);
      playTone(659.25, 0.1, 'triangle', 0.08, null, 0.08);
      playTone(783.99, 0.18, 'triangle', 0.09, null, 0.16);
    },
    comboBonus() {
      playTone(587.33, 0.09, 'square', 0.05, null, 0.24);
      playTone(880, 0.14, 'square', 0.06, null, 0.32);
      playTone(1174.66, 0.22, 'triangle', 0.08, null, 0.41);
    },
    miss() {
      playTone(230, 0.16, 'sawtooth', 0.06, 130, 0);
    },
    trapRed() {
      playTone(190, 0.14, 'sawtooth', 0.08, 110, 0);
      playTone(150, 0.22, 'square', 0.07, 80, 0.11);
    },
    gameOver() {
      playTone(300, 0.16, 'sawtooth', 0.07, 240, 0);
      playTone(240, 0.18, 'sawtooth', 0.07, 180, 0.15);
      playTone(170, 0.32, 'sawtooth', 0.07, 95, 0.31);
    },
    itemUse() {
      playTone(480, 0.08, 'sine', 0.07, 740, 0);
      playTone(740, 0.12, 'sine', 0.07, 920, 0.06);
    },
    buy() {
      playTone(620, 0.07, 'triangle', 0.07, null, 0);
      playTone(930, 0.14, 'triangle', 0.08, null, 0.06);
    },
    upgrade() {
      playTone(440, 0.08, 'triangle', 0.08, null, 0);
      playTone(659.25, 0.09, 'triangle', 0.08, null, 0.07);
      playTone(880, 0.11, 'triangle', 0.09, null, 0.14);
      playTone(1318.5, 0.22, 'triangle', 0.09, null, 0.22);
    },
    tickUrgent() {
      playTone(880, 0.06, 'square', 0.045, 820, 0);
    }
  };
})();

/**
 * SISTEMA DE NOTIFICACIONES TOAST AUTO-DESCARTABLES (SIN BOTÓN CERRAR)
 */
function showToast({ type = 'reward', title = '', message = '', iconHtml = '', durationMs = 3600 }) {
  const container = document.getElementById('toast-container');
  if (!container) return;

  // Limitar máximo 3 toasts simultáneos para no saturar pantalla
  while (container.children.length >= 3) {
    container.removeChild(container.firstChild);
  }

  const toast = document.createElement('div');
  const variantClass =
    type === 'upgrade'
      ? 'toast-upgrade'
      : type === 'warning'
      ? 'toast-warning'
      : 'toast-reward';

  const progressColor =
    type === 'upgrade'
      ? '#c084fc'
      : type === 'warning'
      ? '#f87171'
      : '#34d399';

  toast.className = `arcade-toast ${variantClass}`;
  toast.title = 'Toca para descartar antes';

  toast.innerHTML = `
    ${iconHtml ? `<div style="display:flex;align-items:center;justify-content:center;padding:0.4rem;border-radius:0.5rem;background:rgba(2,6,23,0.75);border:1px solid rgba(255,255,255,0.14);flex-shrink:0;">${iconHtml}</div>` : ''}
    <div style="flex:1;min-width:0;line-height:1.35;">
      ${title ? `<div class="font-arcade" style="font-size:0.75rem;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:0.15rem;">${title}</div>` : ''}
      <div style="font-size:0.8125rem;font-weight:600;opacity:0.95;">${message}</div>
    </div>
    <div class="toast-progress-bar" style="background:${progressColor};animation-duration:${durationMs}ms;"></div>
  `;

  let dismissed = false;
  const dismiss = () => {
    if (dismissed) return;
    dismissed = true;
    toast.classList.add('toast-exit');
    setTimeout(() => {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 230);
  };

  toast.addEventListener('click', dismiss);
  container.appendChild(toast);
  setTimeout(dismiss, durationMs);
}

function clearAllToasts() {
  const container = document.getElementById('toast-container');
  if (container) container.innerHTML = '';
}

/**
 * PERSISTENCIA LIGERA DE RÉCORDS PERSONALES
 */
const RECORDS_STORAGE_KEY = 'busca_la_pelota_arcade_records_v2';

function loadRecords() {
  try {
    const raw = localStorage.getItem(RECORDS_STORAGE_KEY);
    if (!raw) {
      return {
        classic: { maxLevel: 1, maxCombo: 0 },
        timed: { maxLevel: 1, maxCombo: 0 }
      };
    }
    const parsed = JSON.parse(raw);
    return {
      classic: {
        maxLevel: Number(parsed?.classic?.maxLevel) || 1,
        maxCombo: Number(parsed?.classic?.maxCombo) || 0
      },
      timed: {
        maxLevel: Number(parsed?.timed?.maxLevel) || 1,
        maxCombo: Number(parsed?.timed?.maxCombo) || 0
      }
    };
  } catch (e) {
    return {
      classic: { maxLevel: 1, maxCombo: 0 },
      timed: { maxLevel: 1, maxCombo: 0 }
    };
  }
}

function saveRecordIfBetter(mode, levelReached, maxComboReached) {
  const records = loadRecords();
  const current = records[mode] || { maxLevel: 1, maxCombo: 0 };
  let isNewRecord = false;

  if (levelReached > current.maxLevel) {
    current.maxLevel = levelReached;
    isNewRecord = true;
  }
  if (maxComboReached > current.maxCombo) {
    current.maxCombo = maxComboReached;
    isNewRecord = true;
  }

  records[mode] = current;
  try {
    localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(records));
  } catch (e) {
    // Ignorar si el almacenamiento está restringido
  }
  renderRecordsMenu();
  return isNewRecord;
}

function renderRecordsMenu() {
  const records = loadRecords();
  const elClassicLvl = document.getElementById('rec-classic-level');
  const elClassicCombo = document.getElementById('rec-classic-combo');
  const elTimedLvl = document.getElementById('rec-timed-level');
  const elTimedCombo = document.getElementById('rec-timed-combo');

  if (elClassicLvl) elClassicLvl.textContent = records.classic.maxLevel;
  if (elClassicCombo) elClassicCombo.textContent = `x${records.classic.maxCombo}`;
  if (elTimedLvl) elTimedLvl.textContent = records.timed.maxLevel;
  if (elTimedCombo) elTimedCombo.textContent = `x${records.timed.maxCombo}`;
}

function updateSoundButtonsUI() {
  const enabled = SoundFX.isEnabled();
  const iconSvg = enabled
    ? `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#34d399" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path></svg>`
    : `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"></polygon><line x1="23" y1="9" x2="17" y2="15"></line><line x1="17" y1="9" x2="23" y2="15"></line></svg>`;

  document.querySelectorAll('.sound-icon').forEach((el) => {
    el.innerHTML = iconSvg;
  });
  document.querySelectorAll('.sound-label').forEach((el) => {
    el.textContent = enabled ? 'SFX ON' : 'SFX OFF';
  });
}

/**
 * CATÁLOGO DE ÍTEMS CONSUMIBLES (CON COLORES DEFINIDOS Y PRECIOS REAJUSTADOS)
 */
const ITEMS_CATALOG = {
  snowflake: {
    id: 'snowflake',
    name: 'Ralentizador',
    upgradedName: 'Ralentizador Mk.II',
    unlockLevel: 2,
    cost: 2,
    droppable: true,
    shopOnly: false,
    timedOnly: false,
    color: '#38bdf8',
    bgActive: '#071c2b',
    desc: 'Solo antes de empezar la ronda. Ralentiza la velocidad de mezcla de los vasos.',
    upgradedDesc: 'Solo antes de empezar la ronda. Muestra la velocidad actual y se acumula hasta 3 veces por ronda.'
  },
  magnifier: {
    id: 'magnifier',
    name: 'Rastreador',
    upgradedName: 'Rastreador',
    unlockLevel: 3,
    cost: 3,
    droppable: true,
    shopOnly: false,
    timedOnly: false,
    color: '#34d399',
    bgActive: '#062119',
    desc: 'En elección: elige manualmente 1 vaso para volverlo translúcido (rayos X) y ver su interior sin gastar vidas.',
    upgradedDesc: 'En elección: elige manualmente 1 vaso para volverlo translúcido (rayos X) y ver su interior sin gastar vidas.'
  },
  question: {
    id: 'question',
    name: 'Descarte',
    upgradedName: '50/50',
    unlockLevel: 4,
    cost: 2,
    droppable: true,
    shopOnly: false,
    timedOnly: false,
    color: '#94a3b8',
    bgActive: '#131b29',
    desc: 'En elección: elimina 1 vaso falso (vacío o con pelota roja trampa).',
    upgradedDesc: 'En elección: en rondas pares deja solo 2 vasos en juego (50/50). En rondas impares elimina 1 vaso falso.'
  },
  hourglassPause: {
    id: 'hourglassPause',
    name: 'Congelar Tiempo',
    upgradedName: 'Congelar Tiempo',
    unlockLevel: 3,
    cost: 4,
    droppable: false,
    shopOnly: true,
    timedOnly: true,
    color: '#f59e0b',
    bgActive: '#261705',
    desc: 'Solo tienda (Contra Reloj). Activable antes de iniciar la ronda: congela el reloj durante toda esa ronda.',
    upgradedDesc: 'Solo tienda (Contra Reloj). Activable antes de iniciar la ronda: congela el reloj durante toda esa ronda.'
  },
  clockPlus: {
    id: 'clockPlus',
    name: 'Tiempo Extra',
    upgradedName: 'Tiempo Extra +',
    unlockLevel: 5,
    cost: 3,
    droppable: false,
    shopOnly: true,
    timedOnly: true,
    color: '#22d3ee',
    bgActive: '#062026',
    desc: 'Solo tienda (Contra Reloj). En elección añade +6 segundos al temporizador activo.',
    upgradedDesc: 'Solo tienda (Contra Reloj). En elección añade +10 segundos y congela el reloj 2 segundos al activarlo.'
  }
};

/**
 * CATÁLOGO DE MEJORAS PERMANENTES DE PARTIDA (PESTAÑA MEJORAS EN TIENDA)
 */
const UPGRADES_CATALOG = {
  slowStack: {
    id: 'slowStack',
    targetItemId: 'snowflake',
    name: 'Freno Acumulable',
    targetLabel: 'Mejora de Ralentizador',
    unlockLevel: 3,
    cost: 4,
    timedOnly: false,
    desc: 'Evoluciona Ralentizador a Morado: muestra en pantalla la velocidad actual de mezcla (% y ms) y permite activarlo hasta 3 veces antes de iniciar una ronda.'
  },
  fiftyFifty: {
    id: 'fiftyFifty',
    targetItemId: 'question',
    name: 'Protocolo 50/50',
    targetLabel: 'Mejora de Descarte',
    unlockLevel: 4,
    cost: 5,
    timedOnly: false,
    desc: 'Evoluciona Descarte de gris a Morado: en rondas con vasos pares (4 o 6) el botón cambia a 50/50 y deja solo 2 vasos en juego. En rondas impares conserva Descarte normal.'
  },
  timeDilation: {
    id: 'timeDilation',
    targetItemId: 'clockPlus',
    name: 'Dilatación Temporal',
    targetLabel: 'Mejora de Tiempo Extra',
    unlockLevel: 5,
    cost: 5,
    timedOnly: true,
    desc: 'Evoluciona Tiempo Extra a Morado: aumenta la bonificación de +6s a +10s por uso y detiene el reloj durante 2 segundos al activarlo.'
  }
};

/**
 * CONFIGURACIÓN DE DIFICULTADES Y COLORES PLANOS OSCUROS
 */
const DIFFICULTIES = {
  green: {
    key: 'green',
    label: 'Verde · Baja',
    themeClass: 'theme-green',
    swapsBase: 4,
    swapDurationMs: 470,
    timeLimit: 18,
    hasDecoyRed: false
  },
  yellow: {
    key: 'yellow',
    label: 'Amarillo · Media',
    themeClass: 'theme-yellow',
    swapsBase: 6,
    swapDurationMs: 365,
    timeLimit: 15,
    hasDecoyRed: false
  },
  orange: {
    key: 'orange',
    label: 'Naranja · Alta',
    themeClass: 'theme-orange',
    swapsBase: 8,
    swapDurationMs: 280,
    timeLimit: 13,
    hasDecoyRed: true
  },
  red: {
    key: 'red',
    label: 'Rojo · Extrema',
    themeClass: 'theme-red',
    swapsBase: 11,
    swapDurationMs: 215,
    timeLimit: 11,
    hasDecoyRed: true
  }
};

/**
 * ESTADO GLOBAL DE LA PARTIDA ACTIVA
 */
const state = {
  mode: 'classic', // 'classic' | 'timed'
  level: 1,
  attempts: 3,
  combo: 0,
  maxCombo: 0,
  roundsCleared: 0,
  itemsUsedCount: 0,
  phase: 'idle', // 'idle' | 'prep' | 'shuffling' | 'guess' | 'resolving' | 'gameover'
  roundToken: 0,
  isAnimatingCup: false,
  failedInCurrentLevel: false,
  difficulty: DIFFICULTIES.green,
  cupCount: 3,
  cups: [],
  slowStacks: 0, // 0..3 cargas de Ralentizador activadas en la ronda actual
  trackerTargeting: false,
  questionUsedThisRound: false,
  roundTimerFrozen: false,
  tempPauseSeconds: 0, // Pausa breve de 2s de Dilatación Temporal
  shopTab: 'items', // 'items' | 'upgrades'
  inventory: {
    snowflake: 0,
    magnifier: 0,
    question: 0,
    hourglassPause: 0,
    clockPlus: 0
  },
  upgrades: {
    slowStack: false,
    fiftyFifty: false,
    timeDilation: false
  },
  timeLeft: 0,
  timerInterval: null,
  pendingLethalPurchase: null // { kind: 'item' | 'upgrade', id: string }
};

/**
 * UTILIDADES DE VISIBILIDAD INDEPENDIENTES DE CDN
 */
function hideEl(el) {
  if (el) {
    el.classList.add('is-hidden');
    el.classList.remove('screen-flex', 'screen-block');
  }
}

function showEl(el, displayClass = 'screen-block') {
  if (el) {
    el.classList.remove('is-hidden');
    if (displayClass) {
      el.classList.add(displayClass);
    }
  }
}

function getVisibleCatalogItems() {
  return Object.values(ITEMS_CATALOG).filter(
    (item) => !(item.timedOnly && state.mode === 'classic')
  );
}

function getVisibleUpgrades() {
  return Object.values(UPGRADES_CATALOG).filter(
    (upg) => !(upg.timedOnly && state.mode === 'classic')
  );
}

function isItemUpgraded(itemId) {
  if (itemId === 'snowflake') return state.upgrades.slowStack;
  if (itemId === 'question') return state.upgrades.fiftyFifty;
  if (itemId === 'clockPlus') return state.upgrades.timeDilation;
  return false;
}

function getCurrentMixMetrics() {
  const baseMs = state.difficulty.swapDurationMs;
  // Cada carga de Ralentizador reduce la velocidad multiplicando la duración por 1.55x
  const factor = state.slowStacks > 0 ? Math.pow(1.55, state.slowStacks) : 1;
  const effectiveMs = Math.round(baseMs * factor);
  const speedPercent = Math.round((baseMs / effectiveMs) * 100);
  return {
    baseMs,
    effectiveMs,
    speedPercent
  };
}

function getItemSvg(id, isPurple = false) {
  const strokeColor = isPurple ? '#c084fc' : null;
  switch (id) {
    case 'snowflake': {
      const c = strokeColor || '#38bdf8';
      return `<svg width="20" height="20" style="color:${c};flex-shrink:0;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><line x1="12" y1="2" x2="12" y2="22"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/><line x1="19.07" y1="4.93" x2="4.93" y2="19.07"/></svg>`;
    }
    case 'magnifier': {
      const c = strokeColor || '#34d399';
      return `<svg width="20" height="20" style="color:${c};flex-shrink:0;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><line x1="20" y1="20" x2="16.2" y2="16.2"/></svg>`;
    }
    case 'question': {
      const c = strokeColor || '#94a3b8';
      return `<svg width="20" height="20" style="color:${c};flex-shrink:0;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
    }
    case 'hourglassPause': {
      const c = strokeColor || '#fbbf24';
      return `
        <svg width="28" height="20" style="color:${c};flex-shrink:0;" viewBox="0 0 32 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
          <path d="M3 3h12"/>
          <path d="M3 21h12"/>
          <path d="M4.5 3v4.5L9 12l-4.5 4.5V21"/>
          <path d="M13.5 3v4.5L9 12l4.5 4.5V21"/>
          <line x1="22" y1="5" x2="22" y2="19" stroke-width="2.6"/>
          <line x1="28" y1="5" x2="28" y2="19" stroke-width="2.6"/>
        </svg>
      `;
    }
    case 'clockPlus': {
      const c = strokeColor || '#22d3ee';
      return `
        <svg width="28" height="20" style="color:${c};flex-shrink:0;" viewBox="0 0 32 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="10" cy="12" r="8"/>
          <polyline points="10 7.5 10 12 13 13.5"/>
          <line x1="25" y1="7" x2="25" y2="17" stroke-width="2.4"/>
          <line x1="20" y1="12" x2="30" y2="12" stroke-width="2.4"/>
        </svg>
      `;
    }
    default:
      return '';
  }
}

function getCupSvg(cupCount) {
  const width = cupCount >= 6 ? 60 : cupCount === 5 ? 68 : 78;
  const height = Math.round(width * 1.18);
  return `
    <svg width="${width}" height="${height}" viewBox="0 0 88 104" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="20" y="8" width="48" height="7" rx="3.5" fill="var(--cup-rim)" />
      <path d="M22 15 L66 15 L77 91 L11 91 Z" fill="var(--cup-primary)" />
      <path d="M18.5 38 L69.5 38 L71.5 51 L16.5 51 Z" fill="var(--cup-band)" />
      <path d="M15.5 58 L72.5 58 L73.5 64 L14.5 64 Z" fill="var(--cup-secondary)" />
      <path d="M22 15 L66 15 L77 91 L11 91 Z" stroke="var(--cup-rim)" stroke-width="2.5" stroke-linejoin="round" />
      <rect x="7" y="89" width="74" height="10" rx="5" fill="var(--cup-rim)" />
    </svg>
  `;
}

function invalidateActiveOperations() {
  state.roundToken += 1;
  state.isAnimatingCup = false;
  state.pendingLethalPurchase = null;
  stopTimer();
  closeShop();
  hideEl(document.getElementById('modal-lethal-warning'));
}

function startNewGame(selectedMode) {
  invalidateActiveOperations();
  clearAllToasts();
  state.mode = selectedMode === 'timed' ? 'timed' : 'classic';
  state.level = 1;
  state.attempts = 3;
  state.combo = 0;
  state.maxCombo = 0;
  state.roundsCleared = 0;
  state.itemsUsedCount = 0;
  state.shopTab = 'items';
  state.inventory = {
    snowflake: 0,
    magnifier: 0,
    question: 0,
    hourglassPause: 0,
    clockPlus: 0
  };
  state.upgrades = {
    slowStack: false,
    fiftyFifty: false,
    timeDilation: false
  };

  hideEl(document.getElementById('gameover-new-record-badge'));
  showScreen('game');
  setupRound(false);
}

function showScreen(screenName) {
  const elScreenMenu = document.getElementById('screen-menu');
  const elScreenGame = document.getElementById('screen-game');
  const elScreenGameOver = document.getElementById('screen-gameover');

  hideEl(elScreenMenu);
  hideEl(elScreenGame);
  hideEl(elScreenGameOver);

  if (screenName === 'menu') {
    renderRecordsMenu();
    showEl(elScreenMenu, 'screen-block');
  } else if (screenName === 'game') {
    showEl(elScreenGame, 'screen-flex');
  } else if (screenName === 'gameover') {
    showEl(elScreenGameOver, 'screen-flex');
  }
}

function rollRoundParameters(level) {
  let allowedDifficulties = ['green'];
  let minCups = 3;
  let maxCups = 3;

  if (state.mode === 'classic') {
    if (level <= 2) {
      allowedDifficulties = ['green'];
      minCups = 3;
      maxCups = 3;
    } else if (level <= 4) {
      allowedDifficulties = ['green', 'yellow'];
      minCups = 3;
      maxCups = 4;
    } else if (level <= 7) {
      allowedDifficulties = ['yellow', 'orange'];
      minCups = 4;
      maxCups = 4;
    } else {
      allowedDifficulties = ['orange', 'red'];
      minCups = 4;
      maxCups = 5;
    }
  } else {
    if (level <= 2) {
      allowedDifficulties = ['green', 'yellow'];
      minCups = 3;
      maxCups = 4;
    } else if (level <= 4) {
      allowedDifficulties = ['yellow', 'orange'];
      minCups = 3;
      maxCups = 4;
    } else if (level <= 6) {
      allowedDifficulties = ['yellow', 'orange', 'red'];
      minCups = 4;
      maxCups = 5;
    } else {
      allowedDifficulties = ['orange', 'red'];
      minCups = 4;
      maxCups = 6;
    }
  }

  const randomDiffKey = allowedDifficulties[Math.floor(Math.random() * allowedDifficulties.length)];
  const cupCount = Math.floor(Math.random() * (maxCups - minCups + 1)) + minCups;

  return {
    difficulty: DIFFICULTIES[randomDiffKey],
    cupCount
  };
}

function setupRound(keepFailureFlag = false) {
  state.roundToken += 1;
  state.isAnimatingCup = false;
  stopTimer();

  if (!keepFailureFlag) {
    const params = rollRoundParameters(state.level);
    state.difficulty = params.difficulty;
    state.cupCount = params.cupCount;
    state.failedInCurrentLevel = false;
  }

  state.phase = 'prep';
  state.slowStacks = 0;
  state.trackerTargeting = false;
  state.questionUsedThisRound = false;
  state.roundTimerFrozen = false;
  state.tempPauseSeconds = 0;

  if (state.mode === 'timed') {
    state.timeLeft = state.difficulty.timeLimit;
  }

  const ballIndex = Math.floor(Math.random() * state.cupCount);
  let decoyRedIndex = -1;
  if (state.difficulty.hasDecoyRed && state.cupCount >= 3) {
    let candidate = Math.floor(Math.random() * (state.cupCount - 1));
    if (candidate >= ballIndex) candidate += 1;
    decoyRedIndex = candidate;
  }

  state.cups = Array.from({ length: state.cupCount }, (_, idx) => ({
    id: idx,
    slotIndex: idx,
    hasBall: idx === ballIndex,
    hasDecoyRed: idx === decoyRedIndex,
    discarded: false,
    inspected: false,
    hintLabel: ''
  }));

  applyDifficultyTheme();
  renderCups(true);
  updateHUD();
  updateStageBadges();
  renderInventoryBar();

  const elBtnStartRound = document.getElementById('btn-start-round');
  const elBtnCancelTracker = document.getElementById('btn-cancel-tracker');
  const elBtnOpenShop = document.getElementById('btn-open-shop');

  document.getElementById('phase-pill').textContent = 'Preparación';
  document.getElementById('status-message').textContent = decoyRedIndex !== -1
    ? '¡Sigue la pelota DORADA! Evita la pelota ROJA trampa. Activa ítems pre-ronda o Tienda antes de iniciar.'
    : 'Observa la pelota dorada. Activa ítems pre-ronda (Ralentizador / Congelar) o Tienda antes de iniciar.';

  hideEl(elBtnCancelTracker);
  showEl(elBtnStartRound, '');
  elBtnStartRound.disabled = false;
  elBtnOpenShop.disabled = false;
}

function applyDifficultyTheme() {
  const container = document.getElementById('screen-game');
  container.classList.remove('theme-green', 'theme-yellow', 'theme-orange', 'theme-red');
  container.classList.add(state.difficulty.themeClass);
}

function updateStageBadges() {
  document.getElementById('badge-cups-info').textContent = `${state.cupCount} vasos · ${state.difficulty.label}`;

  const badgeDecoy = document.getElementById('badge-decoy-warning');
  if (state.difficulty.hasDecoyRed) {
    showEl(badgeDecoy, '');
  } else {
    hideEl(badgeDecoy);
  }

  const badgeSpeed = document.getElementById('badge-speed-info');
  if (state.upgrades.slowStack) {
    const metrics = getCurrentMixMetrics();
    badgeSpeed.textContent = `Vel: ${metrics.speedPercent}% (${metrics.effectiveMs}ms)`;
    showEl(badgeSpeed, '');
  } else {
    hideEl(badgeSpeed);
  }

  const badgeSnow = document.getElementById('badge-snow-active');
  if (state.slowStacks > 0) {
    badgeSnow.textContent = state.upgrades.slowStack
      ? `Ralentizador x${state.slowStacks}/3 activo`
      : 'Ralentizador activo';
    showEl(badgeSnow, '');
  } else {
    hideEl(badgeSnow);
  }

  const badgePause = document.getElementById('badge-pause-active');
  if (state.roundTimerFrozen) {
    showEl(badgePause, '');
  } else {
    hideEl(badgePause);
  }
}

function getSlotLeftPercent(slotIndex, totalCups) {
  const margin = totalCups >= 6 ? 11 : totalCups === 5 ? 13 : 17;
  const usableSpan = 100 - margin * 2;
  if (totalCups === 1) return 50;
  return margin + (usableSpan / (totalCups - 1)) * slotIndex;
}

function renderCups(liftBallsInitially = false) {
  const elCupsLayer = document.getElementById('cups-layer');
  elCupsLayer.innerHTML = '';

  state.cups.forEach((cup) => {
    const slotEl = document.createElement('div');
    slotEl.className = 'cup-slot';
    slotEl.dataset.cupId = cup.id;
    slotEl.style.left = `${getSlotLeftPercent(cup.slotIndex, state.cupCount)}%`;

    const hasAnyBall = cup.hasBall || cup.hasDecoyRed;

    if (state.phase !== 'guess' || state.isAnimatingCup) {
      slotEl.classList.add('disabled');
    }
    if (cup.discarded) {
      slotEl.classList.add('discarded');
    }
    if (liftBallsInitially && hasAnyBall) {
      slotEl.classList.add('lifted');
    }
    if (cup.inspected && state.phase === 'guess') {
      slotEl.classList.add('xray');
    }
    if (state.trackerTargeting && state.phase === 'guess' && !cup.discarded && !cup.inspected) {
      slotEl.classList.add('targeting');
    }

    if (cup.hintLabel) {
      const hintEl = document.createElement('div');
      const isTrapTag = cup.hintLabel === 'Pelota Roja';
      const isNeutralTag =
        cup.hintLabel === 'Descartado' ||
        cup.hintLabel === 'Vacío' ||
        cup.hintLabel === 'Inspeccionado';

      if (isTrapTag) {
        hintEl.className = 'cup-hint-tag bg-red-600 text-slate-100 border border-red-400';
        hintEl.style.backgroundColor = '#dc2626';
        hintEl.style.color = '#f8fafc';
        hintEl.style.border = '1px solid #f87171';
      } else if (isNeutralTag) {
        hintEl.className = 'cup-hint-tag bg-slate-800 text-slate-300 border border-slate-600';
        hintEl.style.backgroundColor = '#1e293b';
        hintEl.style.color = '#cbd5e1';
        hintEl.style.border = '1px solid #475569';
      } else {
        hintEl.className = 'cup-hint-tag bg-emerald-600 text-slate-950 border border-emerald-400';
        hintEl.style.backgroundColor = '#059669';
        hintEl.style.color = '#020617';
        hintEl.style.border = '1px solid #34d399';
      }
      hintEl.textContent = cup.hintLabel;
      slotEl.appendChild(hintEl);
    }

    const ballEl = document.createElement('div');
    ballEl.className = cup.hasDecoyRed ? 'ball-token decoy-red' : 'ball-token';
    if (hasAnyBall && (liftBallsInitially || (cup.inspected && state.phase === 'guess'))) {
      ballEl.classList.add('visible');
    }

    const bodyEl = document.createElement('div');
    bodyEl.className = 'cup-body';
    bodyEl.innerHTML = getCupSvg(state.cupCount);

    const keyBadgeEl = document.createElement('div');
    keyBadgeEl.className = 'cup-key-badge';
    keyBadgeEl.textContent = `${cup.slotIndex + 1}`;

    slotEl.appendChild(ballEl);
    slotEl.appendChild(bodyEl);
    slotEl.appendChild(keyBadgeEl);

    slotEl.addEventListener('click', () => handleCupClick(cup.id));
    elCupsLayer.appendChild(slotEl);
  });
}

async function startShufflePhase() {
  if (state.phase !== 'prep') return;

  const token = ++state.roundToken;
  state.phase = 'shuffling';
  SoundFX.startRound();

  const elBtnStartRound = document.getElementById('btn-start-round');
  const elBtnOpenShop = document.getElementById('btn-open-shop');
  const elCupsLayer = document.getElementById('cups-layer');

  hideEl(elBtnStartRound);
  elBtnStartRound.disabled = true;
  elBtnOpenShop.disabled = true;
  document.getElementById('phase-pill').textContent = 'Mezclando';

  const metrics = getCurrentMixMetrics();
  document.getElementById('status-message').textContent = state.slowStacks > 0
    ? `Mezcla ralentizada (${metrics.speedPercent}% velocidad). Sigue la pelota dorada.`
    : state.difficulty.hasDecoyRed
    ? 'Mezclando... ¡No pierdas de vista la pelota DORADA!'
    : 'Sigue el movimiento de los vasos...';

  renderInventoryBar();

  const slotEls = elCupsLayer.querySelectorAll('.cup-slot');
  slotEls.forEach((el) => {
    el.classList.remove('lifted', 'peek');
    el.classList.add('disabled');
    const ball = el.querySelector('.ball-token');
    if (ball) ball.classList.remove('visible');
  });

  await sleep(360);
  if (token !== state.roundToken || state.phase !== 'shuffling') return;

  const swapDuration = metrics.effectiveMs;
  const totalSwaps = state.difficulty.swapsBase + Math.floor(state.level / 2);

  for (let i = 0; i < totalSwaps; i++) {
    if (token !== state.roundToken || state.phase !== 'shuffling') return;
    await performSingleSwapWithArc(swapDuration, token);
    await sleep(40);
  }

  if (token !== state.roundToken || state.phase !== 'shuffling') return;
  enterGuessPhase();
}

/**
 * INTERCAMBIO CON TRAYECTORIA VISUAL EN ARCO (SUPERIOR E INFERIOR)
 */
async function performSingleSwapWithArc(durationMs, token) {
  const idxA = Math.floor(Math.random() * state.cupCount);
  let idxB = Math.floor(Math.random() * (state.cupCount - 1));
  if (idxB >= idxA) idxB += 1;

  const cupA = state.cups.find((c) => c.slotIndex === idxA);
  const cupB = state.cups.find((c) => c.slotIndex === idxB);
  if (!cupA || !cupB) return;

  const leftCup = idxA < idxB ? cupA : cupB;
  const rightCup = idxA < idxB ? cupB : cupA;

  cupA.slotIndex = idxB;
  cupB.slotIndex = idxA;

  const elCupsLayer = document.getElementById('cups-layer');
  const leftSlotEl = elCupsLayer.querySelector(`.cup-slot[data-cup-id="${leftCup.id}"]`);
  const rightSlotEl = elCupsLayer.querySelector(`.cup-slot[data-cup-id="${rightCup.id}"]`);

  SoundFX.swap();

  if (leftSlotEl) {
    leftSlotEl.style.zIndex = '22';
    leftSlotEl.style.transitionDuration = `${durationMs}ms`;
    leftSlotEl.style.left = `${getSlotLeftPercent(leftCup.slotIndex, state.cupCount)}%`;
    const body = leftSlotEl.querySelector('.cup-body');
    if (body) {
      body.style.transition = `transform ${Math.round(durationMs * 0.48)}ms ease-out`;
      body.style.transform = 'translateY(-24px)';
    }
  }

  if (rightSlotEl) {
    rightSlotEl.style.zIndex = '14';
    rightSlotEl.style.transitionDuration = `${durationMs}ms`;
    rightSlotEl.style.left = `${getSlotLeftPercent(rightCup.slotIndex, state.cupCount)}%`;
    const body = rightSlotEl.querySelector('.cup-body');
    if (body) {
      body.style.transition = `transform ${Math.round(durationMs * 0.48)}ms ease-out`;
      body.style.transform = 'translateY(14px)';
    }
  }

  await sleep(Math.round(durationMs * 0.52));
  if (token !== state.roundToken || state.phase !== 'shuffling') return;

  [leftSlotEl, rightSlotEl].forEach((slotEl) => {
    if (!slotEl) return;
    const body = slotEl.querySelector('.cup-body');
    if (body) {
      body.style.transition = `transform ${Math.round(durationMs * 0.48)}ms ease-in`;
      body.style.transform = 'translateY(0px)';
    }
  });

  await sleep(Math.round(durationMs * 0.48));
  if (token !== state.roundToken) return;

  [leftSlotEl, rightSlotEl].forEach((slotEl) => {
    if (!slotEl) return;
    slotEl.style.zIndex = '15';
    const body = slotEl.querySelector('.cup-body');
    if (body) {
      body.style.transition = '';
      body.style.transform = '';
    }
  });
}

function enterGuessPhase() {
  state.phase = 'guess';
  state.isAnimatingCup = false;
  document.getElementById('btn-open-shop').disabled = false;
  document.getElementById('phase-pill').textContent = 'Elige un vaso';
  document.getElementById('status-message').textContent = 'Toca el vaso (o pulsa 1-' + state.cupCount + ') donde quedó la pelota dorada.';

  renderCups(false);
  renderInventoryBar();

  if (state.mode === 'timed') {
    startTimer();
  }
}

function startTimer() {
  stopTimer();
  const token = state.roundToken;
  updateHUD();
  state.timerInterval = setInterval(() => {
    if (token !== state.roundToken || state.phase !== 'guess') {
      stopTimer();
      return;
    }
    if (state.roundTimerFrozen) return;

    if (state.tempPauseSeconds > 0) {
      state.tempPauseSeconds -= 1;
      updateHUD();
      return;
    }

    state.timeLeft -= 1;
    updateHUD();

    if (state.timeLeft > 0 && state.timeLeft <= 3) {
      SoundFX.tickUrgent();
    }

    if (state.timeLeft <= 0) {
      stopTimer();
      handleTimeExpired();
    }
  }, 1000);
}

function stopTimer() {
  if (state.timerInterval) {
    clearInterval(state.timerInterval);
    state.timerInterval = null;
  }
}

function handleTimeExpired() {
  if (state.phase !== 'guess') return;

  closeShop();
  state.pendingLethalPurchase = null;
  hideEl(document.getElementById('modal-lethal-warning'));

  state.attempts -= 1;
  state.combo = 0;
  state.failedInCurrentLevel = true;
  updateHUD();

  if (state.attempts <= 0) {
    triggerGameOver('Se agotó el tiempo y te quedaste sin intentos.');
    return;
  }

  SoundFX.miss();
  showToast({
    type: 'warning',
    title: '¡Tiempo Agotado!',
    message: 'Perdiste 1 intento y el combo volvió a x0. Repite la ronda.',
    durationMs: 3200
  });
  setupRound(true);
  document.getElementById('status-message').textContent = '¡Tiempo agotado! Pierdes 1 intento y tu combo volvió a x0. Repite la ronda.';
}

async function handleCupClick(cupId) {
  if (state.phase !== 'guess' || state.isAnimatingCup) return;

  const cup = state.cups.find((c) => c.id === cupId);
  if (!cup || cup.discarded) return;

  // MODO INSPECCIÓN MANUAL DEL RASTREADOR
  if (state.trackerTargeting) {
    if (cup.inspected) {
      document.getElementById('status-message').textContent = 'Ese vaso ya fue inspeccionado. Elige otro vaso o cancela la inspección.';
      return;
    }
    if (state.inventory.magnifier <= 0) {
      cancelTrackerTargeting();
      return;
    }

    SoundFX.itemUse();
    state.inventory.magnifier -= 1;
    state.itemsUsedCount += 1;
    state.trackerTargeting = false;
    cup.inspected = true;
    cup.hintLabel = cup.hasBall ? 'Pelota Dorada' : cup.hasDecoyRed ? 'Pelota Roja' : 'Inspeccionado';

    hideEl(document.getElementById('btn-cancel-tracker'));
    document.getElementById('phase-pill').textContent = 'Elige un vaso';
    document.getElementById('status-message').textContent = cup.hasBall
      ? 'Inspección completada: ¡localizaste la pelota dorada! Selecciónala para ganar.'
      : cup.hasDecoyRed
      ? '¡Cuidado! Este vaso contiene la pelota ROJA trampa. Elige otro vaso.'
      : 'Inspección completada: este vaso está vacío. Elige tu vaso definitivo.';

    renderCups(false);
    renderInventoryBar();
    return;
  }

  const elCupsLayer = document.getElementById('cups-layer');
  const slotEl = elCupsLayer.querySelector(`.cup-slot[data-cup-id="${cupId}"]`);
  if (!slotEl) return;

  const token = state.roundToken;

  if (cup.hasBall) {
    // ACIERTO: PELOTA DORADA
    state.phase = 'resolving';
    state.isAnimatingCup = true;
    state.trackerTargeting = false;
    hideEl(document.getElementById('btn-cancel-tracker'));
    document.getElementById('btn-open-shop').disabled = true;
    stopTimer();
    renderInventoryBar();

    slotEl.classList.add('lifted');
    const ballEl = slotEl.querySelector('.ball-token');
    if (ballEl) ballEl.classList.add('visible');

    let gainedAttempts = 1;
    if (state.mode === 'timed' && !state.failedInCurrentLevel) {
      gainedAttempts = 2;
    }

    state.roundsCleared += 1;
    let comboBonusGranted = false;

    if (!state.failedInCurrentLevel) {
      state.combo += 1;
      if (state.combo > state.maxCombo) {
        state.maxCombo = state.combo;
      }
      if (state.combo > 0 && state.combo % 5 === 0) {
        gainedAttempts += 1;
        comboBonusGranted = true;
      }
    }

    state.attempts += gainedAttempts;

    if (comboBonusGranted) {
      SoundFX.win();
      SoundFX.comboBonus();
    } else {
      SoundFX.win();
    }

    const currentLevelAtRoundEnd = state.level;
    const nextLevel = currentLevelAtRoundEnd + 1;
    const grantedItem = grantPostRoundItem(currentLevelAtRoundEnd);
    const newlyUnlockedItems = getVisibleCatalogItems().filter(
      (item) => item.unlockLevel === nextLevel
    );
    const newlyUnlockedUpgrades = getVisibleUpgrades().filter(
      (upg) => upg.unlockLevel === nextLevel
    );

    updateHUD();
    renderInventoryBar();

    document.getElementById('phase-pill').textContent = comboBonusGranted ? `¡Combo x${state.combo}!` : '¡Correcto!';
    document.getElementById('status-message').textContent = comboBonusGranted
      ? `¡Racha x${state.combo}! Ganaste +${gainedAttempts} intentos (incluye +1 bono de combo).`
      : `¡Encontraste la pelota dorada! Ganaste +${gainedAttempts} ${gainedAttempts === 1 ? 'intento' : 'intentos'}.`;

    // Notificaciones Toast Auto-descartables (sin botón cerrar)
    if (comboBonusGranted) {
      showToast({
        type: 'reward',
        title: `¡Bono de Racha x${state.combo}!`,
        message: 'Has recibido +1 intento extra por mantener tu racha sin fallos.',
        durationMs: 3600
      });
    }

    if (grantedItem) {
      const upgraded = isItemUpgraded(grantedItem.id);
      const itemDisplayName = upgraded ? grantedItem.upgradedName : grantedItem.name;
      showToast({
        type: upgraded ? 'upgrade' : 'reward',
        title: `Botín de Ronda (Nivel ${currentLevelAtRoundEnd})`,
        message: `Obtuviste +1 ${itemDisplayName} en tu inventario.`,
        iconHtml: getItemSvg(grantedItem.id, upgraded),
        durationMs: 3600
      });
    }

    if (newlyUnlockedItems.length > 0 || newlyUnlockedUpgrades.length > 0) {
      const names = [
        ...newlyUnlockedItems.map((i) => i.name),
        ...newlyUnlockedUpgrades.map((u) => `Mejora: ${u.name}`)
      ];
      showToast({
        type: 'reward',
        title: `Desbloqueado en Nivel ${nextLevel}`,
        message: names.join(' · '),
        durationMs: 3800
      });
    }

    await sleep(1350);
    if (token !== state.roundToken || state.phase !== 'resolving') return;

    state.level = nextLevel;
    setupRound(false);
  } else if (cup.hasDecoyRed) {
    // TRAMPA: PELOTA ROJA FALSA
    SoundFX.trapRed();
    state.isAnimatingCup = true;
    state.attempts -= 1;
    state.failedInCurrentLevel = true;
    state.combo = 0;
    cup.discarded = true;
    cup.hintLabel = 'Pelota Roja';

    updateHUD();
    renderInventoryBar();

    slotEl.classList.add('lifted');
    const ballEl = slotEl.querySelector('.ball-token');
    if (ballEl) ballEl.classList.add('visible');

    await sleep(540);
    if (token !== state.roundToken || state.phase !== 'guess') return;

    slotEl.classList.remove('lifted');
    if (ballEl) ballEl.classList.remove('visible');
    state.isAnimatingCup = false;
    renderCups(false);

    if (state.attempts <= 0) {
      stopTimer();
      await revealBallBriefly(850, token);
      if (token !== state.roundToken) return;
      triggerGameOver('Caíste en la pelota roja trampa y tus intentos llegaron a 0.');
      return;
    }

    showToast({
      type: 'warning',
      title: '¡Pelota Roja Trampa!',
      message: 'Esa pelota era falsa. Pierdes 1 intento y el combo vuelve a x0.',
      durationMs: 3000
    });
    document.getElementById('status-message').textContent = '¡Trampa! Esa era la pelota roja falsa. Pierdes 1 intento y tu combo vuelve a x0.';
  } else {
    // VASO VACÍO
    SoundFX.miss();
    state.isAnimatingCup = true;
    state.attempts -= 1;
    state.failedInCurrentLevel = true;
    state.combo = 0;
    cup.discarded = true;
    cup.hintLabel = 'Vacío';

    updateHUD();
    renderInventoryBar();

    slotEl.classList.add('lifted');
    await sleep(420);
    if (token !== state.roundToken || state.phase !== 'guess') return;

    slotEl.classList.remove('lifted');
    state.isAnimatingCup = false;
    renderCups(false);

    if (state.attempts <= 0) {
      stopTimer();
      await revealBallBriefly(850, token);
      if (token !== state.roundToken) return;
      triggerGameOver('Fallaste el vaso y tus intentos llegaron a 0.');
      return;
    }

    document.getElementById('status-message').textContent = 'Vaso vacío. Pierdes 1 intento y el combo vuelve a x0. Sigue buscando.';
  }
}

function grantPostRoundItem(levelAtRoundEnd) {
  const eligible = getVisibleCatalogItems().filter(
    (item) => item.droppable && levelAtRoundEnd >= item.unlockLevel
  );

  if (eligible.length === 0) return null;

  const chosen = eligible[Math.floor(Math.random() * eligible.length)];
  state.inventory[chosen.id] += 1;
  return chosen;
}

/**
 * USO DE ÍTEMS DESDE LA BARRA INFERIOR
 */
function useItem(itemId) {
  if (state.isAnimatingCup) return;
  const item = ITEMS_CATALOG[itemId];
  if (!item) return;
  if (item.timedOnly && state.mode === 'classic') return;
  if (state.level < item.unlockLevel) return;
  if (state.inventory[itemId] <= 0) return;

  // 1) RALENTIZADOR: SOLO ANTES DE EMPEZAR LA RONDA ('prep')
  // Con mejora Freno Acumulable: hasta 3 cargas por ronda
  if (itemId === 'snowflake') {
    const maxStacks = state.upgrades.slowStack ? 3 : 1;
    if (state.phase !== 'prep' || state.slowStacks >= maxStacks) return;

    SoundFX.itemUse();
    state.inventory.snowflake -= 1;
    state.slowStacks += 1;
    state.itemsUsedCount += 1;

    updateStageBadges();
    const metrics = getCurrentMixMetrics();
    document.getElementById('status-message').textContent = state.upgrades.slowStack
      ? `Ralentizador aplicado (${state.slowStacks}/3): velocidad de mezcla reducida al ${metrics.speedPercent}% (${metrics.effectiveMs}ms/paso).`
      : 'Ralentizador activado: esta ronda se mezclará más lento.';
    renderInventoryBar();
    return;
  }

  // 2) RASTREADOR: ACTIVA MODO INSPECCIÓN MANUAL EN ELECCIÓN ('guess')
  if (itemId === 'magnifier') {
    if (state.phase !== 'guess') return;
    const uninspectedCandidates = state.cups.filter((c) => !c.discarded && !c.inspected);
    if (uninspectedCandidates.length === 0) return;

    if (state.trackerTargeting) {
      cancelTrackerTargeting();
      return;
    }

    SoundFX.itemUse();
    state.trackerTargeting = true;
    document.getElementById('phase-pill').textContent = 'Modo Inspección';
    document.getElementById('status-message').textContent = 'Haz clic (o pulsa 1-' + state.cupCount + ') sobre el vaso que deseas inspeccionar con rayos X.';
    showEl(document.getElementById('btn-cancel-tracker'), '');
    renderCups(false);
    renderInventoryBar();
    return;
  }

  // 3) DESCARTE / 50-50: EN FASE DE ELECCIÓN ('guess')
  if (itemId === 'question') {
    if (state.phase !== 'guess' || state.questionUsedThisRound) return;

    const activeFalseCups = state.cups.filter((c) => !c.hasBall && !c.discarded);
    if (activeFalseCups.length === 0) return;

    if (state.trackerTargeting) {
      cancelTrackerTargeting();
    }

    const isEvenCups = state.cupCount % 2 === 0;
    const useFiftyFifty = state.upgrades.fiftyFifty && isEvenCups;

    SoundFX.itemUse();
    state.inventory.question -= 1;
    state.questionUsedThisRound = true;
    state.itemsUsedCount += 1;

    if (useFiftyFifty && activeFalseCups.length > 1) {
      // Dejar solo 2 vasos activos en total: el de la pelota dorada y 1 falso elegido al azar
      const survivorFalse = activeFalseCups[Math.floor(Math.random() * activeFalseCups.length)];
      activeFalseCups.forEach((cup) => {
        if (cup.id !== survivorFalse.id) {
          cup.discarded = true;
          cup.hintLabel = 'Descartado';
        }
      });
      renderCups(false);
      document.getElementById('status-message').textContent = '¡50/50 activado! Solo quedan 2 vasos en juego en la mesa.';
    } else {
      // Descarte estándar: elimina 1 vaso falso (vacío o trampa)
      const chosenFalse = activeFalseCups[Math.floor(Math.random() * activeFalseCups.length)];
      chosenFalse.discarded = true;
      chosenFalse.hintLabel = 'Descartado';
      renderCups(false);
      document.getElementById('status-message').textContent = state.upgrades.fiftyFifty
        ? 'Descarte activo (50/50 no disponible en rondas impares): se eliminó 1 vaso falso.'
        : 'Descarte usado: se ha eliminado 1 vaso falso.';
    }

    renderInventoryBar();
    return;
  }

  // 4) CONGELAR TIEMPO: SOLO ANTES DE EMPEZAR LA RONDA ('prep') EN CONTRA RELOJ
  if (itemId === 'hourglassPause' && state.mode === 'timed') {
    if (state.phase !== 'prep' || state.roundTimerFrozen) return;
    SoundFX.itemUse();
    state.inventory.hourglassPause -= 1;
    state.itemsUsedCount += 1;
    state.roundTimerFrozen = true;

    updateStageBadges();
    document.getElementById('status-message').textContent = 'Congelar Tiempo activado: el reloj permanecerá detenido durante toda esta ronda.';
    updateHUD();
    renderInventoryBar();
    return;
  }

  // 5) TIEMPO EXTRA: EN FASE DE ELECCIÓN ('guess') EN CONTRA RELOJ
  if (itemId === 'clockPlus' && state.mode === 'timed') {
    if (state.phase !== 'guess') return;
    if (state.trackerTargeting) {
      cancelTrackerTargeting();
    }
    SoundFX.itemUse();
    state.inventory.clockPlus -= 1;
    state.itemsUsedCount += 1;

    if (state.upgrades.timeDilation) {
      state.timeLeft += 10;
      state.tempPauseSeconds = 2;
      document.getElementById('status-message').textContent = 'Dilatación Temporal: +10 segundos añadidos y reloj pausado 2 segundos.';
    } else {
      state.timeLeft += 6;
      document.getElementById('status-message').textContent = 'Tiempo Extra: +6 segundos añadidos al temporizador.';
    }

    updateHUD();
    renderInventoryBar();
  }
}

function cancelTrackerTargeting() {
  state.trackerTargeting = false;
  hideEl(document.getElementById('btn-cancel-tracker'));
  if (state.phase === 'guess') {
    document.getElementById('phase-pill').textContent = 'Elige un vaso';
    document.getElementById('status-message').textContent = 'Inspección cancelada. Toca el vaso donde quedó la pelota dorada.';
    renderCups(false);
  }
  renderInventoryBar();
}

async function revealBallBriefly(durationMs, token) {
  const ballCup = state.cups.find((c) => c.hasBall);
  if (!ballCup) return;
  const slotEl = document.getElementById('cups-layer').querySelector(`.cup-slot[data-cup-id="${ballCup.id}"]`);
  if (!slotEl) return;

  slotEl.classList.add('peek');
  const ballEl = slotEl.querySelector('.ball-token');
  if (ballEl) ballEl.classList.add('visible');

  await sleep(durationMs);
  if (token !== state.roundToken) return;

  if (state.phase === 'guess') {
    slotEl.classList.remove('peek');
    if (ballEl) ballEl.classList.remove('visible');
  }
}

function renderInventoryBar() {
  const bar = document.getElementById('inventory-bar');
  bar.innerHTML = '';

  const visibleItems = getVisibleCatalogItems();
  bar.className = visibleItems.length === 3 ? 'inv-grid-3' : 'inv-grid-5';

  // Actualizar indicador de mejoras disponibles en botón Tienda
  const shopDot = document.getElementById('shop-upgrade-dot');
  const hasAffordableUpgrade = getVisibleUpgrades().some(
    (u) => !state.upgrades[u.id] && state.level >= u.unlockLevel && state.attempts > u.cost
  );
  if (shopDot) {
    if (hasAffordableUpgrade) showEl(shopDot, '');
    else hideEl(shopDot);
  }

  visibleItems.forEach((item) => {
    const unlocked = state.level >= item.unlockLevel;
    const upgraded = isItemUpgraded(item.id);
    const count = state.inventory[item.id];
    const isEvenCups = state.cupCount % 2 === 0;

    let displayName = upgraded ? item.upgradedName : item.name;
    if (item.id === 'question' && upgraded) {
      displayName = isEvenCups ? '50/50' : 'Descarte (50/50)';
    }

    let canUse = false;
    let stateHint = '';

    if (!unlocked) {
      stateHint = `Desbloquea Nvl ${item.unlockLevel}`;
    } else if (count <= 0) {
      if (item.id === 'question' && upgraded && !isEvenCups) {
        stateHint = '50/50 no disp. (impar) · 0 unid.';
      } else {
        stateHint = item.shopOnly ? 'Solo en tienda' : 'Sin unidades';
      }
    } else if (state.isAnimatingCup) {
      stateHint = 'Espera...';
    } else if (item.id === 'snowflake') {
      const maxStacks = upgraded ? 3 : 1;
      if (state.phase === 'prep' && state.slowStacks < maxStacks) {
        canUse = true;
        stateHint = upgraded
          ? `Pre-ronda (${state.slowStacks}/3)`
          : 'Listo (Pre-ronda)';
      } else if (state.slowStacks >= maxStacks) {
        stateHint = upgraded ? 'Máx. (3/3) activo' : 'Activo en ronda';
      } else {
        stateHint = 'Solo pre-ronda';
      }
    } else if (item.id === 'hourglassPause') {
      if (state.phase === 'prep' && !state.roundTimerFrozen) {
        canUse = true;
        stateHint = 'Listo (Pre-ronda)';
      } else if (state.roundTimerFrozen) {
        stateHint = 'Congelado en ronda';
      } else {
        stateHint = 'Solo pre-ronda';
      }
    } else {
      // Ítems de fase 'guess': magnifier, question, clockPlus
      if (state.phase === 'guess') {
        if (item.id === 'magnifier') {
          const uninspected = state.cups.filter((c) => !c.discarded && !c.inspected);
          if (uninspected.length === 0) {
            stateHint = 'Todo escaneado';
          } else if (state.trackerTargeting) {
            canUse = true;
            stateHint = 'Elige vaso (Cancelar)';
          } else {
            canUse = true;
            stateHint = 'Inspeccionar 1 vaso';
          }
        } else if (item.id === 'question') {
          if (state.questionUsedThisRound) {
            stateHint = 'Ya usado';
          } else if (state.cups.filter((c) => !c.hasBall && !c.discarded).length === 0) {
            stateHint = 'Sin vacíos';
          } else if (upgraded) {
            canUse = true;
            stateHint = isEvenCups
              ? '50/50 listo (deja 2)'
              : '50/50 no disp. · Descarte activo';
          } else {
            canUse = true;
            stateHint = 'Descartar 1 falso';
          }
        } else if (item.id === 'clockPlus') {
          canUse = true;
          stateHint = upgraded ? '+10s y pausa 2s' : '+6s al reloj';
        }
      } else {
        if (item.id === 'question' && upgraded && !isEvenCups) {
          stateHint = '50/50 no disp. (impar) · Descarte';
        } else {
          stateHint = 'En elección';
        }
      }
    }

    // Color propio definido por ítem (y Morado #a855f7 si tiene mejora adquirida)
    const activeBorderColor = upgraded ? '#a855f7' : item.color;
    const activeBgColor = upgraded ? '#190c2e' : item.bgActive;
    const hintTextColor = canUse
      ? (upgraded ? '#d8b4fe' : item.color)
      : (upgraded && item.id === 'question' && !isEvenCups ? '#c084fc' : '#64748b');

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.disabled = !canUse;
    btn.style.cssText = `
      padding: 0.75rem;
      border-radius: 0.75rem;
      border: 2px solid ${canUse ? activeBorderColor : upgraded ? 'rgba(168, 85, 247, 0.35)' : '#1e293b'};
      background-color: ${canUse ? activeBgColor : 'rgba(2, 6, 23, 0.65)'};
      text-align: left;
      display: flex;
      flex-direction: column;
      gap: 0.375rem;
      cursor: ${canUse ? 'pointer' : 'not-allowed'};
      opacity: ${canUse ? '1' : '0.68'};
    `;

    btn.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:space-between;width:100%;gap:0.375rem;">
        <div style="display:flex;align-items:center;gap:0.45rem;min-width:0;">
          ${getItemSvg(item.id, upgraded)}
          <span style="font-size:0.75rem;font-weight:800;color:${upgraded ? '#f3e8ff' : '#f1f5f9'};white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${displayName}</span>
        </div>
        <span style="padding:0.125rem 0.5rem;border-radius:0.25rem;background:${upgraded ? '#2e1065' : '#1e293b'};border:1px solid ${upgraded ? '#9333ea' : '#334155'};color:${upgraded ? '#e9d5ff' : '#f1f5f9'};font-size:0.75rem;font-weight:800;flex-shrink:0;">
          ${unlocked ? count : 'Bloq.'}
        </span>
      </div>
      <span style="font-size:0.6875rem;font-weight:600;color:${hintTextColor};line-height:1.25;">
        ${stateHint}
      </span>
    `;

    btn.addEventListener('click', () => useItem(item.id));
    bar.appendChild(btn);
  });
}

function openShop() {
  if (state.phase === 'shuffling' || state.phase === 'resolving' || state.phase === 'gameover' || state.phase === 'idle' || state.isAnimatingCup) return;
  renderShopContent();
  showEl(document.getElementById('modal-shop'), '');
}

function closeShop() {
  hideEl(document.getElementById('modal-shop'));
}

function setShopTab(tabName) {
  state.shopTab = tabName === 'upgrades' ? 'upgrades' : 'items';
  renderShopContent();
}

function renderShopContent() {
  document.getElementById('shop-attempts-display').textContent = state.attempts;

  const tabItemsBtn = document.getElementById('tab-shop-items');
  const tabUpgradesBtn = document.getElementById('tab-shop-upgrades');
  const upgradesBadge = document.getElementById('tab-upgrades-badge');

  const visibleUpgrades = getVisibleUpgrades();
  const ownedUpgradesCount = visibleUpgrades.filter((u) => state.upgrades[u.id]).length;
  upgradesBadge.textContent = `${ownedUpgradesCount}/${visibleUpgrades.length}`;

  if (state.shopTab === 'items') {
    tabItemsBtn.className = 'shop-tab-btn active-items';
    tabUpgradesBtn.className = 'shop-tab-btn';
    renderShopItemsTab();
  } else {
    tabItemsBtn.className = 'shop-tab-btn';
    tabUpgradesBtn.className = 'shop-tab-btn active-upgrades';
    renderShopUpgradesTab();
  }
}

function renderShopItemsTab() {
  const list = document.getElementById('shop-items-list');
  list.innerHTML = '';

  getVisibleCatalogItems().forEach((item) => {
    const unlocked = state.level >= item.unlockLevel;
    const upgraded = isItemUpgraded(item.id);
    const canAfford = unlocked && state.attempts >= item.cost;
    const isLethal = unlocked && state.attempts - item.cost <= 0 && canAfford;

    const displayName = upgraded ? item.upgradedName : item.name;
    const displayDesc = upgraded ? item.upgradedDesc : item.desc;
    const accentColor = upgraded ? '#a855f7' : item.color;

    const card = document.createElement('div');
    card.style.cssText = `
      padding: 0.875rem;
      border-radius: 0.75rem;
      border: 2px solid ${upgraded ? 'rgba(168, 85, 247, 0.5)' : '#1e293b'};
      background-color: ${upgraded ? '#140a24' : unlocked ? '#020617' : 'rgba(2, 6, 23, 0.5)'};
      opacity: ${unlocked ? '1' : '0.65'};
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
    `;

    card.innerHTML = `
      <div style="display:flex;align-items:flex-start;gap:0.75rem;">
        <div style="padding:0.625rem;border-radius:0.5rem;background:#0f172a;border:1px solid ${upgraded ? '#7e22ce' : '#1e293b'};flex-shrink:0;margin-top:0.125rem;">
          ${getItemSvg(item.id, upgraded)}
        </div>
        <div>
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.45rem;">
            <span style="font-size:0.875rem;font-weight:800;color:${upgraded ? '#f3e8ff' : '#f1f5f9'};">${displayName}</span>
            ${upgraded ? `<span style="font-size:0.625rem;font-weight:800;padding:0.1rem 0.45rem;border-radius:0.25rem;background:#581c87;color:#f3e8ff;text-transform:uppercase;">Mejorado</span>` : ''}
            <span style="font-size:0.6875rem;font-weight:700;padding:0.125rem 0.5rem;border-radius:0.25rem;background:#1e293b;color:#cbd5e1;">
              Tienes: ${state.inventory[item.id]}
            </span>
          </div>
          <p style="font-size:0.75rem;color:#94a3b8;margin:0.25rem 0 0 0;line-height:1.35;">${displayDesc}</p>
          ${
            !unlocked
              ? `<span style="display:inline-block;margin-top:0.25rem;font-size:0.6875rem;font-weight:700;color:#fbbf24;">Se desbloquea en Nivel ${item.unlockLevel}</span>`
              : isLethal
              ? `<span style="display:inline-block;margin-top:0.25rem;font-size:0.6875rem;font-weight:700;color:#f87171;">¡Cuidado! Comprarlo te dejará en 0 intentos (Derrota)</span>`
              : ''
          }
        </div>
      </div>

      <button
        type="button"
        data-buy-item="${item.id}"
        ${!canAfford ? 'disabled' : ''}
        style="padding:0.5rem 0.875rem;border-radius:0.5rem;border:none;font-size:0.75rem;font-weight:800;flex-shrink:0;text-transform:uppercase;cursor:${canAfford ? 'pointer' : 'not-allowed'};background:${!canAfford ? '#1e293b' : isLethal ? '#dc2626' : accentColor};color:${!canAfford ? '#64748b' : isLethal ? '#f1f5f9' : '#020617'};"
      >
        ${!unlocked ? `Nvl ${item.unlockLevel}` : `${item.cost} Intentos`}
      </button>
    `;

    const buyBtn = card.querySelector('button[data-buy-item]');
    if (buyBtn && canAfford) {
      buyBtn.addEventListener('click', () => attemptPurchase('item', item.id));
    }

    list.appendChild(card);
  });
}

function renderShopUpgradesTab() {
  const list = document.getElementById('shop-items-list');
  list.innerHTML = '';

  getVisibleUpgrades().forEach((upg) => {
    const unlocked = state.level >= upg.unlockLevel;
    const owned = state.upgrades[upg.id];
    const canAfford = unlocked && !owned && state.attempts >= upg.cost;
    const isLethal = unlocked && !owned && state.attempts - upg.cost <= 0 && canAfford;

    const card = document.createElement('div');
    card.style.cssText = `
      padding: 0.875rem;
      border-radius: 0.75rem;
      border: 2px solid ${owned ? '#a855f7' : unlocked ? 'rgba(168, 85, 247, 0.35)' : '#1e293b'};
      background-color: ${owned ? '#1e0b36' : unlocked ? '#0d0717' : 'rgba(2, 6, 23, 0.5)'};
      opacity: ${unlocked ? '1' : '0.65'};
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 0.75rem;
    `;

    card.innerHTML = `
      <div style="display:flex;align-items:flex-start;gap:0.75rem;">
        <div style="padding:0.625rem;border-radius:0.5rem;background:#160c29;border:1px solid #6b21a8;flex-shrink:0;margin-top:0.125rem;">
          ${getItemSvg(upg.targetItemId, true)}
        </div>
        <div>
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.45rem;">
            <span style="font-size:0.875rem;font-weight:800;color:#f3e8ff;">${upg.name}</span>
            <span style="font-size:0.6875rem;font-weight:700;padding:0.125rem 0.5rem;border-radius:0.25rem;background:#2e1065;color:#d8b4fe;border:1px solid #7e22ce;">
              ${upg.targetLabel}
            </span>
          </div>
          <p style="font-size:0.75rem;color:#cbd5e1;margin:0.25rem 0 0 0;line-height:1.35;">${upg.desc}</p>
          ${
            !unlocked
              ? `<span style="display:inline-block;margin-top:0.25rem;font-size:0.6875rem;font-weight:700;color:#fbbf24;">Se desbloquea en Nivel ${upg.unlockLevel}</span>`
              : owned
              ? `<span style="display:inline-block;margin-top:0.25rem;font-size:0.6875rem;font-weight:800;color:#c084fc;">✓ Mejora activa durante toda esta partida</span>`
              : isLethal
              ? `<span style="display:inline-block;margin-top:0.25rem;font-size:0.6875rem;font-weight:700;color:#f87171;">¡Cuidado! Comprarla te dejará en 0 intentos (Derrota)</span>`
              : ''
          }
        </div>
      </div>

      <button
        type="button"
        data-buy-upgrade="${upg.id}"
        ${!canAfford ? 'disabled' : ''}
        style="padding:0.5rem 0.875rem;border-radius:0.5rem;border:none;font-size:0.75rem;font-weight:800;flex-shrink:0;text-transform:uppercase;cursor:${canAfford ? 'pointer' : 'not-allowed'};background:${owned ? '#581c87' : !canAfford ? '#1e293b' : isLethal ? '#dc2626' : '#a855f7'};color:${owned ? '#f3e8ff' : !canAfford ? '#64748b' : '#f8fafc'};"
      >
        ${owned ? 'Activa' : !unlocked ? `Nvl ${upg.unlockLevel}` : `${upg.cost} Intentos`}
      </button>
    `;

    const buyBtn = card.querySelector('button[data-buy-upgrade]');
    if (buyBtn && canAfford) {
      buyBtn.addEventListener('click', () => attemptPurchase('upgrade', upg.id));
    }

    list.appendChild(card);
  });
}

function attemptPurchase(kind, id) {
  if (kind === 'item') {
    const item = ITEMS_CATALOG[id];
    if (!item || (item.timedOnly && state.mode === 'classic')) return;
    if (state.level < item.unlockLevel) return;
    if (state.attempts < item.cost) return;

    if (state.attempts - item.cost <= 0) {
      state.pendingLethalPurchase = { kind: 'item', id };
      showEl(document.getElementById('modal-lethal-warning'), '');
      return;
    }
    executePurchase('item', id);
  } else if (kind === 'upgrade') {
    const upg = UPGRADES_CATALOG[id];
    if (!upg || (upg.timedOnly && state.mode === 'classic')) return;
    if (state.level < upg.unlockLevel || state.upgrades[id]) return;
    if (state.attempts < upg.cost) return;

    if (state.attempts - upg.cost <= 0) {
      state.pendingLethalPurchase = { kind: 'upgrade', id };
      showEl(document.getElementById('modal-lethal-warning'), '');
      return;
    }
    executePurchase('upgrade', id);
  }
}

function executePurchase(kind, id) {
  if (kind === 'item') {
    const item = ITEMS_CATALOG[id];
    state.attempts -= item.cost;
    state.inventory[id] += 1;
    updateHUD();
    renderInventoryBar();

    if (state.attempts <= 0) {
      triggerGameOver('Gastaste tus últimos intentos en la tienda y quedaste en 0.');
      return;
    }

    SoundFX.buy();
    renderShopContent();
  } else if (kind === 'upgrade') {
    const upg = UPGRADES_CATALOG[id];
    state.attempts -= upg.cost;
    state.upgrades[id] = true;
    updateHUD();
    updateStageBadges();
    renderInventoryBar();

    if (state.attempts <= 0) {
      triggerGameOver('Gastaste tus últimos intentos en una mejora y quedaste en 0.');
      return;
    }

    SoundFX.upgrade();
    renderShopContent();

    const targetItem = ITEMS_CATALOG[upg.targetItemId];
    showToast({
      type: 'upgrade',
      title: '¡Ítem Upgradeado a Morado!',
      message: `${targetItem.name} → ${targetItem.upgradedName} (${upg.name})`,
      iconHtml: getItemSvg(upg.targetItemId, true),
      durationMs: 3800
    });
  }
}

function updateHUD() {
  document.getElementById('hud-mode').textContent =
    state.mode === 'classic' ? 'Modo Clásico' : 'Contra Reloj';
  document.getElementById('hud-difficulty-badge').textContent =
    `Dificultad: ${state.difficulty.label}`;
  document.getElementById('hud-level').textContent = state.level;
  document.getElementById('hud-attempts').textContent = state.attempts;
  document.getElementById('hud-combo').textContent = `x${state.combo}`;

  const timerBox = document.getElementById('hud-timer-box');
  const timerLabel = document.getElementById('hud-timer-label');
  const timerValue = document.getElementById('hud-timer-value');

  if (state.mode === 'timed') {
    if (state.roundTimerFrozen) {
      timerLabel.textContent = 'Congelado';
      timerValue.textContent = 'PAUSA';
      timerBox.classList.remove('urgent-pulse');
      timerValue.style.color = '#fbbf24';
    } else if (state.tempPauseSeconds > 0) {
      timerLabel.textContent = `Dilatación (${state.tempPauseSeconds}s)`;
      timerValue.textContent = `${Math.max(0, state.timeLeft)}s`;
      timerBox.classList.remove('urgent-pulse');
      timerValue.style.color = '#c084fc';
    } else {
      timerLabel.textContent = 'Tiempo';
      timerValue.textContent = `${Math.max(0, state.timeLeft)}s`;

      if (state.phase === 'guess' && state.timeLeft <= 3) {
        timerBox.classList.add('urgent-pulse');
        timerValue.style.color = '#f87171';
      } else {
        timerBox.classList.remove('urgent-pulse');
        timerValue.style.color = '#f1f5f9';
      }
    }
  } else {
    timerBox.classList.remove('urgent-pulse');
    timerValue.style.color = '#f1f5f9';
    timerLabel.textContent = 'Vasos';
    timerValue.textContent = state.cupCount;
  }
}

function triggerGameOver(reasonText) {
  invalidateActiveOperations();
  clearAllToasts();
  state.phase = 'gameover';
  SoundFX.gameOver();

  const isNewRecord = saveRecordIfBetter(state.mode, state.level, state.maxCombo);
  const recordBadge = document.getElementById('gameover-new-record-badge');
  if (isNewRecord) {
    showEl(recordBadge, '');
  } else {
    hideEl(recordBadge);
  }

  document.getElementById('gameover-reason-badge').textContent = reasonText;
  document.getElementById('stat-level').textContent = state.level;
  document.getElementById('stat-rounds').textContent = state.roundsCleared;
  document.getElementById('stat-max-combo').textContent = `x${state.maxCombo}`;
  document.getElementById('stat-items-used').textContent = state.itemsUsedCount;

  showScreen('gameover');
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * ENLACE DE EVENTOS DIRECTO + DELEGADO + ATAJOS DE TECLADO
 */
let eventsBound = false;

function handleAction(action) {
  switch (action) {
    case 'toggle-sound':
      SoundFX.toggle();
      updateSoundButtonsUI();
      break;
    case 'start-classic':
      startNewGame('classic');
      break;
    case 'start-timed':
      startNewGame('timed');
      break;
    case 'start-round':
      startShufflePhase();
      break;
    case 'cancel-tracker':
      cancelTrackerTargeting();
      break;
    case 'open-shop':
      openShop();
      break;
    case 'close-shop':
      closeShop();
      break;
    case 'shop-tab-items':
      setShopTab('items');
      break;
    case 'shop-tab-upgrades':
      setShopTab('upgrades');
      break;
    case 'cancel-lethal':
      state.pendingLethalPurchase = null;
      hideEl(document.getElementById('modal-lethal-warning'));
      break;
    case 'confirm-lethal': {
      const pending = state.pendingLethalPurchase;
      state.pendingLethalPurchase = null;
      hideEl(document.getElementById('modal-lethal-warning'));
      if (pending) executePurchase(pending.kind, pending.id);
      break;
    }
    case 'quit-menu':
      invalidateActiveOperations();
      clearAllToasts();
      state.phase = 'idle';
      showScreen('menu');
      break;
    case 'retry-same':
      startNewGame(state.mode);
      break;
  }
}

function initGameBindings() {
  if (eventsBound) return;
  eventsBound = true;

  updateSoundButtonsUI();
  renderRecordsMenu();

  document.addEventListener('click', (e) => {
    const actionTarget = e.target.closest('[data-action]');
    if (actionTarget) {
      const action = actionTarget.getAttribute('data-action');
      if (action) {
        e.preventDefault();
        handleAction(action);

/**
 * ENLACE DE EVENTOS DIRECTO + DELEGADO + ATAJOS DE TECLADO
 */
let eventsBound = false;

function handleAction(action) {
  switch (action) {
    case 'toggle-sound':
      SoundFX.toggle();
      updateSoundButtonsUI();
      break;
    case 'start-classic':
      startNewGame('classic');
      break;
    case 'start-timed':
      startNewGame('timed');
      break;
    case 'start-round':
      startShufflePhase();
      break;
    case 'cancel-tracker':
      cancelTrackerTargeting();
      break;
    case 'open-shop':
      openShop();
      break;
    case 'close-shop':
      closeShop();
      break;
    case 'shop-tab-items':
      setShopTab('items');
      break;
    case 'shop-tab-upgrades':
      setShopTab('upgrades');
      break;
    case 'cancel-lethal':
      state.pendingLethalPurchase = null;
      hideEl(document.getElementById('modal-lethal-warning'));
      break;
    case 'confirm-lethal': {
      const pending = state.pendingLethalPurchase;
      state.pendingLethalPurchase = null;
      hideEl(document.getElementById('modal-lethal-warning'));
      if (pending) executePurchase(pending.kind, pending.id);
      break;
    }
    case 'quit-menu':
      invalidateActiveOperations();
      clearAllToasts();
      state.phase = 'idle';
      showScreen('menu');
      break;
    case 'retry-same':
      startNewGame(state.mode);
      break;
  }
}

function initGameBindings() {
  if (eventsBound) return;
  eventsBound = true;

  updateSoundButtonsUI();
  renderRecordsMenu();

  document.addEventListener('click', (e) => {
    const actionTarget = e.target.closest('[data-action]');
    if (actionTarget) {
      const action = actionTarget.getAttribute('data-action');
      if (action) {
        e.preventDefault();
        handleAction(action);
        return;
      }
    }

    if (e.target.id === 'modal-shop') {
      closeShop();
    } else if (e.target.id === 'modal-lethal-warning') {
      state.pendingLethalPurchase = null;
      hideEl(document.getElementById('modal-lethal-warning'));
    }
  });

  document.addEventListener('keydown', (e) => {
    const lethalModal = document.getElementById('modal-lethal-warning');
    const shopModal = document.getElementById('modal-shop');
    const isLethalOpen = !lethalModal.classList.contains('is-hidden');
    const isShopOpen = !shopModal.classList.contains('is-hidden');

    if (e.key === 'Escape') {
      if (isLethalOpen) {
        state.pendingLethalPurchase = null;
        hideEl(lethalModal);
        return;
      }
      if (isShopOpen) {
        closeShop();
        return;
      }
      if (state.trackerTargeting) {
        cancelTrackerTargeting();
      }
      return;
    }

    if (isLethalOpen || isShopOpen) {
      if ((e.key === 't' || e.key === 'T') && isShopOpen && !isLethalOpen) {
        e.preventDefault();
        closeShop();
      }
      return;
    }

    if ((e.key === 't' || e.key === 'T') && (state.phase === 'prep' || state.phase === 'guess')) {
      e.preventDefault();
      openShop();
      return;
    }

    if ((e.key === ' ' || e.key === 'Enter') && state.phase === 'prep') {
      if (document.activeElement && document.activeElement.tagName === 'BUTTON') {
        return;
      }
      e.preventDefault();
      startShufflePhase();
      return;
    }

    if (state.phase === 'guess' && !state.isAnimatingCup && /^[1-6]$/.test(e.key)) {
      const targetSlot = Number(e.key) - 1;
      if (targetSlot >= 0 && targetSlot < state.cupCount) {
        const cupAtSlot = state.cups.find((c) => c.slotIndex === targetSlot);
        if (cupAtSlot && !cupAtSlot.discarded) {
          e.preventDefault();
          handleCupClick(cupAtSlot.id);
        }
      }
    }
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGameBindings);
} else {
  initGameBindings();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initGameBindings);
} else {
  initGameBindings();
}

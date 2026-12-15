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
    } els

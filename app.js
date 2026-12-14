/* =========================================================
   CueCard
   Random creative prompt and constraint cards.

   How it fits together:
   - cards.json holds every deck, category, and card.
   - "state" below is everything about the current roll.
   - The roll is saved in the page address (URL), so a shared link
     shows everyone the exact same cards. Nothing is sent anywhere.
   ========================================================= */

// ---------- Settings you might want to change ----------
const TIMER_CHOICES = [1, 2, 3, 5, 10, 15, 20]; // minutes
const DEFAULT_TIMER = 5;                          // minutes
const DEFAULT_DECK = 'project';

// ---------- The current roll ----------
let data = null;            // everything from cards.json
const state = {
  deckId: DEFAULT_DECK,
  active: [],               // category ids that are turned on, in deck order
  hand: {},                 // category id -> card number (position in that category's list)
  locked: new Set(),        // category ids that are locked
};

// Shortcut for finding things on the page
const $ = (id) => document.getElementById(id);

// =========================================================
// Start up
// =========================================================
init();

async function init() {
  try {
    const response = await fetch('cards.json', { cache: 'no-cache' });
    data = await response.json();
  } catch (err) {
    $('hand').innerHTML = '<p class="empty">Couldn\'t load the cards (cards.json). Check that the file is there and has no typos.</p>';
    console.error(err);
    return;
  }

  readURL();
  buildPanel();
  setUpButtons();
  setUpTimer();
  render(true);
}

// =========================================================
// Decks, categories, and cards
// =========================================================
function getDeck(id = state.deckId) {
  return data.decks.find((d) => d.id === id) || data.decks[0];
}

function categoryInfo(catId) {
  return data.categories[catId] || { name: catId };
}

// Card colors go in deck order (1 to 6, then start over), so cards
// next to each other never share a color.
function colorFor(catId) {
  return (getDeck().categories.indexOf(catId) % 6) + 1;
}

// A deck can have its own cards for a category. If it doesn't,
// the shared cards for that category are used.
function cardsFor(catId, deck = getDeck()) {
  if (deck.cards && deck.cards[catId]) return deck.cards[catId];
  return categoryInfo(catId).cards || [];
}

// Pick a random card number, trying not to repeat the current one
function drawIndex(catId) {
  const list = cardsFor(catId);
  if (list.length === 0) return -1;
  if (list.length === 1) return 0;
  let pick;
  do { pick = Math.floor(Math.random() * list.length); } while (pick === state.hand[catId]);
  return pick;
}

function dealFresh() {
  state.hand = {};
  state.locked.clear();
  state.active.forEach((catId) => { state.hand[catId] = drawIndex(catId); });
}

function rerollUnlocked() {
  const changed = state.active.filter((catId) => !state.locked.has(catId));
  if (changed.length === 0) { toast('Every card is locked.'); return; }
  changed.forEach((catId) => { state.hand[catId] = drawIndex(catId); });
  render(false, changed);
}

function rerollOne(catId) {
  if (state.locked.has(catId)) return;
  state.hand[catId] = drawIndex(catId);
  render(false, [catId]);
}

function toggleLock(catId) {
  if (state.locked.has(catId)) state.locked.delete(catId);
  else state.locked.add(catId);
  render();
}

function setDeck(deckId) {
  state.deckId = getDeck(deckId).id;
  state.active = [...getDeck().categories];
  dealFresh();
  buildPanel();
  render(true);
}

function toggleCategory(catId, on) {
  const deckOrder = getDeck().categories;
  if (on) {
    state.hand[catId] = drawIndex(catId);
    state.active = deckOrder.filter((id) => id === catId || state.active.includes(id));
  } else {
    state.active = state.active.filter((id) => id !== catId);
    state.locked.delete(catId);
    delete state.hand[catId];
  }
  render(true);
}

// The cards in the current hand, ready to show or copy
function currentHand() {
  return state.active.map((catId) => {
    const info = categoryInfo(catId);
    return {
      catId,
      name: info.name,
      color: colorFor(catId),
      text: cardsFor(catId)[state.hand[catId]] || '',
      locked: state.locked.has(catId),
    };
  });
}

// =========================================================
// The page address (URL)
// Example: ?deck=project&cards=format.3,source.7&lock=format
// Card numbers in the URL start at 1, like the lines of a list.
// =========================================================
function readURL() {
  const params = new URLSearchParams(location.search);
  state.deckId = getDeck(params.get('deck') || DEFAULT_DECK).id;
  const deck = getDeck();

  const cardsParam = params.get('cards');
  if (!cardsParam) {
    state.active = [...deck.categories];
    dealFresh();
    return;
  }

  // Rebuild the exact roll from the link
  const fromLink = {};
  cardsParam.split(',').forEach((pair) => {
    const [catId, num] = pair.split('.');
    if (deck.categories.includes(catId)) fromLink[catId] = parseInt(num, 10) - 1;
  });
  state.active = deck.categories.filter((id) => id in fromLink);
  state.active.forEach((catId) => {
    const n = fromLink[catId];
    // If the card list changed and that card number is gone, draw a new one
    state.hand[catId] = n >= 0 && n < cardsFor(catId).length ? n : drawIndex(catId);
  });
  (params.get('lock') || '').split(',').forEach((catId) => {
    if (state.active.includes(catId)) state.locked.add(catId);
  });
}

function writeURL() {
  const params = new URLSearchParams();
  params.set('deck', state.deckId);
  params.set('cards', state.active.map((catId) => `${catId}.${state.hand[catId] + 1}`).join(','));
  if (state.locked.size) params.set('lock', state.active.filter((id) => state.locked.has(id)).join(','));
  // URLSearchParams turns commas into %2C; put them back so links stay readable
  const query = params.toString().replace(/%2C/g, ',');
  history.replaceState(null, '', `${location.pathname}?${query}`);
}

// =========================================================
// Drawing the cards on screen
// =========================================================
// dealAll: animate every card dealing in
// flipped: list of category ids whose card just changed (they flip)
function render(dealAll = false, flipped = []) {
  const hand = currentHand();
  const handEl = $('hand');
  const deck = getDeck();

  $('deckName').textContent = deck.group === 'Songwriting spirals' ? `Spiral: ${deck.name}` : `${deck.name} deck`;
  document.title = `CueCard · ${deck.name}`;

  // Pick a grid that fills the screen nicely for this many cards
  const n = hand.length;
  const cols = n <= 3 ? Math.max(n, 1) : n === 4 ? 2 : 3;
  const rows = Math.max(1, Math.ceil(n / cols));
  handEl.style.setProperty('--cols', cols);
  handEl.style.setProperty('--rows', rows);

  if (n === 0) {
    handEl.innerHTML = '<p class="empty">Every category is turned off. Open Settings to turn some on.</p>';
    writeURL();
    return;
  }

  handEl.innerHTML = '';
  hand.forEach((card, i) => {
    const el = document.createElement('article');
    el.className = 'card' + (card.locked ? ' locked' : '');
    el.dataset.color = card.color;
    el.style.setProperty('--i', i);
    // If the last row is short, nudge it to the middle
    const leftover = n % cols;
    if (leftover && i === n - leftover) el.style.gridColumnStart = cols - leftover + 1;
    if (dealAll) el.classList.add('deal');
    else if (flipped.includes(card.catId)) el.classList.add('flip');

    el.innerHTML = `
      <div class="card-label"><span></span><span class="num">${i < 9 ? i + 1 : ''}</span></div>
      <p class="card-text"></p>
      <div class="card-actions">
        <button class="card-btn lock-btn" type="button" aria-pressed="${card.locked}">
          ${card.locked ? ICONS.locked : ICONS.unlocked}<span>${card.locked ? 'Locked' : 'Lock'}</span>
        </button>
        <button class="card-btn reroll-btn" type="button" ${card.locked ? 'disabled' : ''}>
          ${ICONS.reroll}<span>Reroll</span>
        </button>
      </div>`;

    // Set text this way so card text can never break the page
    el.querySelector('.card-label span').textContent = card.name;
    const textEl = el.querySelector('.card-text');
    textEl.textContent = card.text;
    textEl.classList.add(textSizeClass(card.text));

    el.querySelector('.lock-btn').addEventListener('click', () => toggleLock(card.catId));
    el.querySelector('.reroll-btn').addEventListener('click', () => rerollOne(card.catId));
    handEl.appendChild(el);
  });

  writeURL();
}

// Longer card text gets a slightly smaller size so it still fits
function textSizeClass(text) {
  if (isEmojiOnly(text)) return 'emoji';
  if (text.length > 70) return 'longer';
  if (text.length > 42) return 'long';
  return 'normal';
}

function isEmojiOnly(text) {
  return /\p{Extended_Pictographic}/u.test(text) && !/[A-Za-z0-9]/.test(text);
}

const ICONS = {
  unlocked: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/></svg>',
  locked: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  reroll: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4h-4"/></svg>',
};

// =========================================================
// Settings panel
// =========================================================
function buildPanel() {
  // Deck choices, grouped (class decks, songwriting spirals, ...)
  const deckList = $('deckList');
  deckList.innerHTML = '';
  const groups = [...new Set(data.decks.map((d) => d.group || 'Decks'))];
  groups.forEach((group) => {
    const label = document.createElement('p');
    label.className = 'group-name';
    label.textContent = group;
    const chips = document.createElement('div');
    chips.className = 'chips';
    data.decks.filter((d) => (d.group || 'Decks') === group).forEach((deck) => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip';
      chip.textContent = deck.name;
      chip.setAttribute('aria-pressed', deck.id === state.deckId);
      chip.addEventListener('click', () => setDeck(deck.id));
      chips.appendChild(chip);
    });
    deckList.append(label, chips);
  });
  $('deckAbout').textContent = getDeck().about || '';

  // Category on/off switches for this deck
  const catList = $('categoryList');
  catList.innerHTML = '';
  getDeck().categories.forEach((catId) => {
    const info = categoryInfo(catId);
    const label = document.createElement('label');
    label.className = 'check';
    label.style.setProperty('--cat', `var(--c${colorFor(catId)})`);
    label.innerHTML = '<input type="checkbox"><span class="swatch"></span><span></span>';
    label.lastChild.textContent = info.name;
    const box = label.querySelector('input');
    box.checked = state.active.includes(catId);
    box.addEventListener('change', () => toggleCategory(catId, box.checked));
    catList.appendChild(label);
  });

  // Theme buttons
  const theme = document.documentElement.dataset.theme;
  document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
    btn.setAttribute('aria-pressed', btn.dataset.themeChoice === theme);
  });
}

function openPanel() {
  $('panel').hidden = false;
  $('scrim').hidden = false;
  $('menuBtn').setAttribute('aria-expanded', 'true');
  $('panelClose').focus();
}

function closePanel() {
  $('panel').hidden = true;
  $('scrim').hidden = true;
  $('menuBtn').setAttribute('aria-expanded', 'false');
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem('cuecard-theme', theme); } catch (e) { /* private mode: fine */ }
  buildPanel();
}

// =========================================================
// Buttons and keyboard shortcuts
// =========================================================
function setUpButtons() {
  $('rerollAll').addEventListener('click', rerollUnlocked);
  $('menuBtn').addEventListener('click', openPanel);
  $('deckName').addEventListener('click', openPanel);
  $('panelClose').addEventListener('click', closePanel);
  $('scrim').addEventListener('click', closePanel);
  $('copyText').addEventListener('click', copyAsText);
  $('copyLink').addEventListener('click', copyLink);
  $('saveImage').addEventListener('click', saveImage);
  $('fullscreen').addEventListener('click', toggleFullscreen);
  $('pencilsClose').addEventListener('click', closePencils);
  document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
    btn.addEventListener('click', () => setTheme(btn.dataset.themeChoice));
  });
  document.addEventListener('fullscreenchange', () => {
    document.body.classList.toggle('is-fullscreen', !!document.fullscreenElement);
    $('fullscreen').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
  });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.matches('input, textarea, select')) return;

    if (!$('pencils').hidden) { e.preventDefault(); closePencils(); return; }
    if (e.key === 'Escape') { closePanel(); return; }
    if (!$('panel').hidden) return; // don't react to keys while settings are open

    const key = e.key.toLowerCase();
    if (key === ' ') {
      e.preventDefault();
      document.activeElement.blur();
      rerollUnlocked();
    } else if (key === 't') {
      toggleTimer();
    } else if (key === 'f') {
      toggleFullscreen();
    } else if (/^[1-9]$/.test(key)) {
      const catId = state.active[Number(key) - 1];
      if (catId) toggleLock(catId);
    }
  });
}

function toggleFullscreen() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen().catch(() => toast('Full screen isn\'t available here.'));
}

// =========================================================
// Copy as text, share link, and save as image
// =========================================================
function handAsText() {
  const lines = [`CueCard: ${getDeck().name}`];
  currentHand().forEach((card) => lines.push(`${card.name}: ${card.text}`));
  return lines.join('\n');
}

async function copyToClipboard(text, message) {
  try {
    await navigator.clipboard.writeText(text);
  } catch (err) {
    // Older fallback for browsers that block the clipboard
    const area = document.createElement('textarea');
    area.value = text;
    document.body.appendChild(area);
    area.select();
    document.execCommand('copy');
    area.remove();
  }
  toast(message);
}

function copyAsText() { copyToClipboard(handAsText(), 'Cards copied as text'); }
function copyLink() { writeURL(); copyToClipboard(location.href, 'Link copied: everyone who opens it gets these cards'); }

// Draws the hand onto a picture (1920 × 1080, slide-sized) right in the browser.
// Nothing gets uploaded.
async function saveImage() {
  await document.fonts.ready;
  const W = 1920, H = 1080, PAD = 70, GAP = 36, TOP = 170;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const css = getComputedStyle(document.documentElement);
  const color = (name) => css.getPropertyValue(name).trim();

  // Background and title
  ctx.fillStyle = color('--bg');
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = color('--text');
  ctx.textBaseline = 'alphabetic';
  ctx.font = '700 64px Barlow';
  ctx.fillText('CueCard', PAD, 110);
  const titleWidth = ctx.measureText('CueCard').width;
  ctx.fillStyle = color('--muted');
  ctx.font = '600 44px "Barlow Condensed"';
  ctx.fillText(getDeck().name, PAD + titleWidth + 28, 110);

  // Cards
  const hand = currentHand();
  const n = hand.length;
  const cols = n <= 3 ? Math.max(n, 1) : n === 4 ? 2 : 3;
  const rows = Math.max(1, Math.ceil(n / cols));
  const cw = (W - PAD * 2 - GAP * (cols - 1)) / cols;
  const ch = (H - TOP - PAD - GAP * (rows - 1)) / rows;

  hand.forEach((card, i) => {
    const leftover = n % cols;
    const shift = leftover && i >= n - leftover ? ((cols - leftover) * (cw + GAP)) / 2 : 0;
    const x = PAD + shift + (i % cols) * (cw + GAP);
    const y = TOP + Math.floor(i / cols) * (ch + GAP);
    const catColor = color(`--c${card.color}`);

    // Card body, outline, and colored top band
    ctx.fillStyle = color('--card');
    roundRect(ctx, x, y, cw, ch, 18); ctx.fill();
    ctx.strokeStyle = card.locked ? catColor : color('--line');
    ctx.lineWidth = card.locked ? 5 : 2;
    roundRect(ctx, x, y, cw, ch, 18); ctx.stroke();
    ctx.save();
    roundRect(ctx, x, y, cw, ch, 18); ctx.clip();
    ctx.fillStyle = catColor;
    ctx.fillRect(x, y, cw, 14);
    ctx.restore();

    // Category label
    ctx.fillStyle = catColor;
    ctx.font = '700 34px "Barlow Condensed"';
    ctx.fillText(card.name.toUpperCase(), x + 30, y + 64);

    // Card text: shrink until it fits
    ctx.fillStyle = color('--text');
    const boxW = cw - 60, boxH = ch - 110;
    let size = isEmojiOnly(card.text) ? 130 : 84;
    let lines;
    do {
      ctx.font = `700 ${size}px Barlow`;
      lines = wrapText(ctx, card.text, boxW);
      size -= 4;
    } while ((lines.length * size * 1.18 > boxH || lines.some((l) => ctx.measureText(l).width > boxW)) && size > 20);
    size += 4;
    const lineH = size * 1.15;
    let ty = y + 90 + (boxH - lines.length * lineH) / 2 + size * 0.85;
    lines.forEach((line) => { ctx.fillText(line, x + 30, ty); ty += lineH; });
  });

  canvas.toBlob((blob) => {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `cuecard-${state.deckId}.png`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
    toast('Image saved');
  }, 'image/png');
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  words.forEach((word) => {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = word; }
    else line = test;
  });
  if (line) lines.push(line);
  return lines;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// =========================================================
// Countdown timer
// =========================================================
const timer = {
  minutes: DEFAULT_TIMER,
  remaining: DEFAULT_TIMER * 60 * 1000, // milliseconds left
  endsAt: null,                         // set while running
  tick: null,
};

function setUpTimer() {
  const saved = Number(localStorage.getItem('cuecard-timer'));
  if (TIMER_CHOICES.includes(saved)) timer.minutes = saved;
  timer.remaining = timer.minutes * 60000;

  const chime = $('chime');
  chime.checked = localStorage.getItem('cuecard-chime') !== 'off';
  chime.addEventListener('change', () => localStorage.setItem('cuecard-chime', chime.checked ? 'on' : 'off'));

  const chips = $('timerChips');
  TIMER_CHOICES.forEach((m) => {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip';
    chip.textContent = `${m} min`;
    chip.addEventListener('click', () => {
      timer.minutes = m;
      localStorage.setItem('cuecard-timer', m);
      resetTimer();
    });
    chips.appendChild(chip);
  });

  $('timerToggle').addEventListener('click', toggleTimer);
  $('timerReset').addEventListener('click', resetTimer);
  showTimer();
}

function toggleTimer() {
  if (timer.endsAt) {
    // Pause
    timer.remaining = timer.endsAt - Date.now();
    timer.endsAt = null;
    clearInterval(timer.tick);
  } else {
    // Start (or restart after it ran out)
    if (timer.remaining <= 0) timer.remaining = timer.minutes * 60000;
    timer.endsAt = Date.now() + timer.remaining;
    timer.tick = setInterval(updateTimer, 200);
  }
  showTimer();
}

function resetTimer() {
  clearInterval(timer.tick);
  timer.endsAt = null;
  timer.remaining = timer.minutes * 60000;
  showTimer();
}

function updateTimer() {
  timer.remaining = timer.endsAt - Date.now();
  if (timer.remaining <= 0) {
    clearInterval(timer.tick);
    timer.endsAt = null;
    timer.remaining = 0;
    pencilsDown();
  }
  showTimer();
}

function showTimer() {
  const secs = Math.ceil(Math.max(0, timer.remaining) / 1000);
  $('timerToggle').textContent = `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
  const box = $('timer');
  const full = timer.remaining === timer.minutes * 60000;
  box.classList.toggle('running', !!timer.endsAt);
  box.classList.toggle('paused', !timer.endsAt && !full);
  box.classList.toggle('ending', secs <= 10 && (!!timer.endsAt || secs === 0));
  document.querySelectorAll('#timerChips .chip').forEach((chip, i) => {
    chip.setAttribute('aria-pressed', TIMER_CHOICES[i] === timer.minutes);
  });
}

function pencilsDown() {
  $('pencils').hidden = false;
  $('pencilsClose').focus();
  if ($('chime').checked) playChime();
}

function closePencils() {
  $('pencils').hidden = true;
  resetTimer();
}

// A short, friendly two-note chime made in the browser (no sound files)
function playChime() {
  try {
    const audio = new AudioContext();
    [[784, 0], [1047, 0.18]].forEach(([freq, start]) => {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.frequency.value = freq;
      osc.connect(gain).connect(audio.destination);
      const t = audio.currentTime + start;
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.3, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      osc.start(t);
      osc.stop(t + 1);
    });
  } catch (e) { /* no sound available: that's fine */ }
}

// =========================================================
// Little pop-up message
// =========================================================
let toastTimeout;
function toast(message) {
  const el = $('toast');
  el.textContent = message;
  el.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => el.classList.remove('show'), 2200);
}

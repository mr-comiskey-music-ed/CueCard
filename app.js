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
const DEFAULT_DECK = 'project';

// ---------- The current roll ----------
let data = null;            // everything from cards.json
const state = {
  deckId: DEFAULT_DECK,
  active: [],               // category ids that are turned on, in deck order
  hand: {},                 // category id -> card number (position in that category's list)
  locked: new Set(),        // category ids that are locked
};

let usingKeyboard = false; // true when the last thing the user did was on the keyboard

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

  const restored = loadSavedHand();
  buildPanel();
  setUpButtons();
  render(true);
  if (restored) toast('Welcome back: here are the cards you had last time');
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

// Card band colors go in deck order (1 to 6, then start over), so cards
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

// No repeats: a card can't come back until at least this many other
// cards from its category have been drawn. (Small categories use a
// shorter wait, so there is always something new to draw.)
const NO_REPEAT = 10;
const recent = {};  // "deck:category" -> card numbers drawn lately, oldest first

// Note that a card was shown, so it sits out the next few draws
function remember(catId, n) {
  const key = `${state.deckId}:${catId}`;
  const list = (recent[key] || []).filter((x) => x !== n);
  list.push(n);
  recent[key] = list.slice(-NO_REPEAT);
}

// Pick a random card number that hasn't shown up lately
function drawIndex(catId) {
  const list = cardsFor(catId);
  if (list.length === 0) return -1;
  const wait = Math.min(NO_REPEAT, list.length - 1);
  const lately = (recent[`${state.deckId}:${catId}`] || []).slice(-wait);
  const choices = list.map((_, i) => i).filter((i) => !lately.includes(i) && i !== state.hand[catId]);
  const pool = choices.length ? choices : list.map((_, i) => i);
  const pick = pool[Math.floor(Math.random() * pool.length)];
  remember(catId, pick);
  return pick;
}

// =========================================================
// Undo
// Before a big change (rerolling the hand or switching decks), the app
// remembers the old hand, so an accidental press can be taken back.
// This lives only in the page's memory, like the no-repeat list.
// =========================================================
let undoSnapshot = null;

function rememberForUndo() {
  undoSnapshot = {
    deckId: state.deckId,
    active: [...state.active],
    hand: { ...state.hand },
    locked: new Set(state.locked),
  };
}

function undo() {
  if (!undoSnapshot) return;
  const before = undoSnapshot;
  undoSnapshot = null;
  const deckChanged = before.deckId !== state.deckId;
  const changed = before.active.filter((catId) => state.hand[catId] !== before.hand[catId]);
  Object.assign(state, before);
  if (deckChanged) buildPanel();
  render(deckChanged, changed);
  toast('Undone: the cards are back');
  announce('Undone: the cards are back');
}

function dealFresh() {
  state.hand = {};
  state.locked.clear();
  state.active.forEach((catId) => { state.hand[catId] = drawIndex(catId); });
}

function rerollUnlocked() {
  const changed = state.active.filter((catId) => !state.locked.has(catId));
  if (changed.length === 0) { toast('Every card is locked: unlock one to reroll it'); return; }
  rememberForUndo();
  changed.forEach((catId) => { state.hand[catId] = drawIndex(catId); });
  render(false, changed);
  toast(`Rerolled ${changed.length} ${changed.length === 1 ? 'card' : 'cards'}`, undo);
  announceCards(changed);
}

function rerollOne(catId) {
  if (state.locked.has(catId)) return;
  state.hand[catId] = drawIndex(catId);
  render(false, [catId]);
  announceCards([catId]);
}

function toggleLock(catId) {
  const name = categoryInfo(catId).name;
  if (state.locked.has(catId)) {
    state.locked.delete(catId);
    announce(`${name} unlocked`);
  } else {
    state.locked.add(catId);
    announce(`${name} locked`);
  }
  render();
}

function setDeck(deckId) {
  if (getDeck(deckId).id === state.deckId) return;
  rememberForUndo();
  state.deckId = getDeck(deckId).id;
  state.active = [...getDeck().categories];
  dealFresh();
  buildPanel();
  render(true);
  toast(`Switched to ${$('deckName').textContent}`, undo);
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
  render(false, on ? [catId] : []); // only the card that was added flips over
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
function readURL(query) {
  const params = new URLSearchParams(query);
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
    if (n >= 0 && n < cardsFor(catId).length) {
      state.hand[catId] = n;
      remember(catId, n);
    } else {
      state.hand[catId] = drawIndex(catId);
    }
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
  saveHand(query);
}

// =========================================================
// Browser save
// If a student closes the tab by accident, their cards come back
// the next time they open CueCard on that same computer.
// Only card numbers are saved (no names), and only in that browser.
// =========================================================
const SAVE_KEY = 'cuecard-last-hand';
let openedFrom = ''; // the link this hand started from (for example, the one posted in Classroom)

function loadSavedHand() {
  const current = location.search.replace(/^\?/, '');
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { /* nothing saved */ }

  // Bring the saved cards back when CueCard is opened with no link,
  // or with the same link the student started from.
  if (saved && saved.hand && (current === '' || current === saved.from || current === saved.hand)) {
    openedFrom = saved.from;
    readURL(saved.hand);
    return current !== saved.hand; // true = we brought back cards that weren't in the link
  }

  // Otherwise, use the link (or deal a fresh hand)
  openedFrom = current;
  readURL(current);
  return false;
}

function saveHand(query) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify({ from: openedFrom, hand: query })); } catch (e) { /* private mode: fine */ }
}

// =========================================================
// Drawing the cards on screen
// =========================================================
// dealAll: flip every card over (a new hand)
// flipped: list of category ids whose card just changed (they flip)
function render(dealAll = false, flipped = []) {
  const hand = currentHand();
  const handEl = $('hand');
  const deck = getDeck();

  $('deckName').textContent = deck.group === 'Songwriting spirals' ? `Spiral: ${deck.name}` : `${deck.name} deck`;
  document.title = `CueCard · ${deck.name}`;

  const n = hand.length;
  const { cols, rows } = gridFor(n);
  handEl.style.setProperty('--cols', cols);
  handEl.style.setProperty('--rows', rows);

  if (n === 0) {
    handEl.innerHTML = '<p class="empty">Every category is turned off. Open Settings to turn some on.</p>';
    writeURL();
    return;
  }

  // If a keyboard user was on a card's button, remember which one,
  // so focus can go back to it after the cards are redrawn.
  const focused = document.activeElement;
  const focusCard = usingKeyboard && handEl.contains(focused) ? focused.closest('.card').dataset.cat : null;
  const focusLock = focused && focused.classList.contains('lock-btn');

  handEl.innerHTML = '';
  let flipOrder = 0;
  hand.forEach((card, i) => {
    const el = document.createElement('article');
    el.className = 'card' + (card.locked ? ' locked' : '');
    el.dataset.color = card.color;
    el.dataset.cat = card.catId;
    // If the last row is short, nudge it to the middle
    const leftover = n % cols;
    if (leftover && i === n - leftover) el.style.gridColumnStart = cols - leftover + 1;
    // Cards that are new or just rerolled flip over, one right after another
    if (dealAll || flipped.includes(card.catId)) {
      el.classList.add('flip');
      el.style.setProperty('--i', flipOrder++);
    }

    el.innerHTML = `
      <h2 class="card-label"><span></span></h2>
      <p class="card-text"></p>
      <div class="card-actions">
        <button class="card-btn lock-btn" type="button" aria-pressed="${card.locked}">
          <span class="btn-face">${card.locked ? ICONS.locked : ICONS.unlocked}<span>${card.locked ? 'Locked' : 'Lock'}</span></span>
        </button>
        <button class="card-btn reroll-btn" type="button" ${card.locked ? 'hidden' : ''}>
          ${ICONS.reroll}<span>Reroll</span>
        </button>
      </div>
      ${card.locked ? ICONS.pin : ''}`;

    // Set text this way so card text can never break the page
    el.querySelector('.card-label span').textContent = card.name;
    el.querySelector('.reroll-btn').setAttribute('aria-label', `Reroll ${card.name}`);
    el.querySelector('.lock-btn').setAttribute('aria-label', `${card.locked ? 'Locked' : 'Lock'}: ${card.name}`);
    const textEl = el.querySelector('.card-text');
    textEl.textContent = card.text;
    textEl.classList.add(textSizeClass(card.text));

    el.querySelector('.lock-btn').addEventListener('click', () => toggleLock(card.catId));
    el.querySelector('.reroll-btn').addEventListener('click', () => rerollOne(card.catId));
    handEl.appendChild(el);
  });

  updateRerollButton();
  fitAllText();
  placePins();
  writeURL();

  if (focusCard) {
    const card = handEl.querySelector(`[data-cat="${focusCard}"]`);
    // A card that just got locked hides its Reroll button, so fall back to Lock
    const target = card && (focusLock ? card.querySelector('.lock-btn') : card.querySelector('.reroll-btn:not([hidden])') || card.querySelector('.lock-btn'));
    if (target) target.focus();
  }
}

// Pick a grid that fills the screen nicely for this many cards.
// Seven or eight cards go four across, so the cards stay big enough
// to read from the back of the room.
function gridFor(n) {
  const cols = n <= 3 ? Math.max(n, 1) : n === 4 ? 2 : n <= 6 ? 3 : n <= 8 ? 4 : 3;
  return { cols, rows: Math.max(1, Math.ceil(n / cols)) };
}

// The main button says how many cards will change
function updateRerollButton() {
  const button = $('rerollAll');
  const count = state.active.filter((catId) => !state.locked.has(catId)).length;
  button.disabled = count === 0;
  if (state.active.length === 0) button.textContent = 'No cards';
  else if (count === 0) button.textContent = 'All cards locked';
  else button.textContent = `Reroll ${count} ${count === 1 ? 'card' : 'cards'}`;
}

// Card text starts at a size set in style.css. If the words still spill out
// of a card (a long card on a small screen), shrink them a little at a time.
function fitAllText() {
  document.querySelectorAll('.card-text').forEach((el) => {
    el.style.fontSize = '';
    let size = parseFloat(getComputedStyle(el).fontSize);
    while ((el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1) && size > 12) {
      size *= 0.94;
      el.style.fontSize = `${size}px`;
    }
  });
}

// The pin sits in the middle of the band. If any category name in the hand
// would run into it (a long name, or a small card), every pin moves to the
// right end, so the pins always line up the same way across the hand.
function placePins() {
  const handEl = $('hand');
  handEl.classList.remove('pins-right');
  const cards = [...handEl.querySelectorAll('.card')];
  const tooLong = cards.some((card) => {
    const name = card.querySelector('.card-label span');
    const pinSize = parseFloat(getComputedStyle(card.querySelector('.card-label')).fontSize) * 2.9;
    // Where the name ends, and where the pin's round head would start
    // (the head begins a quarter of the way into the pin picture)
    const nameRight = name.offsetLeft + name.offsetWidth;
    const headLeft = card.clientWidth / 2 - pinSize / 2 + pinSize * 0.25;
    return nameRight + 8 > headLeft;
  });
  handEl.classList.toggle('pins-right', tooLong);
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
  unlocked: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.5-2"/></svg>',
  locked: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
  reroll: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v4h-4"/></svg>',
  // A round metal pin, lit from the upper left, with a soft shadow
  pin: '<svg class="pin" viewBox="0 0 44 44" aria-hidden="true"><ellipse cx="26" cy="29" rx="10" ry="7" fill="#000" stroke="none" opacity=".28"/><circle cx="21" cy="21" r="10" fill="#b9bdc0" stroke="none"/><circle cx="20.4" cy="20.2" r="8.4" fill="#d3d6d8" stroke="none"/><ellipse cx="18" cy="17" rx="3.6" ry="2.4" fill="#f4f5f5" stroke="none"/></svg>',
};

// =========================================================
// Settings panel
// =========================================================
// Deck choices, grouped (class decks, songwriting spirals, ...).
// The same chips show up in Settings and in the deck menu under the deck name.
function buildDeckChips(deckList) {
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
      chip.addEventListener('click', () => { closeDeckMenu(); setDeck(deck.id); });
      chips.appendChild(chip);
    });
    deckList.append(label, chips);
  });
}

function buildPanel() {
  buildDeckChips($('deckList'));
  buildDeckChips($('deckMenuList'));
  $('deckAbout').textContent = getDeck().about || '';
  $('deckMenuAbout').textContent = getDeck().about || '';

  // Category on/off switches for this deck
  const catList = $('categoryList');
  catList.innerHTML = '';
  getDeck().categories.forEach((catId) => {
    const info = categoryInfo(catId);
    const label = document.createElement('label');
    label.className = 'check';
    label.style.setProperty('--swatch', `var(--band-${colorFor(catId)})`);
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

function isPanelOpen() {
  return $('panel').classList.contains('open');
}

function openPanel() {
  closeDeckMenu();
  $('panel').classList.add('open');
  $('panel').setAttribute('aria-hidden', 'false');
  $('scrim').hidden = false;
  $('menuBtn').setAttribute('aria-expanded', 'true');
  $('panelClose').focus();
}

function closePanel() {
  $('panel').classList.remove('open');
  $('panel').setAttribute('aria-hidden', 'true');
  $('scrim').hidden = true;
  $('menuBtn').setAttribute('aria-expanded', 'false');
  if ($('panel').contains(document.activeElement)) $('menuBtn').focus();
}

// The small deck menu that drops down from the deck name
function isDeckMenuOpen() { return !$('deckMenu').hidden; }

function openDeckMenu() {
  $('deckMenu').hidden = false;
  $('deckName').setAttribute('aria-expanded', 'true');
  const current = $('deckMenu').querySelector('[aria-pressed="true"]');
  if (current) current.focus();
}

function closeDeckMenu() {
  if (!isDeckMenuOpen()) return;
  $('deckMenu').hidden = true;
  $('deckName').setAttribute('aria-expanded', 'false');
  if ($('deckMenu').contains(document.activeElement)) $('deckName').focus();
}

// Keep Tab inside an open panel or menu
function trapTab(e, box) {
  const items = [...box.querySelectorAll('button, input')].filter((el) => el.offsetParent !== null);
  if (!items.length) return;
  const first = items[0], last = items[items.length - 1];
  if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
  else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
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
  $('deckName').addEventListener('click', () => (isDeckMenuOpen() ? closeDeckMenu() : openDeckMenu()));
  document.addEventListener('click', (e) => {
    if (isDeckMenuOpen() && !$('deckMenu').contains(e.target) && e.target !== $('deckName')) closeDeckMenu();
  });
  $('panelClose').addEventListener('click', closePanel);
  $('scrim').addEventListener('click', closePanel);
  $('copyText').addEventListener('click', copyAsText);
  $('copyLink').addEventListener('click', copyLink);
  $('saveImage').addEventListener('click', saveImage);
  $('fullscreen').addEventListener('click', toggleFullscreen);
  document.querySelectorAll('[data-theme-choice]').forEach((btn) => {
    btn.addEventListener('click', () => setTheme(btn.dataset.themeChoice));
  });
  window.addEventListener('resize', () => { fitAllText(); placePins(); });
  document.fonts.ready.then(() => { fitAllText(); placePins(); });
  document.addEventListener('fullscreenchange', () => {
    $('fullscreen').textContent = document.fullscreenElement ? 'Exit full screen' : 'Full screen';
  });

  // Remember whether the last thing the user did was on the keyboard or
  // with the mouse. After a mouse click, the clicked button lets go of
  // focus, so Space and the other shortcuts keep working.
  document.addEventListener('pointerdown', () => { usingKeyboard = false; }, true);
  document.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (e.detail > 0 && button && !button.closest('.panel, .deck-menu')) button.blur();
  });

  document.addEventListener('keydown', (e) => {
    usingKeyboard = true;
    if (e.key === 'Tab') {
      if (isPanelOpen()) trapTab(e, $('panel'));
      else if (isDeckMenuOpen()) trapTab(e, $('deckMenu'));
      return;
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !isPanelOpen()) {
      if (undoSnapshot) { e.preventDefault(); undo(); }
      return;
    }
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.target.matches('input, textarea, select')) return;

    if (e.key === 'Escape') { closePanel(); closeDeckMenu(); return; }
    if (isPanelOpen() || isDeckMenuOpen()) return; // don't react to keys while settings are open
    // Space and Enter on a focused button press that button, as usual
    if ((e.key === ' ' || e.key === 'Enter') && e.target.closest('button')) return;

    const key = e.key.toLowerCase();
    if (key === ' ') {
      e.preventDefault();
      rerollUnlocked();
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
  else document.documentElement.requestFullscreen().catch(() => toast('Full screen isn\'t available here'));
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

function copyAsText() { copyToClipboard(handAsText(), 'Cards copied: paste them into Classroom or a doc'); }
function copyLink() { writeURL(); copyToClipboard(location.href, 'Link copied: everyone who opens it gets these cards'); }

// Draws the hand onto a picture (1920 × 1080, slide-sized) right in the browser.
// It copies the look of the screen: fabric wall, paper cards, color bands, and pins.
// Nothing gets uploaded.
async function saveImage() {
  const W = 1920, H = 1080, PAD = 62, GAP = 40, TOP = 116;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  const css = getComputedStyle(document.documentElement);
  const color = (name) => css.getPropertyValue(name).trim();
  const dark = document.documentElement.dataset.theme !== 'light';

  let fabric, grain;
  try {
    [fabric, grain] = await Promise.all([
      loadImage(`textures/fabric-${dark ? 'dark' : 'light'}.jpg`),
      loadImage('textures/paper-grain.png'),
      document.fonts.load('700 40px "Barlow Condensed"'),
      document.fonts.load('600 40px "Barlow Condensed"'),
      document.fonts.load('700 40px Barlow'),
      document.fonts.load('600 40px Barlow'),
    ]);
  } catch (err) {
    toast('Couldn\'t make the image. Try again.');
    return;
  }

  // Background: the fabric wall, cropped to fill the picture
  ctx.fillStyle = color('--wall');
  ctx.fillRect(0, 0, W, H);
  const zoom = Math.max(W / fabric.width, H / fabric.height);
  const fw = fabric.width * zoom, fh = fabric.height * zoom;
  ctx.drawImage(fabric, (W - fw) / 2, (H - fh) / 2, fw, fh);

  // Title and deck name
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color('--text');
  ctx.font = '700 56px "Barlow Condensed"';
  ctx.fillText('CueCard', PAD, 78);
  const deckX = PAD + ctx.measureText('CueCard').width + 24;
  const deckText = $('deckName').textContent;
  ctx.fillStyle = color('--deck-text');
  ctx.font = '600 36px "Barlow Condensed"';
  ctx.fillText(deckText, deckX, 77);
  ctx.fillRect(deckX, 84, ctx.measureText(deckText).width, 1.5); // underline

  // Cards, in the same layout as on screen
  const hand = currentHand();
  const n = hand.length;
  const { cols, rows } = gridFor(n);
  const cw = (W - PAD * 2 - GAP * (cols - 1)) / cols;
  const ch = (H - TOP - PAD - GAP * (rows - 1)) / rows;
  const k = Math.min(cw / 407, ch / 260, 1.6); // card scale, compared with a card on a Chromebook screen
  const paperGrain = ctx.createPattern(grain, 'repeat');
  const shadows = dark
    ? { normal: [[0, 1, 1, 0.36], [2, 4, 6, 0.29], [5, 14, 26, 0.29]], locked: [[0, 1, 2, 0.42], [1, 3, 5, 0.25]] }
    : { normal: [[0, 1, 1, 0.22], [2, 4, 6, 0.18], [5, 14, 26, 0.18]], locked: [[0, 1, 2, 0.28], [1, 3, 5, 0.17]] };

  // Pins go in the middle of the band, or all at the right end if any name is too long
  const bandFontAll = 22 * k;
  ctx.font = `600 ${bandFontAll}px Barlow`;
  const pinsRight = hand.some((card) => 22 * k + ctx.measureText(card.name).width + 8 > cw / 2 - bandFontAll * 2.9 * 0.25);

  hand.forEach((card, i) => {
    const leftover = n % cols;
    const shift = leftover && i >= n - leftover ? ((cols - leftover) * (cw + GAP)) / 2 : 0;
    const x = PAD + shift + (i % cols) * (cw + GAP);
    const y = TOP + Math.floor(i / cols) * (ch + GAP);
    const pad = 22 * k;

    // The paper, with its soft shadow (one layer at a time)
    ctx.fillStyle = color('--paper');
    (card.locked ? shadows.locked : shadows.normal).forEach(([sx, sy, blur, alpha]) => {
      ctx.shadowColor = `rgba(0, 0, 0, ${alpha})`;
      ctx.shadowOffsetX = sx * k;
      ctx.shadowOffsetY = sy * k;
      ctx.shadowBlur = blur * k;
      roundRect(ctx, x, y, cw, ch, 2);
      ctx.fill();
    });
    ctx.shadowColor = 'transparent';
    ctx.fillStyle = paperGrain;
    roundRect(ctx, x, y, cw, ch, 2);
    ctx.fill();

    // The color band with the category name
    const bandFont = 22 * k;
    const bandH = bandFont * 1.2 + bandFont;
    ctx.fillStyle = color(`--band-${card.color}`);
    roundRect(ctx, x, y, cw, bandH, 2);
    ctx.fill();
    ctx.fillRect(x, y + bandH - 4, cw, 4); // square bottom corners
    ctx.font = `600 ${bandFont}px Barlow`;
    ctx.fillStyle = color(`--band-${card.color}-text`);

    // The pin on locked cards: in the middle, or at the right end (same for the whole hand)
    const pinSize = bandFont * 2.9;
    let pinX = x + cw / 2 - pinSize / 2;
    let nameRoom = cw - pad * 2;
    if (pinsRight) {
      pinX = x + cw - pinSize - bandFont * 0.2;
      if (card.locked) nameRoom = cw - pad - pinSize;
    }
    ctx.fillText(fitText(ctx, card.name, nameRoom), x + pad, y + bandFont * 0.5 + bandFont * 0.95);
    if (card.locked) drawPin(ctx, pinX, y - bandFont * 0.36, pinSize);

    // Card text: shrink until it fits
    ctx.fillStyle = color('--ink');
    const boxW = cw - pad * 2;
    const boxTop = y + bandH + 10 * k;
    const boxH = ch - bandH - 10 * k - 28 * k;
    const emoji = isEmojiOnly(card.text);
    let size = emoji ? Math.min(cw * 0.17, ch * 0.3) : Math.min(cw * 0.105, ch * 0.2);
    let lines;
    do {
      ctx.font = `700 ${size}px Barlow`;
      lines = wrapText(ctx, card.text, boxW);
      size -= 2;
    } while ((lines.length * size * 1.1 > boxH || lines.some((l) => ctx.measureText(l).width > boxW)) && size > 16);
    size += 2;
    ctx.font = `700 ${size}px Barlow`;
    const lineH = size * 1.1;
    let ty = boxTop + (boxH - lines.length * lineH) / 2 + size * 0.82;
    lines.forEach((line) => {
      const lx = emoji ? x + (cw - ctx.measureText(line).width) / 2 : x + pad;
      ctx.fillText(line, lx, ty);
      ty += lineH;
    });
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

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

// The same round metal pin as on screen (drawn on a 44 × 44 grid)
function drawPin(ctx, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 44, size / 44);
  const shape = (fill, alpha, cx, cy, rx, ry) => {
    ctx.globalAlpha = alpha;
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fill();
  };
  shape('#000', 0.28, 26, 29, 10, 7);
  shape('#b9bdc0', 1, 21, 21, 10, 10);
  shape('#d3d6d8', 1, 20.4, 20.2, 8.4, 8.4);
  shape('#f4f5f5', 1, 18, 17, 3.6, 2.4);
  ctx.restore();
}

// Shorten text with "…" if it's wider than maxWidth
function fitText(ctx, text, maxWidth) {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let cut = text;
  while (cut.length > 1 && ctx.measureText(`${cut}…`).width > maxWidth) cut = cut.slice(0, -1);
  return `${cut.trimEnd()}…`;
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
// Little pop-up message
// =========================================================
// Pass an action (like undo) to add an "Undo" button to the message.
// Messages with a button stay up a little longer, so there's time to press it.
let toastTimeout;
function toast(message, action) {
  const el = $('toast');
  el.textContent = message;
  if (action) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'toast-btn';
    button.textContent = 'Undo';
    button.title = 'Undo (Ctrl+Z)';
    button.addEventListener('click', () => { action(); });
    el.append(button);
  }
  el.classList.toggle('has-action', Boolean(action));
  el.classList.add('show');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => el.classList.remove('show', 'has-action'), action ? 5000 : 2200);
}

// Screen readers hear what changed, without reading the whole hand again
function announce(message) {
  const el = $('announce');
  el.textContent = '';
  setTimeout(() => { el.textContent = message; }, 50);
}

function announceCards(catIds) {
  announce(catIds.map((catId) => `${categoryInfo(catId).name}: ${cardsFor(catId)[state.hand[catId]] || ''}`).join('. '));
}

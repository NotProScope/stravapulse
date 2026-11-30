/* ------------------------------------------------------------------
   Guided demo (laptop / projector view)
   A timed 5-minute path through every feature, one keypress per screen.
   Left: Start, the sections and their screens, a timer, and extras for Q&A.
   Right: what the current screen shows, with the points to make and a line to say.
   Keys: → / PageDown / clicker = next, ← / PageUp = back.
------------------------------------------------------------------- */

const TOUR = [
  {
    eyebrow: 'Trigger + personalize', title: 'Two questions to personalize the map',
    points: [
      ['Daily card', 'The feed leads with tonight’s runs, tracks and friends going'],
      ['Where are you starting?', 'Ex-track, casual or beginner: one map, three starting points'],
      ['Personalized pace', 'Option to get it adjusted to recent runs or manually added'],
    ],
    screens: [
      { label: 'Home card', on: [0], t: 20, spot: '.pulse-card', say: 'This is my Strava. The first thing I see is what’s happening near me tonight.', go: () => tourHome() },
      { label: 'Where are you starting?', on: [1, 2], t: 20, spot: '#modal .choice', say: 'Two taps sort the map for me. My pace already comes from my recent runs.', go: () => tourPersonalize() },
    ],
  },
  {
    eyebrow: 'Core action', title: 'A suggested first week',
    points: [
      ['Three picks, one of each kind', 'A social club run, a tempo workout and a meet'],
      ['Chosen for your pace', 'Each one shows the pace group and who’s going'],
      ['“Add 3 to my week”', 'First group run is tonight, not weeks from now'],
    ],
    screens: [
      { label: 'Your first week', on: [0, 1], t: 30, spot: '#modal .plan-tl', say: 'A club run, a workout and a meet, each picked for my pace, with who’s going.', go: () => tourWeek(false) },
      { label: 'Added to my week', on: [2], t: 15, spot: '#sheetPeek', say: 'One tap and my first group run is tonight. Most people who move take weeks to find one.', go: () => tourWeek(true) },
    ],
  },
  {
    eyebrow: 'The map', title: 'Everything near you on one map',
    points: [
      ['Strava’s heatmap', 'Every street lit by where runners actually go, with meets, tracks and clubs pinned by day'],
      ['Pace lens', 'Type the pace you want; groups, workouts and heats near it light up'],
      ['Tap a run', 'The real route draws in, with a ghost runner at your pace'],
    ],
    screens: [
      { label: 'Heatmap + this week', on: [0], t: 20, spot: '.days', say: 'Here’s my week on the map. Pick any day and see what’s on.', go: () => tourMap() },
      { label: 'Pace lens', on: [1], t: 15, spot: '#modal .modal-card', say: 'I can type the pace I want to run, and the map highlights what fits.', go: () => tourLens() },
      { label: 'Tap a run', on: [2], t: 20, spot: '#sheetSel', say: 'Tap a popular run and it draws the real route, with a ghost runner at my pace.', go: () => tourRoute() },
    ],
  },
  {
    eyebrow: 'Tracks', title: 'Track details before you go',
    points: [
      ['Is it open right now?', 'Open status confirmed from athletes’ GPS and surveys in real time, plus lanes in use'],
      ['Workout board', '“Join a workout, not a stranger”: posted reps you can join'],
      ['How busy it gets', 'Lanes in use by hour, access notes and hours'],
    ],
    screens: [
      { label: 'Open right now', on: [0], t: 25, spot: '.hero-sub', say: 'Open until 9, lanes in use and runners at my pace, confirmed from Strava GPS. Nobody else has this.', go: () => tourTrack(false) },
      { label: 'Workout board + busy hours', on: [1, 2], t: 20, spot: '.board', say: 'I can join a posted workout instead of a stranger, and see when the track gets busy.', go: () => tourTrack(true) },
    ],
  },
  {
    eyebrow: 'Meets', title: 'Meet details and seeding',
    points: [
      ['A predicted time', 'Strava turns a 5K best effort into predictions for other events'],
      ['A heat at your level', 'Seeded with and connected to runners in your range for customized challenge'],
      ['Friends in the field', 'See who’s going and which heat they’re in'],
    ],
    screens: [
      { label: 'Westside Mile Night', on: [0, 2], t: 25, spot: '.predict', say: 'Strava predicts my mile from my 5K, so I know which heat I’m in and who’s going.', go: () => tourMeet(false) },
      { label: 'My heat sheet', on: [1, 2], t: 15, spot: '.hs-row.you', say: 'I’m seeded with runners my speed, so I won’t be the slowest one there.', go: () => tourMeet(true) },
    ],
  },
  {
    eyebrow: 'Outcome', title: 'After the race',
    points: [
      ['Official result on your activity', 'Timed result stamped onto the Strava activity and shared'],
      ['You raced with', 'Follow the runners from your heat and see where they train'],
      ['What’s next', 'Seeded into the next meet; a series badge to finish'],
    ],
    screens: [
      { label: 'Official result', on: [0, 1], t: 20, spot: '.official', say: 'An official time on my Strava activity, and the runners I raced with to follow.', go: () => tourOutcome(false) },
      { label: 'What’s next', on: [2], t: 15, spot: () => tourSectionList('What’s next'), say: 'It seeds me into the next meet, so one race turns into a season.', go: () => tourOutcome(true) },
    ],
  },
  {
    eyebrow: 'Business', title: 'Organizers pay for reach',
    points: [
      ['Who found the meet', 'Registrations, runners who came through Pulse and first-time racers'],
      ['Balanced heats', 'Seeded from predicted times, so every heat is a real race'],
      ['Featured listings', 'Organizers pay to reach runners whose times fit their heats'],
    ],
    screens: [
      { label: 'Organizer view', on: [0, 1, 2], t: 25, spot: '.stat-grid', say: 'This is the supply side. Organizers see who found them on Pulse, and pay to feature their meet.', go: () => tourOrganizer() },
    ],
  },
];

// Extras: one tap each, for Q&A or if there's time left
const TOUR_EXTRAS = [
  {
    label: 'Record a run', eyebrow: 'Extra · Record', title: 'Record works for real',
    points: [['Real GPS', 'Records on your phone, filtering out bad signal, with splits and pace'], ['Simulate mode', 'Indoors, a run plays back along a real route']],
    spot: '#recCtrls', say: 'Record uses real GPS on a phone. Indoors, simulate mode plays a run back.', go: () => tourRecord(),
  },
  {
    label: 'Zoom to me', eyebrow: 'Extra · Map', title: 'Your neighborhood in one tap',
    points: [['Tap your blue dot', 'The map flies to about a mile around you'], ['What’s close', 'It counts the runs within a mile']],
    spot: '.me-hit', say: 'Tap my dot and it zooms to what’s within a mile of me.', go: () => tourZoomMe(),
  },
  {
    label: 'Groups tab', eyebrow: 'Extra · Groups', title: 'Your week, challenges and clubs',
    points: [['Your week', 'Your plans, plus the best option for each open day at your pace'], ['Challenges and clubs', 'Sponsored challenges and every club near you with its pace groups']],
    spot: '#screen-groups .tabs2', say: 'Groups keeps my week, challenges and clubs in one place.', go: () => tourGroups(),
  },
  {
    label: 'Your own account', eyebrow: 'Extra · Accounts', title: 'Anyone can try it as themselves',
    points: [['Create an account', 'Name, photo, home base and a 5K time'], ['Predictions from your 5K', 'Your pace and predicted times set the whole map']],
    spot: () => $('#screen-you [data-action="acct-signup"], #screen-you [data-action="acct-edit"]'), say: 'Anyone can make their own account, and the map re-sorts around their pace.', go: () => tourAccount(),
  },
];

const TOUR_FLAT = TOUR.flatMap((sec, i) => sec.screens.map((_, s) => [i, s]));
const TOUR_TOTAL = TOUR.reduce((a, sec) => a + sec.screens.reduce((b, sc) => b + sc.t, 0), 0);
const TOUR_KEY = 'pulse-tour', TOUR_T0 = 'pulse-tour-t0', TOUR_CLOCK = '18:20';
let tourAt = null;   // [section, screen] or ['x', extraIndex]
let tourSpotTimer = null;

const mmss = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const tourPinned = () => new URLSearchParams(location.search).has('time');
const ssGet = k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
const ssSet = (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) { /* private mode */ } };

/* ---- driving the app to each screen ---- */
function tourReset() {
  closeModal(); closeAllPages();
  $('#toast').classList.remove('show'); // a toast from the last screen shouldn't carry over
  if (U.sel && map) deselect();
  if (REC.st && REC.st !== 'idle') recReset();
}
function tourReady() { S.personalized = true; if (!S.background) S.background = 'hs'; if (!S.want) S.want = 'all'; }
function tourPage() { const top = U.stack[U.stack.length - 1]; return top && $('.page', top); }
function tourSectionList(title) {
  const page = tourPage(); if (!page) return null;
  const h = [...page.querySelectorAll('.section-title')].find(e => e.textContent.trim().startsWith(title));
  return h && h.closest('.section') && $('.list', h.closest('.section'));
}
function tourScrollTo(title) {
  const page = tourPage(); if (!page) return;
  const h = [...page.querySelectorAll('.section-title')].find(e => e.textContent.trim().startsWith(title));
  if (h) page.scrollTo({ top: page.scrollTop + h.getBoundingClientRect().top - page.getBoundingClientRect().top - 72, behavior: 'smooth' });
}
function tourMapReady(fn) { if (U.tab !== 'maps') setTab('maps'); setTimeout(fn, map ? 60 : 350); }

function tourHome() { tourReset(); setTab('home'); $('#screen-home').scrollTo({ top: 0, behavior: 'smooth' }); }
function tourPersonalize() { tourReset(); S.personalized = false; save(); setTab('maps'); } // the map opens the sheet
function tourWeek(added) {
  tourReset(); tourReady();
  S.plans = []; S.regs = {}; S.results = []; S.day = 0; S.part = 'all'; save();
  setTab('maps'); setSheet('peek'); homeView(true);
  if (added) { U.week = buildWeek(); addWeek(); } else setTimeout(planWeekModal, 250);
}
function tourEnsureWeek() { if (!S.plans.length) { U.week = buildWeek(); addWeek(); } }
function tourMap() {
  tourReset(); tourReady(); S.day = 0; S.part = 'all'; S.layer = 'all'; save();
  tourMapReady(() => { tourEnsureWeek(); deselect(); setSheet('peek'); homeView(true); updateMap(); });
}
function tourLens() { tourMap(); setTimeout(lensModal, 450); }
function tourRoute() { tourReset(); tourReady(); save(); tourMapReady(() => select('r1')); }
function tourTrack(board) {
  tourReset(); tourReady(); save();
  if (U.tab !== 'maps') setTab('maps');
  trackPage(byId('t2'));
  if (board) setTimeout(() => tourScrollTo('Workout board'), 350);
}
function tourEnsureMeet() {
  const m = byId('m1');
  if (!S.regs.m1) { S.regs.m1 = defaultEvents(m); addPlan({ id: 'meet-m1', kind: 'meet', ref: 'm1', when: m.when.toISOString(), title: m.name, sub: S.regs.m1.join(' + '), lat: m.lat, lng: m.lng }); }
  S.regs = { m1: S.regs.m1, ...S.regs }; // the result loop picks this meet first
  S.results = S.results.filter(r => r.meetId !== 'm1');
  save();
  return m;
}
function tourMeet(sheet) {
  tourReset(); tourReady();
  const m = tourEnsureMeet();
  if (U.tab !== 'maps') setTab('maps');
  meetPage(m);
  if (sheet) setTimeout(() => ticketPage(m, false), 300);
}
function tourOutcome(next) {
  tourReset(); tourReady(); tourEnsureMeet();
  fastForward();
  if (next) setTimeout(() => tourScrollTo('What’s next'), 400);
}
function tourOrganizer() { tourReset(); tourReady(); save(); organizerPage(byId('m1')); }
function tourRecord() { tourReset(); tourReady(); save(); setTab('workout'); setTimeout(() => ACTIONS['rec-sim'](), 500); }
function tourZoomMe() { tourReset(); tourReady(); save(); tourMapReady(() => { deselect(); setSheet('peek'); homeView(false); setTimeout(focusMe, 250); }); }
function tourGroups() { tourReset(); U.groupsTab = 'plans'; $('#screen-groups').scrollTop = 0; setTab('groups'); }
function tourAccount() {
  tourReset(); setTab('you');
  setTimeout(() => {
    const scr = $('#screen-you'), b = $('[data-action="acct-signup"], [data-action="acct-edit"]', scr);
    if (b) scr.scrollTop += b.getBoundingClientRect().top - scr.getBoundingClientRect().top - scr.clientHeight / 2 + b.offsetHeight / 2;
  }, 150);
}

/* ---- spotlight: a pulsing outline on the part of the phone being discussed ---- */
function tourSpot(target) {
  clearInterval(tourSpotTimer);
  $$('.tour-spot').forEach(e => e.classList.remove('tour-spot'));
  if (!target) return;
  // keep it on for a few seconds: screens that re-render (the map after it zooms) would otherwise drop it
  let tries = 0;
  tourSpotTimer = setInterval(() => {
    if (++tries > 24) return clearInterval(tourSpotTimer);
    if ($('#device .tour-spot')) return;
    const el = typeof target === 'function' ? target() : $(target, $('#device'));
    if (el) el.classList.add('tour-spot');
  }, 150);
}

/* ---- going to a screen ---- */
function tourGo(i, s, start = false) {
  // the deck's screenshots are at 6:20 PM on the demo runner: pin both first (one quick reload)
  if (!tourPinned() || !ACCT.cur) {
    ssSet(TOUR_KEY, JSON.stringify({ at: [i, s], start }));
    if (!ACCT.cur) { try { localStorage.setItem('pulse-current', 'demo'); } catch (e) { /* ignore */ } }
    const q = new URLSearchParams(location.search); q.set('time', TOUR_CLOCK);
    // always a real reload: assigning the same URL (e.g. ?time=18:20#home again) would do nothing
    history.replaceState(null, '', `${location.pathname}?${q}#home`);
    location.reload();
    return;
  }
  if (start) { showIntro(false); showOutro(false); ssSet(TOUR_END, null); resetDemo(); $('#toast').classList.remove('show'); ssSet(TOUR_T0, String(Date.now())); }
  tourAt = [i, s];
  tourBusyUntil = Date.now() + 1200; // let the screen settle before the panel follows the app again
  tourGoAt = Date.now();             // the tour chose this screen: don't second-guess it until you act yourself
  const sc = i === 'x' ? TOUR_EXTRAS[s] : TOUR[i].screens[s];
  sc.go();
  // only the "Added to my week" screen should read as section 2; other steps add a week behind the scenes
  if (!(i === 1 && s === 1)) setTimeout(() => { U.justAddedWeek = false; }, 900);
  tourSpot(sc.spot);
  renderTour();
}
function tourStep(d) {
  if (!ssGet(TOUR_T0)) return tourGo(0, 0, true);
  const k = tourAt && tourAt[0] !== 'x' ? TOUR_FLAT.findIndex(([a, b]) => a === tourAt[0] && b === tourAt[1]) : -1;
  if (k === 0 && d < 0) return showIntro(true); // back from the first screen: the title slide
  if (k === TOUR_FLAT.length - 1 && d > 0) return showOutro(true); // Done: the closing slide
  const n = Math.max(0, Math.min(TOUR_FLAT.length - 1, k + d));
  if (n !== k) tourGo(...TOUR_FLAT[n]);
}

/* ---- title slide ---- */
const introOn = () => { const el = $('#intro'); return !!el && !el.hidden; };
const outroOn = () => { const el = $('#outro'); return !!el && !el.hidden; };
const TOUR_END = 'pulse-tour-end';
// Done on the last screen: the closing slide, with the timer stopped at the demo's length
function showOutro(on) {
  const el = $('#outro'); if (!el) return;
  if (on) {
    const t0 = +ssGet(TOUR_T0);
    if (t0 && !ssGet(TOUR_END)) ssSet(TOUR_END, String(Date.now()));
    const end = +ssGet(TOUR_END);
    $('#outroTime').textContent = `${t0 && end ? `Live demo: ${mmss((end - t0) / 1000)} · ` : ''}Student concept for the Product Space case competition. Not affiliated with or endorsed by Strava. Demo uses sample data.`;
    el.classList.remove('out'); el.hidden = false;
    if (typeof drawHomeHeat === 'function') drawHomeHeat([...MEETS, ...CLUBS].filter(x => x.lat), $('#outroHeat'), true);
  } else if (!el.hidden) {
    el.classList.add('out'); setTimeout(() => { el.hidden = true; el.classList.remove('out'); }, 340);
  }
  renderTour();
}
function showIntro(on) {
  const el = $('#intro'); if (!el) return;
  if (on) {
    el.classList.remove('out'); el.hidden = false;
    if (typeof drawHomeHeat === 'function') drawHomeHeat([...MEETS, ...CLUBS].filter(x => x.lat), $('#introHeat'), true);
  } else if (!el.hidden) {
    el.classList.add('out'); setTimeout(() => { el.hidden = true; el.classList.remove('out'); }, 340);
  }
}

/* ---- the two side panels ---- */
function tourTimerHtml() {
  const t0 = +ssGet(TOUR_T0);
  if (!t0) return '';
  const end = +ssGet(TOUR_END);
  const el = ((end || Date.now()) - t0) / 1000;
  if (end) return `<span class="tt-time">${mmss(el)}</span><span class="tt-of">of ${mmss(TOUR_TOTAL)}</span><span class="tt-ok">done</span>`;
  const k = tourAt && tourAt[0] !== 'x' ? TOUR_FLAT.findIndex(([a, b]) => a === tourAt[0] && b === tourAt[1]) : -1;
  let plan = 0; for (let j = 0; j < k; j++) { const [a, b] = TOUR_FLAT[j]; plan += TOUR[a].screens[b].t; }
  const diff = k >= 0 ? el - plan : 0, over = el > TOUR_TOTAL;
  const status = k < 0 ? '' : Math.abs(diff) < 15 ? '<span class="tt-ok">on pace</span>' : diff > 0 ? `<span class="tt-late">${mmss(diff)} behind</span>` : `<span class="tt-ok">${mmss(-diff)} ahead</span>`;
  return `<span class="tt-time ${over ? 'over' : ''}">${mmss(el)}</span><span class="tt-of">of ${mmss(TOUR_TOTAL)}</span>${status}`;
}
function renderTour() {
  const left = $('#tourSteps'), right = $('#tourNotes');
  if (!left || !right) return;
  const started = !!ssGet(TOUR_T0);
  const [ci, cs] = tourAt || [-1, -1];
  const k = ci !== 'x' && ci >= 0 ? TOUR_FLAT.findIndex(([a, b]) => a === ci && b === cs) : -1;
  left.innerHTML = `
    ${started ? `<div class="t-timer" id="tourTimer">${tourTimerHtml()}</div>
      <div class="t-progress" aria-hidden="true">${TOUR_FLAT.map((_, j) => `<i class="${j < k ? 'done' : j === k ? 'on' : ''}"></i>`).join('')}</div>`
    : `<button class="t-start" data-action="tour-start"><b>Start the ${Math.round(TOUR_TOTAL / 60)}-minute demo</b><span>Resets the demo and sets the clock to 6:20 PM, like the deck</span></button>`}
    <div class="t-list">${TOUR.map((sec, i) => `
      <div class="t-sec ${i === ci ? 'on' : ''}">
        <button class="t-main" data-action="tour" data-i="${i}" data-s="0" aria-current="${i === ci ? 'step' : 'false'}">
          <span class="t-num">${i + 1}</span><span class="t-txt"><small>${esc(sec.eyebrow)}</small><b>${esc(sec.title)}</b></span>
          <span class="t-dur">${mmss(sec.screens.reduce((a, sc) => a + sc.t, 0))}</span>
        </button>
        ${sec.screens.length > 1 ? `<div class="t-screens">${sec.screens.map((sc, s) => `<button class="t-scr ${i === ci && s === cs ? 'on' : ''}" data-action="tour" data-i="${i}" data-s="${s}">${String.fromCharCode(97 + s)}. ${esc(sc.label)}</button>`).join('')}</div>` : ''}
      </div>`).join('')}</div>
    <div class="t-nav"><button class="p-btn" data-action="tour-prev" ${k <= 0 ? 'disabled' : ''}><span>Back</span><kbd>←</kbd></button><button class="p-btn primary" data-action="tour-next"><span>${!started ? 'Start' : k === TOUR_FLAT.length - 1 ? 'Done' : 'Next'}</span><kbd>→</kbd></button></div>
    <div class="t-extras"><div class="t-extras-k">Extras for Q&amp;A</div><div class="t-chips">${TOUR_EXTRAS.map((x, j) => `<button class="t-chip ${ci === 'x' && cs === j ? 'on' : ''}" data-action="tour" data-i="x" data-s="${j}">${esc(x.label)}</button>`).join('')}</div></div>
    <p class="t-clock">${tourPinned() ? `Clock set to ${esc(new URLSearchParams(location.search).get('time'))} like the deck · <a href="${location.pathname}#home">use real time</a>` : 'A clicker works too: Page Down for next, Page Up for back.'}</p>`;

  if (ci === -1) {
    right.innerHTML = `<div class="n-eyebrow">Live demo · ${mmss(TOUR_TOTAL)}</div><h2 class="n-title">A first week in a new city</h2>
      <p class="n-lead">One press per screen. Each one jumps the phone to the right place and shows the points to make here.</p>
      <ol class="n-plan">${TOUR.map(sec => `<li><span>${esc(sec.title)}</span><span>${mmss(sec.screens.reduce((a, sc) => a + sc.t, 0))}</span></li>`).join('')}</ol>
      <p class="n-hint">Press <kbd>→</kbd> or a clicker to start.</p>`;
    return;
  }
  const extra = ci === 'x';
  const sec = extra ? TOUR_EXTRAS[cs] : TOUR[ci], sc = extra ? TOUR_EXTRAS[cs] : sec.screens[cs];
  const on = extra ? sec.points.map((_, j) => j) : sc.on;
  right.innerHTML = `<div class="n-eyebrow">${esc(sec.eyebrow)}</div><h2 class="n-title">${esc(sec.title)}</h2>
    <ol class="n-points">${sec.points.map(([t, d], j) => `<li class="${on.includes(j) ? 'on' : ''}"><span class="n-num">${j + 1}</span><div><b>${esc(t)}</b><p>${esc(d)}</p></div></li>`).join('')}</ol>
    <div class="n-say"><small>Say</small>${esc(sc.say)}</div>
    <div class="n-pos">${extra ? 'Extra' : `Screen ${k + 1} of ${TOUR_FLAT.length} · about ${sc.t}s here`}${!extra && k < TOUR_FLAT.length - 1 ? ` · next: ${esc(TOUR[TOUR_FLAT[k + 1][0]].screens[TOUR_FLAT[k + 1][1]].label)}` : ''}</div>`;
}

const TOUR_ACTIONS = {
  tour: el => tourGo(el.dataset.i === 'x' ? 'x' : +el.dataset.i, +el.dataset.s),
  'tour-start': () => tourGo(0, 0, true),
  'tour-next': () => tourStep(1),
  'tour-prev': () => tourStep(-1),
  'intro-start': () => { showIntro(false); showOutro(false); tourGo(0, 0, true); },
  'outro-close': () => { showOutro(false); ssSet(TOUR_END, null); renderTour(); },
  'intro-close': () => showIntro(false),
  'intro-show': () => showIntro(true),
};

function initShot() {
  // ?shot=2.1 opens section 3, screen b; ?shot=x.0 opens the first extra. No panels, no outline.
  const [a, b] = SHOT.split('.');
  const sc = a === 'x' ? TOUR_EXTRAS[+b] : TOUR[+a] && TOUR[+a].screens[+b || 0];
  if (!sc) return;
  resetDemo();
  setTimeout(() => { sc.go(); document.documentElement.dataset.shotReady = '1'; }, 300);
}

function initTour() {
  if (typeof SHOT !== 'undefined' && SHOT) return initShot();
  if (!$('#tourSteps')) return;
  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input, textarea, [contenteditable]')) return;
    if (e.metaKey || e.ctrlKey || e.altKey || window.innerWidth < 1080) return;
    if (outroOn()) {
      if (['Escape', 'ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); TOUR_ACTIONS['outro-close'](); }
      if (['ArrowRight', 'PageDown', ' '].includes(e.key)) e.preventDefault(); // the end: nothing further
      return;
    }
    if (introOn()) {
      if (['ArrowRight', 'PageDown', 'Enter', ' '].includes(e.key)) { e.preventDefault(); e.stopImmediatePropagation(); TOUR_ACTIONS['intro-start'](); }
      if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); showIntro(false); }
      return;
    }
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); tourStep(1); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); tourStep(-1); }
  });
  setInterval(() => { const t = $('#tourTimer'); if (t) t.innerHTML = tourTimerHtml(); }, 1000);
  // warm up the photos so screens appear instantly
  if (typeof PHOTOS !== 'undefined') Object.values(PHOTOS).forEach(p => { const im = new Image(); im.src = p.src; });
  // pick up the step that asked for the 6:20 PM clock / demo runner
  let resume = null;
  try { resume = JSON.parse(ssGet(TOUR_KEY) || 'null'); } catch (e) { /* ignore */ }
  ssSet(TOUR_KEY, null);
  if (resume && resume.start) { resetDemo(); ssSet(TOUR_END, null); ssSet(TOUR_T0, String(Date.now())); }
  renderTour();
  // laptops open on the title slide until the demo starts
  if (window.innerWidth >= 1080 && !ssGet(TOUR_T0) && !(resume && resume.at)) showIntro(true);
  if (resume && Array.isArray(resume.at)) setTimeout(() => tourGo(resume.at[0], resume.at[1]), resume.start ? 700 : 450);
}

/* ---- follow the app: when you tap around the phone yourself, the panels show the matching section ---- */
let tourBusyUntil = 0, tourGoAt = 0, tourActAt = 0;
function tourWatchInput() {
  // you acted on the phone yourself: a tap, a scroll, or an app shortcut (F, O, Esc, 1–7)
  const act = () => { tourActAt = Date.now(); };
  ['pointerdown', 'wheel', 'touchstart'].forEach(t => document.addEventListener(t, e => { if (e.target.closest && e.target.closest('#device')) act(); }, { capture: true, passive: true }));
  document.addEventListener('keydown', e => {
    if (['ArrowRight', 'ArrowLeft', 'PageDown', 'PageUp'].includes(e.key) || introOn() || outroOn()) return; // tour keys
    act();
  }, true);
}
function tourTagPages() {
  // label each page as it opens so we know which section it belongs to
  const tag = (name, kind) => {
    const orig = window[name];
    if (typeof orig !== 'function') return;
    window[name] = function (...args) {
      const r = orig.apply(this, args);
      const top = U.stack[U.stack.length - 1];
      if (top && !top.dataset.kind) top.dataset.kind = kind;
      return r;
    };
  };
  [['trackPage', 'track'], ['meetPage', 'meet'], ['ticketPage', 'ticket'], ['whatsNextPage', 'result'],
   ['organizerPage', 'org'], ['clubPage', 'club'], ['partnerPage', 'partner'], ['activityPage', 'activity']].forEach(([n, k]) => tag(n, k));
  const add = window.addWeek;
  window.addWeek = function (...args) { const r = add.apply(this, args); U.justAddedWeek = true; return r; };
  // tapping your blue dot zooms in (or back out if you're already close): remember which
  const fm = window.focusMe;
  window.focusMe = function (...args) { const zoomingIn = !map || map.getZoom() < 14.5; const r = fm.apply(this, args); U.nearMe = zoomingIn; return r; };
  // any later tap (or scroll on the map) means you've moved on from "Added to my week" / "Zoom to me"
  document.addEventListener('click', e => { if (e.target.closest('#device')) { U.justAddedWeek = false; U.nearMe = false; } }, true);
  document.addEventListener('wheel', e => { if (e.target.closest('#map')) U.nearMe = false; }, { capture: true, passive: true });
}
function tourDetect() {
  if (introOn() || outroOn()) return null;
  const modal = $('#modal');
  if (!modal.hidden) {
    const h = (($('h3', modal) || {}).textContent || '').trim();
    if (/starting from|want this week/i.test(h)) return [0, 1];
    if (/first week/i.test(h)) return [1, 0];
    if (/^your pace/i.test(h)) return [2, 1];
    if (/pre-register/i.test(h)) return [4, 0];
    return null; // other popups (inbox, accounts…) don't move the panel
  }
  const top = U.stack[U.stack.length - 1];
  if (top) {
    const page = $('.page', top), kind = top.dataset.kind;
    const inView = title => {
      const h = [...page.querySelectorAll('.section-title')].find(e => e.textContent.trim().startsWith(title));
      return !!h && h.getBoundingClientRect().top < page.getBoundingClientRect().top + page.clientHeight * 0.6;
    };
    if (kind === 'track') return inView('Workout board') || inView('How busy') ? [3, 1] : [3, 0];
    if (kind === 'meet') return [4, 0];
    if (kind === 'ticket') return [4, 1];
    if (kind === 'result') return inView('What’s next') ? [5, 1] : [5, 0];
    if (kind === 'org') return [6, 0];
    return null; // club, partner and activity pages aren't demo sections
  }
  if (U.tab === 'home') return [0, 0];
  if (U.tab === 'workout') return ['x', 0];
  if (U.tab === 'groups') return ['x', 2];
  if (U.tab === 'you') return ['x', 3];
  if (U.tab === 'maps') {
    const it = U.sel && byId(U.sel);
    if (it) return it.type === 'route' ? [2, 2] : (it.type === 'track' || it.type === 'session') ? [3, 0] : it.type === 'meet' ? [4, 0] : [2, 0];
    if (U.justAddedWeek) return [1, 1];
    if (U.nearMe) return ['x', 1];
    return [2, 0];
  }
  return null;
}
function tourSync() {
  if (document.hidden || Date.now() < tourBusyUntil || tourActAt <= tourGoAt) return;
  const d = tourDetect();
  if (!d || (tourAt && tourAt[0] === d[0] && tourAt[1] === d[1])) return;
  tourAt = d;
  tourSpot(null); // the outline belonged to the screen you left
  renderTour();
}

Object.assign(ACTIONS, TOUR_ACTIONS);
if (typeof SHOT === 'undefined' || !SHOT) { tourTagPages(); tourWatchInput(); setInterval(tourSync, 350); }
initTour();

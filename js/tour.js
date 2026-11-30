/* ------------------------------------------------------------------
   Guided demo (desktop presenter view)
   Left: one button per pitch-deck section, each with its two screens.
   Clicking drives the phone to that exact screen. Right: the slide's
   talking points, with the ones for the current screen highlighted.
   ←/→ step through every screen in order.
------------------------------------------------------------------- */

const TOUR = [
  {
    key: 'personalize', eyebrow: 'Trigger + personalize', title: 'Two questions to personalize the map',
    points: [
      ['Daily card', 'The feed leads with tonight’s runs, tracks and friends going'],
      ['Where are you starting?', 'Ex-track, casual or beginner: one map, three starting points'],
      ['Personalized pace', 'Option to get it adjusted to recent runs or manually added'],
    ],
    screens: [
      { label: 'Home card', on: [0], say: 'This is my Strava. The first thing I see is what’s happening near me tonight.', go: () => tourHome() },
      { label: 'Where are you starting?', on: [1, 2], say: 'Two taps sort the map for me. My pace already comes from my recent runs.', go: () => tourPersonalize() },
    ],
  },
  {
    key: 'week', eyebrow: 'Core action', title: 'A suggested first week',
    points: [
      ['Three picks, one of each kind', 'A social club run, a tempo workout and a meet'],
      ['Chosen for your pace', 'Each one shows the pace group and who’s going'],
      ['“Add 3 to my week”', 'First group run is tonight, not weeks from now'],
    ],
    screens: [
      { label: 'Your first week', on: [0, 1], say: 'A club run, a workout and a meet, each picked for my pace, with who’s going.', go: () => tourWeek(false) },
      { label: 'Added to my week', on: [2], say: 'One tap and my first group run is tonight. Most people who move take weeks to find one.', go: () => tourWeek(true) },
    ],
  },
  {
    key: 'tracks', eyebrow: 'Tracks', title: 'Track details before you go',
    points: [
      ['Is it open right now?', 'Open status confirmed from athletes’ GPS and surveys in real time, plus lanes in use'],
      ['Workout board', '“Join a workout, not a stranger”: posted reps you can join'],
      ['How busy it gets', 'Lanes in use by hour, access notes and hours'],
    ],
    screens: [
      { label: 'Open right now', on: [0], say: 'Open until 9, lanes in use and runners at my pace, confirmed from Strava GPS. Nobody else has this.', go: () => tourTrack(false) },
      { label: 'Workout board + busy hours', on: [1, 2], say: 'I can join a posted workout instead of a stranger, and see when the track gets busy.', go: () => tourTrack(true) },
    ],
  },
  {
    key: 'meets', eyebrow: 'Meets', title: 'Meet details and seeding',
    points: [
      ['A predicted time', 'Strava turns a 5K best effort into predictions for other events'],
      ['A heat at your level', 'Seeded with and connected to runners in your range for customized challenge'],
      ['Friends in the field', 'See who’s going and which heat they’re in'],
    ],
    screens: [
      { label: 'Westside Mile Night', on: [0, 2], say: 'Strava predicts my mile from my 5K, so I know which heat I’m in and who’s going.', go: () => tourMeet(false) },
      { label: 'My heat sheet', on: [1, 2], say: 'I’m seeded with runners my speed, so I won’t be the slowest one there.', go: () => tourMeet(true) },
    ],
  },
  {
    key: 'outcome', eyebrow: 'Outcome', title: 'After the race',
    points: [
      ['Official result on your activity', 'Timed result stamped onto the Strava activity and shared'],
      ['You raced with', 'Follow the runners from your heat and see where they train'],
      ['What’s next', 'Seeded into the next meet; a series badge to finish'],
    ],
    screens: [
      { label: 'Official result', on: [0, 1], say: 'An official time on my Strava activity, and the runners I raced with to follow.', go: () => tourOutcome(false) },
      { label: 'What’s next', on: [2], say: 'It seeds me into the next meet, so one race turns into a season.', go: () => tourOutcome(true) },
    ],
  },
];
const TOUR_FLAT = TOUR.flatMap((sec, i) => sec.screens.map((_, s) => [i, s]));
const TOUR_KEY = 'pulse-tour';
const TOUR_CLOCK = '18:20';
let tourAt = null; // [section, screen]

/* ---- driving the app to each screen ---- */
function tourReset() { closeModal(); closeAllPages(); }
function tourReady() { S.personalized = true; if (!S.background) S.background = 'hs'; if (!S.want) S.want = 'all'; }
function tourScrollTo(title) {
  const top = U.stack[U.stack.length - 1]; if (!top) return;
  const page = $('.page', top);
  const h = [...page.querySelectorAll('.section-title')].find(e => e.textContent.trim().startsWith(title));
  if (h) page.scrollTo({ top: page.scrollTop + h.getBoundingClientRect().top - page.getBoundingClientRect().top - 72, behavior: 'smooth' });
}
function tourHome() {
  tourReset(); setTab('home'); $('#screen-home').scrollTo({ top: 0, behavior: 'smooth' });
}
function tourPersonalize() {
  tourReset(); S.personalized = false; save(); setTab('maps'); // the map opens the personalize sheet
}
function tourWeek(added) {
  tourReset(); tourReady();
  S.plans = []; S.regs = {}; S.results = []; S.day = 0; S.part = 'all'; save();
  setTab('maps'); setSheet('peek'); homeView(true);
  if (added) { U.week = buildWeek(); addWeek(); } else setTimeout(planWeekModal, 250);
}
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

/* ---- going to a screen (pins the deck's 6:20 PM clock and the demo runner first) ---- */
function tourGo(i, s) {
  const pinned = new URLSearchParams(location.search).has('time');
  if (!pinned || !ACCT.cur) {
    try { sessionStorage.setItem(TOUR_KEY, JSON.stringify([i, s])); } catch (e) { /* private mode: just reload */ }
    if (!ACCT.cur) { try { localStorage.setItem('pulse-current', 'demo'); } catch (e) { /* ignore */ } }
    const q = new URLSearchParams(location.search); if (!pinned) q.set('time', TOUR_CLOCK);
    location.href = `${location.pathname}?${q}#home`;
    return;
  }
  tourAt = [i, s];
  TOUR[i].screens[s].go();
  renderTour();
}
function tourStep(d) {
  const k = tourAt ? TOUR_FLAT.findIndex(([a, b]) => a === tourAt[0] && b === tourAt[1]) : -1;
  const n = Math.max(0, Math.min(TOUR_FLAT.length - 1, k + d));
  if (n !== k) tourGo(...TOUR_FLAT[n]);
}

/* ---- the two side panels ---- */
function renderTour() {
  const left = $('#tourSteps'), right = $('#tourNotes');
  if (!left || !right) return;
  const [ci, cs] = tourAt || [-1, -1];
  const pinned = new URLSearchParams(location.search).get('time');
  left.innerHTML = TOUR.map((sec, i) => `
    <div class="t-sec ${i === ci ? 'on' : ''}">
      <button class="t-main" data-action="tour" data-i="${i}" data-s="0" aria-current="${i === ci ? 'step' : 'false'}">
        <span class="t-num">${i + 1}</span><span class="t-txt"><small>${esc(sec.eyebrow)}</small><b>${esc(sec.title)}</b></span>
      </button>
      <div class="t-screens">${sec.screens.map((sc, s) => `<button class="t-scr ${i === ci && s === cs ? 'on' : ''}" data-action="tour" data-i="${i}" data-s="${s}">${String.fromCharCode(97 + s)}. ${esc(sc.label)}</button>`).join('')}</div>
    </div>`).join('') + `
    <div class="t-nav"><button class="p-btn" data-action="tour-prev" ${ci < 0 ? 'disabled' : ''}><span>Back</span><kbd>←</kbd></button><button class="p-btn" data-action="tour-next"><span>${ci < 0 ? 'Start' : 'Next'}</span><kbd>→</kbd></button></div>
    <p class="t-clock">${pinned ? `Clock pinned to ${esc(pinned)}, like the deck · <a href="${location.pathname}#home">use real time</a>` : 'The guided demo runs at 6:20 PM, like the deck.'}</p>`;
  if (ci < 0) {
    right.innerHTML = `<div class="n-eyebrow">Live demo</div><h2 class="n-title">A first week in a new city</h2>
      <p class="n-lead">Pick a section on the left, or press <kbd>→</kbd>. The phone jumps to that screen and the points to make show up here.</p>`;
    return;
  }
  const sec = TOUR[ci], sc = sec.screens[cs];
  right.innerHTML = `<div class="n-eyebrow">${esc(sec.eyebrow)}</div><h2 class="n-title">${esc(sec.title)}</h2>
    <ol class="n-points">${sec.points.map(([t, d], k) => `<li class="${sc.on.includes(k) ? 'on' : ''}"><span class="n-num">${k + 1}</span><div><b>${esc(t)}</b><p>${esc(d)}</p></div></li>`).join('')}</ol>
    <div class="n-say"><small>Say</small>${esc(sc.say)}</div>
    <div class="n-pos">Screen ${TOUR_FLAT.findIndex(([a, b]) => a === ci && b === cs) + 1} of ${TOUR_FLAT.length}</div>`;
}

const TOUR_ACTIONS = {
  tour: el => tourGo(+el.dataset.i, +el.dataset.s),
  'tour-next': () => tourStep(1),
  'tour-prev': () => tourStep(-1),
};

function initTour() {
  if (!$('#tourSteps')) return;
  renderTour();
  document.addEventListener('keydown', e => {
    if (e.target.closest && e.target.closest('input, textarea, [contenteditable]')) return;
    if (e.metaKey || e.ctrlKey || e.altKey || window.innerWidth < 1080) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); tourStep(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); tourStep(-1); }
  });
  // resume the step that asked for the 6:20 PM clock / demo runner
  let resume = null;
  try { resume = JSON.parse(sessionStorage.getItem(TOUR_KEY) || 'null'); sessionStorage.removeItem(TOUR_KEY); } catch (e) { /* ignore */ }
  if (Array.isArray(resume) && TOUR[resume[0]]) setTimeout(() => tourGo(resume[0], resume[1] || 0), 500);
}

Object.assign(ACTIONS, TOUR_ACTIONS);
initTour();

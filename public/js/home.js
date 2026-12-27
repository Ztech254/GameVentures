import { $, $$, api, esc, money, fmtDate, icon, CATEGORIES, VEHICLES, vehicle, ridePill, cardHTML, heartBtn,
  interestedText, mountLayout, setupReveal, openAuth, state, PLACES, NAIROBI, placeFor, daysUntil, isPast, motionOK, burst } from './app.js';

// ------------------------------------------------ jungle scene
// Leaves lean with the pointer. The canvas holds fireflies and butterflies,
// and loose leaves that fly past as you scroll through the opening.
if (motionOK()) {
  const stage = $('#stage'), hero = stage.parentElement, cv = $('#fireflies'), g = cv.getContext('2d');
  // Looking around: the view glides towards the mouse, and wanders by itself when the mouse rests.
  const look = { x: 0, y: 0, tx: 0, ty: 0, moved: -1e4, last: 0 };
  if (matchMedia('(pointer: fine)').matches) addEventListener('pointermove', e => {   // whole window, so the header counts too
    look.tx = (.5 - e.clientX / innerWidth) * 2; look.ty = (.5 - e.clientY / innerHeight) * 2; look.moved = performance.now();
  });
  const lookAround = (ms, t) => {
    const idle = ms - look.moved > 4000;
    const tx = idle ? Math.sin(t * .3) * .45 : look.tx, ty = idle ? Math.sin(t * .23 + 1) * .4 : look.ty, ease = 1 - Math.exp(-Math.min(.1, (ms - look.last) / 1000) * (idle ? .8 : 4.5));
    look.last = ms;
    look.x += (tx - look.x) * ease; look.y += (ty - look.y) * ease;
    stage.style.setProperty('--mx', look.x.toFixed(4)); stage.style.setProperty('--my', look.y.toFixed(4));
  };
  const at = { x: -999, y: -999 };   // pointer position: fireflies gather to it, butterflies dodge it
  stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect(); at.x = e.clientX - r.left; at.y = e.clientY - r.top; });
  stage.addEventListener('pointerleave', () => { at.x = at.y = -999; });
  stage.addEventListener('click', e => { if (!e.target.closest('a, button, input, select, label')) burst(e.clientX, e.clientY); });
  // Eased nudge towards (+) or away from (-) the pointer, kept on the creature so it settles smoothly
  const nudge = (f, x, y, reach, pull) => {
    const dx = at.x - x, dy = at.y - y, d = Math.hypot(dx, dy) || 1, k = d < reach ? (1 - d / reach) * pull : 0;
    f.nx = (f.nx || 0) + (dx / d * k - (f.nx || 0)) * .06; f.ny = (f.ny || 0) + (dy / d * k - (f.ny || 0)) * .06;
    return [x + f.nx, y + f.ny];
  };
  const small = innerWidth < 760, rnd = (a, b) => a + Math.random() * (b - a), many = (n, f) => Array.from({ length: n }, f);
  const flies = many(small ? 18 : 42, () => ({ x: rnd(0, 1), y: rnd(0, 1), r: rnd(1, 3), p: rnd(0, 6.3), s: rnd(.3, 1) }));
  const flutter = many(small ? 4 : 9, (_, i) => ({ x: rnd(0, 1), y: rnd(.15, .85), r: rnd(7, 13), p: rnd(0, 6.3), s: rnd(.5, 1), c: ['#ff8a1f', '#ffd23f', '#f4f7ff', '#ff6b2c', '#5ac8e8'][i % 5] }));
  const loose = many(small ? 22 : 46, (_, i) => ({ a: rnd(0, 6.3), d: rnd(.12, .5), z: rnd(.5, 2.4), p: rnd(0, 6.3), spin: rnd(-5, 5), c: ['#3c9152', '#5a9e45', '#206338', '#8bcb84', '#154f30'][i % 5] }));
  let raf = 0, W, H;
  const fit = () => { const k = Math.min(devicePixelRatio, 1.5); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * k; cv.height = H * k; g.setTransform(k, 0, 0, k, 0, 0); };
  const dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const drift = (f, t) => [((f.x + Math.sin(t * .13 * f.s + f.p) * .06 + 1) % 1) * W, (((f.y - t * .012 * f.s) % 1 + 1) % 1) * H];
  const draw = ms => {
    const t = ms / 1000, night = document.documentElement.dataset.theme === 'dark';
    const run = hero.offsetHeight - innerHeight, walk = run > 50 ? Math.min(1, Math.max(0, scrollY / run / .5)) : 0;   // the leaves are behind you by halfway
    lookAround(ms, t);
    g.clearRect(0, 0, W, H);
    // Creatures stay in the jungle: gone before the words on page two appear
    const near = run > 50 ? 1 - Math.min(1, Math.max(0, (scrollY / run - .26) / .1)) : 1;
    g.globalAlpha = near;
    if (near > 0) {
    for (const f of flies) {
      const [x, y] = nudge(f, ...drift(f, t), 260, 110), a = .5 + .5 * Math.sin(t * 1.6 * f.s + f.p);
      dot(x, y, f.r * 5, `rgb(255 214 110 / ${a * .18})`); dot(x, y, f.r, `rgb(255 236 170 / ${a})`);
    }
    if (!night) for (const f of flutter) {   // butterflies sleep at night
      const [x, y] = nudge(f, ((f.x + t * .012 * f.s) % 1.1 - .05) * W, (f.y + Math.sin(t * .9 * f.s + f.p) * .05) * H, 170, -150), open = .25 + .75 * Math.abs(Math.sin(t * 7 * f.s + f.p));
      g.save(); g.translate(x, y); g.rotate(.35 + Math.sin(t * f.s + f.p) * .3); g.fillStyle = f.c;
      for (const q of [-1, 1]) {
        g.beginPath(); g.ellipse(q * f.r * .55 * open, -f.r * .3, f.r * .6 * open, f.r * .6, q * .5, 0, 7); g.fill();
        g.beginPath(); g.ellipse(q * f.r * .42 * open, f.r * .4, f.r * .42 * open, f.r * .42, 0, 0, 7); g.fill();
      }
      g.fillStyle = '#16201a'; g.beginPath(); g.ellipse(0, 0, f.r * .1, f.r * .65, 0, 0, 7); g.fill(); g.restore();
    }
    }
    g.globalAlpha = 1;
    // Loose leaves: fixed points in space that the camera passes as walk goes 0 → 1, so scrolling back rewinds them
    if (walk > .02 && walk < .98) for (const l of loose) {
      const z = l.z - walk * 2.6;
      if (z < .1 || z > 1.7) continue;
      const far = l.d * Math.max(W, H) * .5 / z, x = W / 2 + Math.cos(l.a) * far, y = H / 2 + Math.sin(l.a) * far, s = Math.min(130, 15 / z);
      if (x < -s * 2 || x > W + s * 2 || y < -s * 2 || y > H + s * 2) continue;
      g.save(); g.globalAlpha = Math.min(1, (1.7 - z) * 2, walk * 12); g.translate(x, y); g.rotate(l.p + walk * l.spin + Math.sin(t + l.p) * .2); g.scale(1, .55 + .45 * Math.sin(t * .8 + l.p + walk * 8));
      g.fillStyle = l.c; if (night) g.globalAlpha *= .6; g.beginPath(); g.moveTo(-s, 0); g.quadraticCurveTo(0, -s * .8, s, 0); g.quadraticCurveTo(0, s * .8, -s, 0); g.fill();
      g.strokeStyle = 'rgb(255 255 255 / .3)'; g.lineWidth = Math.max(1, s * .04); g.beginPath(); g.moveTo(-s * 1.2, 0); g.lineTo(s * .85, 0); g.stroke(); g.restore();
    }
    raf = requestAnimationFrame(draw);
  };
  fit(); new ResizeObserver(fit).observe(cv);
  new IntersectionObserver(es => { cancelAnimationFrame(raf); if (es.at(-1).isIntersecting) raf = requestAnimationFrame(draw); }).observe(stage);
}

await mountLayout();

const params = new URLSearchParams(location.search);
let category = params.get('category') || 'all';
let q = params.get('q') || '';
$('#q').value = q; $('#cat').value = category;

// ------------------------------------------------ category tiles + filter chips
$('#cat-grid').innerHTML = Object.entries(CATEGORIES).map(([k, c]) =>
  `<button class="cat reveal" style="--g:${c.g}" data-cat="${k}"><span class="ico" aria-hidden="true">${c.ico}</span><strong>${esc(c.label)}</strong><span class="cat-n">Explore trips</span></button>`).join('');
$('#filters').innerHTML = [['all', { label: 'All adventures', ico: '🧭' }], ...Object.entries(CATEGORIES)].map(([k, c]) =>
  `<button class="chip" data-filter="${k}" aria-pressed="${k === category}">${c.ico} ${esc(c.label)}</button>`).join('');

function setCategory(k, scroll) {
  category = k; $('#cat').value = k;
  $$('[data-filter]').forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === k));
  loadTrips(!scroll);
  if (scroll) $('#trips').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
$('#filters').addEventListener('click', e => { const b = e.target.closest('[data-filter]'); if (b) setCategory(b.dataset.filter); });
$('#cat-grid').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) setCategory(b.dataset.cat, true); });
$('#search').addEventListener('submit', e => {
  e.preventDefault(); q = $('#q').value.trim(); setCategory($('#cat').value, true);
});
function searchPlace(text) {
  q = text; $('#q').value = text; setCategory('all', true);
}
// "Popular" links in the hero search without a page reload
$('.hero-quick').addEventListener('click', e => {
  const a = e.target.closest('a[href*="q="]');
  if (!a) return;
  e.preventDefault(); searchPlace(new URL(a.href).searchParams.get('q'));
});

// ------------------------------------------------ trip grid
let loadSeq = 0;
async function loadTrips(animate = false) {
  const seq = ++loadSeq;
  const grid = $('#grid');
  const url = new URL('/api/tours', location.origin);
  if (category !== 'all') url.searchParams.set('category', category);
  if (q) url.searchParams.set('q', q);
  const qs = new URLSearchParams({ ...(category !== 'all' && { category }), ...(q && { q }) }).toString();
  history.replaceState(null, '', `${qs ? '?' + qs : location.pathname}${location.hash}`);
  try {
    const trips = await api(url.pathname + url.search);
    if (seq !== loadSeq) return;   // a newer filter was picked while this one loaded
    trips.sort((a, b) => isPast(a) - isPast(b));   // departed trips go last
    const html = trips.length ? trips.map(cardHTML).join('')
      : `<div class="empty" style="grid-column:1/-1"><h3>No trips found 🏕️</h3><p>Try another adventure type or search term. New trips drop every week!</p></div>`;
    $('#trips-sub').textContent = q ? `Showing results for “${q}”` : 'Every trip includes transport from Nairobi, expert guides and memories you\'ll brag about.';
    const render = () => { grid.innerHTML = html; grid.scrollLeft = 0; };
    if (animate && document.startViewTransition && motionOK()) {
      // Cards that stay glide to their new spot; the rest fade in or out
      const settle = () => $$('.card', grid).forEach(c => { c.classList.add('in', 'still'); c.style.viewTransitionName = `trip-${c.dataset.trip}`; });
      settle();
      const vt = document.startViewTransition(() => { render(); settle(); });
      vt.finished.finally(() => $$('.card', grid).forEach(c => c.style.viewTransitionName = ''));
    } else { render(); setupReveal(grid); }
  } catch { grid.innerHTML = '<div class="empty" style="grid-column:1/-1">Could not load trips. Please refresh.</div>'; }
}

// ------------------------------------------------ category photos + counts, taken from the trips themselves
function renderCategories(all, upcoming) {
  const used = new Set();
  $$('#cat-grid .cat').forEach(el => {
    const own = [...upcoming, ...all].filter(t => t.category === el.dataset.cat && t.image);
    const src = (own.find(t => !used.has(t.image)) || own[0])?.image;
    const n = upcoming.filter(t => t.category === el.dataset.cat).length;
    if (src) { used.add(src); el.insertAdjacentHTML('afterbegin', `<img src="${esc(src)}" alt="" loading="lazy" decoding="async">`); }
    $('.cat-n', el).textContent = n ? `${n} upcoming trip${n > 1 ? 's' : ''}` : 'New dates soon';
  });
}

// ------------------------------------------------ the trail on page two: real upcoming trips, nearest first
function renderJourney(upcoming) {
  const seen = new Set(), stops = [];
  for (const t of upcoming) {
    const p = placeFor(t);
    if (p && t.slots_left > 0 && !seen.has(p.key)) { seen.add(p.key); stops.push({ t, p }); }
  }
  stops.sort((a, b) => a.p.km - b.p.km);
  if (stops.length > 4) stops.splice(1, stops.length - 4);   // keep the nearest, then the far ones
  const road = $('#journey .j-done'), len = road.getTotalLength();
  $('#journey').hidden = !stops.length;
  $('#journey .j-car').innerHTML = `<g transform="scale(.62) translate(-85 -86)">${VEHICLES.landcruiser.svg.replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g>`;
  $('#stops').innerHTML = stops.map(({ t, p }, i) => {
    const at = (i + 1) / stops.length, pt = road.getPointAtLength(len * at);
    return `<li style="--at:${at.toFixed(3)};left:${(pt.x / 12).toFixed(2)}%;top:${(pt.y / 3.6).toFixed(2)}%"><a href="/tour?id=${t.id}">
      <img src="${esc(t.image)}" alt=""><b>${esc(p.name)}</b><small>${esc(p.hrs)}${/day/.test(p.hrs) ? '' : 'h'} drive · ${money(t.price)}</small></a></li>`;
  }).join('');
}

// ------------------------------------------------ spotlight ad card
async function loadSpotlight() {
  const all = await api('/api/tours');
  const upcoming = all.filter(t => !isPast(t));
  renderCategories(all, upcoming);
  renderExplore(upcoming);
  renderJourney(upcoming);
  const later = upcoming.filter(x => daysUntil(x.start_date) > 0 && x.slots_left > 0);
  $('#surprise').hidden = !later.length;
  $('#surprise').onclick = e => {
    const pick = later[Math.floor(Math.random() * later.length)], r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.textContent = `🎲 ${pick.title}`;
    burst(r.left + r.width / 2, r.top, 22);
    setTimeout(() => location.href = `/tour?id=${pick.id}`, motionOK() ? 900 : 0);
  };
  const t = later.find(x => x.featured) || later[0];
  if (!t) { $('#spotlight').hidden = true; return; }
  const pct = Math.min(100, Math.round(t.slots_booked / t.slots_total * 100));
  const v = vehicle(t.transport);
  const alt = /(\d[\d,]{2,}\s?m)/.exec(t.tagline || '')?.[1];
  $('#spotlight-card').innerHTML = `<article class="spotlight reveal">
    <div class="spotlight-media">
      <img src="${esc(t.image)}" alt="${esc(t.title)}" loading="lazy">
      <div class="spotlight-badges"><span class="badge badge-hot">🔥 Featured</span><span class="badge badge-glass">${esc(CATEGORIES[t.category]?.label || t.category)}</span>${t.difficulty ? `<span class="badge badge-glass">${esc(t.difficulty)}</span>` : ''}</div>
      ${t.gallery?.length > 1 ? `<div class="thumbs-strip" aria-hidden="true">${t.gallery.slice(1, 3).map(g => `<img src="${esc(g)}" alt="" loading="lazy">`).join('')}<span>${t.gallery.length} 📷</span></div>` : ''}
      ${alt ? `<div class="spotlight-alt"><small>Summit</small>${esc(alt)}</div>` : ''}
    </div>
    <div class="spotlight-body">
      <span class="where">${icon.pin}${esc(t.location)} · ${fmtDate(t.start_date)}</span>
      <h3><a href="/tour?id=${t.id}">${esc(t.title)}</a></h3>
      <p class="tagline">${esc(t.tagline || '')}</p>
      <ul class="activity-chips" aria-label="Activities">${t.activities.slice(0, 6).map(a => `<li>${esc(a.replace(/^\d{1,2}:\d{2}\s?[AP]M\s?-\s?/i, ''))}</li>`).join('')}</ul>
      ${v ? `<div>${ridePill(t)}<p class="small" style="color:rgb(255 255 255/.6);margin:.5em 0 0">${esc(t.transport_note || v.blurb)}</p></div>` : ''}
      <div class="countdown" aria-label="Time until departure"><div><strong data-cd="d">0</strong><span>Days</span></div><div><strong data-cd="h">0</strong><span>Hrs</span></div><div><strong data-cd="m">0</strong><span>Min</span></div><div><strong data-cd="s">0</strong><span>Sec</span></div></div>
      <div class="slots-meter"><div class="row"><span data-interest-count="${t.id}">${interestedText(t.interested_count)}</span><strong>${t.slots_left} of ${t.slots_total} slots left</strong></div>
        <div class="meter"><i style="width:${pct}%"></i></div></div>
      <div class="spotlight-foot">
        <div class="price">${money(t.price)} <small>/ person</small></div>
        <div class="actions">${heartBtn(t)}<a class="btn btn-ghost" href="/tour?id=${t.id}">Full details & photos</a><a class="btn" href="/tour?id=${t.id}#book">Book my slot →</a></div>
      </div>
    </div></article>`;
  setupReveal($('#spotlight'));
  const target = new Date(t.start_date + 'T05:00:00').getTime();
  const tick = () => {
    let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const vals = { d: Math.floor(s / 86400), h: Math.floor(s % 86400 / 3600), m: Math.floor(s % 3600 / 60), s: s % 60 };
    $$('[data-cd]').forEach(el => {
      const v = String(vals[el.dataset.cd]).padStart(2, '0');
      if (el.textContent === v) return;
      el.textContent = v;
      if (motionOK()) el.animate([{ translate: '0 -35%', opacity: 0 }, { translate: '0 0', opacity: 1 }], { duration: 260, easing: 'ease-out' });
    });
  };
  tick(); setInterval(tick, 1000);
}

// ------------------------------------------------ explore map
// Simple equirectangular projection of Kenya into a 440x510 box.
const px = (lat, lon) => [+((lon - 33.6) * 50).toFixed(1), +((5.3 - lat) * 50).toFixed(1)];
const poly = pts => 'M' + pts.map(([la, lo]) => px(la, lo).join(' ')).join('L') + 'Z';
const KENYA = [[5, 35.3], [4.4, 36.05], [4.45, 37], [3.65, 38.1], [3.55, 39.05], [3.5, 39.6], [3.95, 41.15], [3.95, 41.88],
  [2.8, 41], [-0.85, 41], [-1.68, 41.56], [-2, 41.2], [-2.3, 40.85], [-2.55, 40.3], [-3.2, 40.12], [-3.65, 39.85], [-4.05, 39.68],
  [-4.68, 39.2], [-3.05, 37.7], [-1, 34.07], [-0.35, 34.1], [0.25, 33.95], [0.6, 34.1], [1, 34.5], [1.3, 34.8], [1.9, 35],
  [2.5, 34.9], [3.5, 34.4], [4.62, 34]];
const TURKANA = [[4.6, 36.05], [4.2, 36.3], [3.5, 36.25], [2.9, 36.55], [2.4, 36.65], [2.6, 36.45], [3.3, 36], [4, 35.95]];

function renderExplore(trips) {
  const byPlace = new Map();
  for (const t of trips) {
    const p = placeFor(t);
    if (p) (byPlace.get(p.key) || byPlace.set(p.key, []).get(p.key)).push(t);
  }
  const [nx, ny] = px(NAIROBI.lat, NAIROBI.lon);
  const open = PLACES.filter(p => byPlace.has(p.key));
  const radar = PLACES.filter(p => !byPlace.has(p.key));

  const route = p => {
    const [x, y] = px(p.lat, p.lon);
    const mx = (nx + x) / 2, my = (ny + y) / 2, len = Math.hypot(x - nx, y - ny);
    const bend = Math.min(40, len * .25);   // bow each road a little so they read as roads, not rays
    const cx = mx - (y - ny) / len * bend, cy = my + (x - nx) / len * bend;
    return `<path class="route" data-key="${p.key}" pathLength="100" d="M${nx} ${ny}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x} ${y}"/>`;
  };
  // Nearby pins share one label so the Rift Valley cluster stays readable.
  const groups = [];
  for (const p of open) {
    const [x, y] = px(p.lat, p.lon);
    const g = groups.find(g => Math.hypot(g.x - x, g.y - y) < 22);
    g ? g.items.push(p) : groups.push({ x, y, items: [p] });
  }
  const label = g => {
    const left = g.x < nx || g.x > 330;     // west of Nairobi, or near the coast edge → label on the left
    const area = g.items.find(p => p.area)?.area;
    const text = g.items.length > 1 ? (area ? `${area} area · ${g.items.length}` : `${g.items[0].name} +${g.items.length - 1}`) : g.items[0].name;
    return `<text class="pin-label" x="${g.x + (left ? -12 : 12)}" y="${g.y + 4}" text-anchor="${left ? 'end' : 'start'}">${esc(text)}</text>`;
  };

  $('#kenya-map').insertAdjacentHTML('beforeend', `
    <defs><radialGradient id="land-g" cx="40%" cy="45%" r="70%"><stop offset="0" stop-color="#244a35"/><stop offset="1" stop-color="#152c20"/></radialGradient></defs>
    <path class="land" d="${poly(KENYA)}"/>
    <circle class="water" cx="${px(-1, 32.9)[0]}" cy="${px(-1, 32.9)[1]}" r="58"/>
    <ellipse class="water" cx="${px(-0.32, 34.55)[0]}" cy="${px(-0.32, 34.55)[1]}" rx="16" ry="5"/>
    <path class="water" d="${poly(TURKANA)}"/>
    <text class="water-label" x="${px(-0.2, 33.7)[0]}" y="${px(-1.9, 33.7)[1]}">L. Victoria</text>
    <text class="water-label ocean" x="338" y="430">Indian Ocean</text>
    ${radar.map(p => { const [x, y] = px(p.lat, p.lon); return `<g class="pin pin-radar"><circle cx="${x}" cy="${y}" r="4"/><text x="${x + 9}" y="${y + 4}">${esc(p.name)}</text></g>`; }).join('')}
    <g class="routes">${open.map(route).join('')}</g>
    ${open.map(p => { const [x, y] = px(p.lat, p.lon); return `<a href="#trips" class="pin pin-trip" data-key="${p.key}" aria-label="${esc(p.name)}: ${byPlace.get(p.key).length} trips"><circle class="pulse" cx="${x}" cy="${y}" r="7"/><circle cx="${x}" cy="${y}" r="7"/></a>`; }).join('')}
    ${groups.map(label).join('')}
    <g class="hub"><circle cx="${nx}" cy="${ny}" r="10"/><circle cx="${nx}" cy="${ny}" r="4" fill="#0b1510"/><text x="${nx + 14}" y="${ny + 20}">Nairobi · start</text></g>`);

  $('#dest-list').innerHTML = open.sort((a, b) => a.km - b.km).map(p => {
    const list = byPlace.get(p.key).sort((a, b) => a.start_date.localeCompare(b.start_date));
    const next = list[0], from = Math.min(...list.map(t => t.price));
    return `<li><button type="button" class="dest" data-key="${p.key}" data-q="${esc(p.name)}">
      <span class="dest-dist"><strong>${esc(p.hrs)}${/day/.test(p.hrs) ? '' : 'h'}</strong><small>${p.km} km</small></span>
      <span class="dest-main"><strong>${esc(p.name)}</strong><small>${list.length} trip${list.length > 1 ? 's' : ''} · next ${fmtDate(next.start_date, { day: 'numeric', month: 'short' })}</small></span>
      <span class="dest-price"><small>from</small>${money(from)}</span></button></li>`;
  }).join('') + (radar.length ? `<li class="radar"><span class="small">On our radar next:</span> ${radar.map(p => `<span class="radar-chip">${esc(p.name)}</span>`).join('')}</li>` : '');

  // Highlight a place, and send a marker down its road from Nairobi
  let current = null, trip;
  const highlight = (key = null) => {
    if (key === current) return;
    current = key;
    $$('#explore [data-key]').forEach(el => el.classList.toggle('hl', el.dataset.key === key));
    trip?.cancel(); $('.traveller')?.remove();
    const road = key && $(`.route[data-key="${key}"]`);
    if (!road || !motionOK()) return;
    $('.routes').insertAdjacentHTML('beforeend', '<circle class="traveller" r="5"/>');
    const dot = $('.traveller');
    dot.style.offsetPath = `path("${road.getAttribute('d')}")`;
    trip = dot.animate([{ offsetDistance: '0%' }, { offsetDistance: '100%' }], { duration: 1500, easing: 'ease-in-out', iterations: Infinity });
  };
  const pick = key => { const p = PLACES.find(x => x.key === key); if (p) searchPlace(p.name); };
  $('#explore').addEventListener('pointerover', e => highlight(e.target.closest('[data-key]')?.dataset.key));
  $('#explore').addEventListener('focusin', e => highlight(e.target.closest('[data-key]')?.dataset.key));
  $('#explore').addEventListener('pointerleave', () => highlight(null));
  $('#explore').addEventListener('click', e => {
    const el = e.target.closest('.dest, .pin-trip');
    if (el) { e.preventDefault(); pick(el.dataset.key); }
  });
}

// ------------------------------------------------ convoy
$$('[data-icon]').forEach(el => el.innerHTML = icon[el.dataset.icon] || '');
const convoyOrder = [['landcruiser', 'Lead'], ['safarivan'], ['landcruiser'], ['bus'], ['shuttle'], ['landcruiser', 'Sweep']];
const train = convoyOrder.map(([k, tag]) => `<div class="cv">${tag ? `<span class="cv-tag">${tag}</span>` : ''}${VEHICLES[k].svg}</div>`).join('');
$('#convoy-train').innerHTML = `<div class="cv-set">${train}</div><div class="cv-set" aria-hidden="true">${train}</div>`;
$('#crew-wa').href = 'https://wa.me/254700000000?text=' + encodeURIComponent(
  "Hi GameVentures! I'd like to plan a group trip / private convoy.\nGroup size: \nWhere to: \nDates: ");

// Tap a vehicle and it honks
$('#convoy-train').addEventListener('click', e => {
  const car = e.target.closest('.cv');
  if (!car || $('.beep', car)) return;
  car.insertAdjacentHTML('beforeend', `<span class="beep">${['Beep beep!', 'Twende!', 'Hop in!', 'Safari njema!'][Math.floor(Math.random() * 4)]}</span>`);
  if (motionOK()) car.animate([{ transform: 'none' }, { transform: 'translateY(-22px) rotate(-4deg)', offset: .35 }, { transform: 'translateY(0) rotate(2deg)', offset: .7 }, { transform: 'none' }], { duration: 520, easing: 'ease-out' });
  setTimeout(() => $('.beep', car)?.remove(), 1400);
});

// ------------------------------------------------ fleet
$('#fleet-grid').innerHTML = Object.values(VEHICLES).map(v => `<article class="vehicle reveal">
  <div class="art">${v.svg}</div><h3>${esc(v.name)}</h3><p>${esc(v.blurb)}</p>
  <ul>${v.perks.map(p => `<li>${esc(p)}</li>`).join('')}</ul></article>`).join('');

$('#cta-join').addEventListener('click', e => {
  e.preventDefault();
  if (state.me) location.href = '/account'; else openAuth('register');
});
if (state.me) $('#cta-join').textContent = 'Go to my trips';

await Promise.all([loadSpotlight(), loadTrips()]);
setupReveal();
// Content above the target loads late, so re-apply a deep link like /#explore once it's in place.
if (location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();

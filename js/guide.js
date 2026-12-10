// Guided meditation: a calm, card-by-card guide. Ānāpānasati first; the other meditations will follow the same shape.
import { $, esc } from './core.js';
import { sheet, closeSheet } from './ui.js';

// Line drawings for each card. Gold strokes on a soft glow; nothing figurative beyond a simple seated outline.
const V = {
  posture: `<svg viewBox="0 0 200 200" class="g-line"><circle cx="100" cy="50" r="13"/><path d="M100 64v52"/><path d="M78 80c6-6 14-9 22-9s16 3 22 9"/><path d="M78 80l-6 34c-1 6 4 10 10 10h36c6 0 11-4 10-10l-6-34"/><path d="M46 150c14-14 34-22 54-22s40 8 54 22"/><path d="M40 156h120"/><path d="M84 124c5 4 10 6 16 6s11-2 16-6"/><path class="g-pulse" d="M100 30v-12"/></svg>`,
  hands: `<svg viewBox="0 0 200 200" class="g-line"><path d="M44 112c10 22 32 34 56 34s46-12 56-34"/><path d="M58 108c10 16 26 24 42 24s32-8 42-24"/><path d="M84 106c4-10 10-14 16-14s12 4 16 14"/><circle class="g-glow" cx="100" cy="92" r="3.5"/><path d="M40 160h120" opacity=".5"/></svg>`,
  point: `<svg viewBox="0 0 200 200"><defs><radialGradient id="gp" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#f3d697" stop-opacity=".9"/><stop offset="1" stop-color="#f3d697" stop-opacity="0"/></radialGradient></defs><circle class="g-breathe" cx="100" cy="100" r="46" fill="url(#gp)" opacity=".35"/><circle cx="100" cy="100" r="5" fill="#c9a35a"/><circle cx="100" cy="100" r="22" fill="none" stroke="#c9a35a" stroke-width="1" opacity=".5"/></svg>`,
  nostrils: `<svg viewBox="0 0 200 200" class="g-line"><path d="M100 46c-2 26-10 46-24 62 8 10 16 14 24 14s16-4 24-14c-14-16-22-36-24-62z" opacity=".55"/><circle class="g-alt a" cx="86" cy="112" r="6"/><circle class="g-alt b" cx="114" cy="112" r="6"/><path class="g-flow a" d="M86 124v36"/><path class="g-flow b" d="M114 124v36"/></svg>`,
  observe: `<svg viewBox="0 0 200 200"><circle class="g-ring" cx="100" cy="100" r="60" fill="none" stroke="#c9a35a" stroke-width="1.4"/><circle cx="100" cy="100" r="60" fill="none" stroke="#c9a35a" stroke-width=".6" opacity=".3"/><circle cx="100" cy="100" r="4" fill="#c9a35a"/></svg>`,
  lengths: `<svg viewBox="0 0 200 200" class="g-line"><path class="g-draw l" d="M30 82c40-24 100-24 140 0"/><path class="g-draw s" d="M70 122c20-12 40-12 60 0"/></svg>`,
  arc: `<svg viewBox="0 0 200 200" class="g-line"><path d="M34 128c22-56 110-56 132 0" opacity=".45"/><circle class="g-seq s1" cx="34" cy="128" r="6"/><circle class="g-seq s2" cx="100" cy="86" r="6"/><circle class="g-seq s3" cx="166" cy="128" r="6"/><text x="34" y="156" class="g-cap">beginning</text><text x="100" y="72" class="g-cap">middle</text><text x="166" y="156" class="g-cap">end</text></svg>`,
  still: `<svg viewBox="0 0 200 200"><circle cx="100" cy="100" r="64" fill="none" stroke="#c9a35a" stroke-width=".8" opacity=".35"/><circle class="g-breathe" cx="100" cy="100" r="40" fill="none" stroke="#c9a35a" stroke-width="1.2" opacity=".6"/><circle cx="100" cy="100" r="5" fill="#c9a35a"/></svg>`,
  stages: `<svg viewBox="0 0 200 200">${Array.from({ length: 8 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 4, x = 100 + 62 * Math.cos(a), y = 100 + 62 * Math.sin(a); return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${4 + i * .9}" fill="#c9a35a" opacity="${(.3 + i * .09).toFixed(2)}"/>`; }).join('')}<circle cx="100" cy="100" r="5" fill="#c9a35a"/></svg>`,
  count: `<div class="g-count" aria-hidden="true"><div class="row in"><span>1</span><span>1</span><span>1</span></div><div class="row out"><span>1</span><span>1</span><span>1</span></div><div class="row next"><span>2</span><span>2</span><span>2</span></div><small>… up to ten</small></div>`,
  words: `<div class="g-words" aria-hidden="true"><span class="w1">āna</span><span class="w2">apāna</span></div>`,
  n1: `<svg viewBox="0 0 200 200"><defs><radialGradient id="gn1"><stop offset="0" stop-color="#fffaf0" stop-opacity=".85"/><stop offset="1" stop-color="#fffaf0" stop-opacity="0"/></radialGradient></defs><circle class="g-breathe" cx="100" cy="100" r="18" fill="url(#gn1)" opacity=".55"/><circle cx="100" cy="100" r="2.5" fill="#fffaf0" opacity=".8"/></svg>`,
  n2: `<svg viewBox="0 0 200 200"><defs><radialGradient id="gn2"><stop offset="0" stop-color="#fffaf0"/><stop offset=".4" stop-color="#fffaf0" stop-opacity=".6"/><stop offset="1" stop-color="#fffaf0" stop-opacity="0"/></radialGradient></defs><circle class="g-breathe" cx="100" cy="100" r="44" fill="url(#gn2)"/><circle cx="100" cy="100" r="7" fill="#fff"/></svg>`,
  n3: `<svg viewBox="0 0 200 200"><defs><radialGradient id="gn3"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".55" stop-color="#fffaf0" stop-opacity=".45"/><stop offset="1" stop-color="#fffaf0" stop-opacity="0"/></radialGradient></defs><g class="g-cloud"><circle cx="84" cy="96" r="38" fill="url(#gn3)"/><circle cx="118" cy="92" r="34" fill="url(#gn3)"/><circle cx="102" cy="114" r="36" fill="url(#gn3)"/></g><circle cx="100" cy="100" r="9" fill="#fff"/></svg>`,
  one: `<svg viewBox="0 0 200 200"><defs><radialGradient id="go"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#f3d697" stop-opacity=".7"/><stop offset="1" stop-color="#f3d697" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="100" r="58" fill="url(#go)"/><circle cx="100" cy="100" r="76" fill="none" stroke="#c9a35a" stroke-width=".7" opacity=".45"/><circle cx="100" cy="100" r="10" fill="#fff"/></svg>`,
  teacher: `<svg viewBox="0 0 200 200" class="g-line"><path d="M100 60c-10 14-14 28-14 40s5 22 14 30c9-8 14-18 14-30s-4-26-14-40z"/><path d="M86 106c-14-6-28-6-40 2 6 16 22 26 40 26M114 106c14-6 28-6 40 2-6 16-22 26-40 26"/><path d="M60 150h80" opacity=".5"/></svg>`,
  jhana: `<svg viewBox="0 0 200 200"><defs><radialGradient id="gj"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#f3d697" stop-opacity=".75"/><stop offset="1" stop-color="#f3d697" stop-opacity="0"/></radialGradient></defs><circle class="g-breathe" cx="100" cy="100" r="62" fill="url(#gj)"/>${['vitakka', 'vicāra', 'pīti', 'sukha', 'ekaggatā'].map((w, i) => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5, x = 100 + 84 * Math.cos(a), y = 100 + 84 * Math.sin(a); return `<text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" class="g-cap j">${w}</text>`; }).join('')}<circle cx="100" cy="100" r="8" fill="#fff"/></svg>`,
  begin: `<svg viewBox="0 0 200 200" class="g-line"><circle cx="100" cy="100" r="58" opacity=".4"/><circle class="g-breathe" cx="100" cy="100" r="34"/><circle cx="100" cy="100" r="4" fill="#c9a35a" stroke="none"/></svg>`,
};

// The guidance, step by step, as taught. Wording tidied; the teaching left as given.
const ANAPANA = {
  name: 'Ānāpānasati',
  sub: 'Mindfulness of breathing',
  credit: 'As taught to the founder by his teachers in Sri Lanka.',
  parts: ['Prepare', 'Observe', 'Eight stages', 'Begin'],
  cards: [
    { p: 0, v: 'posture', t: 'Sit upright', body: ['Upper body straight; legs folded and wrapped beneath you. Sit so that the mind can be focused at will.', 'Ānāpānasati is practised in this posture alone.'], aside: 'Picture the Samādhi statue at the Mahāvihāra, Anuradhapura: so still that the slightest change in the wave of the breath (husma rälla) can be felt.' },
    { p: 0, v: 'hands', t: 'Rest the hands', body: ['The right hand rests on the left; the thumbs touch.', 'The body doesn\'t move, twitch or shake.'] },
    { p: 0, v: 'point', t: 'Find the point', body: ['Rest attention at the tip of the nose, just at its base, where the breath touches.', 'Not too hastily, not too slackly: steadily and firmly.'] },
    { p: 1, v: 'nostrils', t: 'Feel the breath', body: ['At first the breath is felt through both nostrils.', 'As practice deepens, it may pass through one, then alternate from one to the other. This happens by itself, and it is completely normal.'] },
    { p: 1, v: 'observe', t: 'Observe, don\'t steer', body: ['There is no forced breathing in, no holding, no forced breathing out.', 'You are an observer, not a puppeteer. The keenest observer.'] },
    { p: 1, v: 'lengths', t: 'Long and short', body: ['A long breath comes: notice it mindfully.', 'A short breath comes: notice it mindfully.', 'Don\'t name them in words.'] },
    { p: 1, v: 'arc', t: 'The whole breath', body: ['Notice the whole in-breath: its beginning, its middle and its end.', 'Then the whole out-breath: beginning, middle and end.', 'Still no words.'] },
    { p: 1, v: 'still', t: 'Stay at the point', body: ['Track every in-breath and out-breath, beginning to end, with attention only at the tip of the nose. Don\'t send awareness into the body; that only complicates things.', 'This asks for willpower, mindfulness and focus to an exceptional degree. Build it first as samatha bhāvanā.'] },
    { p: 2, v: 'stages', t: 'Eight stages', body: ['The more the breath is followed, the more the mind settles, and the breath itself grows subtler and subtler.', 'There are eight stages. Take every one of them, in order. Skip none.'] },
    { p: 2, n: 1, v: 'count', t: 'Counting', body: ['Count each breath at its beginning, middle and end. Breathing in: one, one, one. Breathing out: one, one, one. Then two, two, two, up to ten.', 'If the count slips, attention has wandered. Don\'t give up. Begin again from one.'] },
    { p: 2, n: 2, v: 'words', t: 'Āna, apāna', body: ['Now note the breath with a word: āna for breathing in, apāna for breathing out. Sati is awareness developed to a fine edge.', 'Other words familiar to you are fine, but not a phrase like "breathing in".'] },
    { p: 2, n: 3, v: 'n1', dark: 1, t: 'The first sign', pali: 'Parikamma nimitta', body: ['A faint white glow may appear at the tip of the nose. Take it as confirmation that the path is right. Don\'t be alarmed; it is normal.', 'Keep focusing. This isn\'t done to see lights or visions. It is done to focus the mind.'] },
    { p: 2, n: 4, v: 'n2', dark: 1, t: 'The sign grows', pali: 'Uggaha nimitta', body: ['The glow grows brighter at the point. When it develops into soft white clouds, this is called parikamma samādhi, a key stage on the way.', 'Don\'t stop here. Don\'t feel proud, and don\'t tell anyone. This journey is your own.'] },
    { p: 2, n: 5, v: 'n3', dark: 1, t: 'The counterpart sign', pali: 'Paṭibhāga nimitta', body: ['Glowing, glistening soft white clouds. Don\'t look for it or try to control it. Hold it with respect, and with resolve.', 'When it is held easily, this is called upacāra samādhi, access concentration.'], resolve: 'May the paṭibhāga nimitta stay with me for five minutes.', resolveNote: 'Then ten, fifteen, twenty.' },
    { p: 2, n: 6, v: 'one', dark: 1, t: 'One-pointedness', body: ['With the paṭibhāga nimitta, the mind comes to singularity.', 'Don\'t take this for a lasting samādhi. But it is close.'] },
    { p: 2, n: 7, v: 'teacher', t: 'Seek a teacher', key: 1, body: ['At this point it is essential to seek the guidance of an experienced teacher.', 'This samādhi doesn\'t last; it will quickly fade. That\'s alright. That is how it is.'] },
    { p: 2, n: 8, v: 'jhana', dark: 1, t: 'The first jhāna', body: ['As it comes and goes, give everything to holding it, with all the will you have. Extend it as long as you can.'], resolve: 'May the first jhāna, with vitakka, vicāra, pīti, sukha and ekaggatā, stay with me for five minutes.', resolveNote: 'Then ten, fifteen, twenty.' },
    { p: 3, v: 'begin', t: 'Begin', body: ['Sit, settle the body, and find the point.', 'Begin with counting. Each stage comes in its own time.'], last: 1 },
  ],
};
const GUIDES = { anapana: ANAPANA };
export const hasGuide = fam => !!GUIDES[fam];

const KEY = 'tp-guide-';
export function openGuide(fam, { onBegin } = {}) {
  const G = GUIDES[fam]; if (!G) return;
  let i = 0; try { i = Math.min(+localStorage.getItem(KEY + fam) || 0, G.cards.length - 1); } catch (_) {}
  const body = sheet(G.name, `<div class="guide">
    <div class="g-parts" role="tablist">${G.parts.map((p, k) => `<button type="button" role="tab" data-part="${k}"><span>${p}</span><i></i></button>`).join('')}</div>
    <div class="g-stage" id="g-stage" aria-live="polite"></div>
    <div class="g-foot"><button type="button" class="btn ghost" id="g-back">Back</button><button type="button" class="btn" id="g-next">Next</button></div>
  </div>`, { cls: 'guidesheet' });
  const pn = $('#sheet .pn');
  const render = (dir = 0) => {
    const c = G.cards[i], st = $('#g-stage');
    const inPart = G.cards.filter(x => x.p === c.p), pos = inPart.indexOf(c);
    st.className = 'g-stage' + (c.dark ? ' dark' : '') + (dir ? (dir > 0 ? ' fwd' : ' bwd') : '');
    st.innerHTML = `<div class="g-vis">${V[c.v] || ''}</div>
      <div class="g-text">
        <small>${c.n ? `Stage ${c.n} of 8` : inPart.filter(x => !x.n).length > 1 ? `${G.parts[c.p]} · ${pos + 1} of ${inPart.length}` : G.parts[c.p]}</small>
        <h3>${esc(c.t)}</h3>${c.pali ? `<em class="g-pali">${esc(c.pali)}</em>` : ''}
        ${c.body.map(x => `<p>${esc(x)}</p>`).join('')}
        ${c.resolve ? `<blockquote class="g-resolve"><span>A resolution, adhiṭṭhāna</span>“${esc(c.resolve)}”<small>${esc(c.resolveNote || '')}</small></blockquote>` : ''}
        ${c.aside ? `<p class="g-aside">${esc(c.aside)}</p>` : ''}
        ${c.key ? '<p class="g-key">The guide goes on, but this step is not one to take alone.</p>' : ''}
        ${c.last ? `<p class="g-credit">${esc(G.credit)}</p>` : ''}
      </div>`;
    void st.offsetWidth; st.classList.add('in');
    $$('.g-parts [data-part]').forEach(b => { const k = +b.dataset.part, n = G.cards.filter(x => x.p === k).length, done = G.cards.filter((x, j) => x.p === k && j <= i).length; b.classList.toggle('on', k === c.p); b.querySelector('i').style.setProperty('--f', (k < c.p ? 1 : k > c.p ? 0 : done / n).toFixed(3)); b.setAttribute('aria-selected', k === c.p); });
    $('#g-back').disabled = i === 0;
    $('#g-next').textContent = c.last ? 'Begin the sit' : i === G.cards.length - 2 ? 'Ready' : 'Next';
    pn.scrollTop = 0;
    try { localStorage.setItem(KEY + fam, c.last ? 0 : i); } catch (_) {}
  };
  const go = d => { const j = i + d; if (j < 0) return; if (j >= G.cards.length) { closeSheet(); onBegin && onBegin(); return; } i = j; render(d); };
  $('#g-next').onclick = () => go(1); $('#g-back').onclick = () => go(-1);
  body.querySelector('.g-parts').onclick = e => { const b = e.target.closest('[data-part]'); if (!b) return; const k = +b.dataset.part, j = G.cards.findIndex(x => x.p === k); if (j >= 0 && j !== i) { const d = Math.sign(j - i); i = j; render(d); } };
  // Swipe between cards.
  let sx = null, sy = 0;
  const stage = $('#g-stage');
  stage.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', e => { if (sx === null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1); }, { passive: true });
  const key = e => { if (!$('#sheet').classList.contains('on') || !$('.guide')) { document.removeEventListener('keydown', key); return; } if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1); };
  document.addEventListener('keydown', key);
  render();
}
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

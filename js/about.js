// About The Path, How to use it, and What's coming: inside the app, because once it's installed the web page is out of reach.
import { $ } from './core.js';
import { sheet, closeSheet } from './ui.js';

const sec = (h, body) => `<section class="ab-sec"><h3>${h}</h3>${body}</section>`;
const ul = a => `<ul>${a.map(x => `<li>${x}</li>`).join('')}</ul>`;

const ABOUT = `<div class="about prose">
  <p class="ab-lede">Lord Buddha's advice for everyday life, and a quiet place to live it.</p>
  ${sec('Giving, virtue and meditation', `<p>Lord Buddha taught lay people three grounds for making merit: dāna, sīla and bhāvanā (AN 8.36). The Path is built around them, and each part of it has one task.</p>
  <dl class="ab-map">
    <div><dt>Today</dt><dd>holds the day's practice: the precepts kept, the worship, the sit, the reading, the good deeds.</dd></div>
    <div><dt>The Book of Merit</dt><dd>remembers all of it, across the ten bases of merit, so that the mind can always return to the good that has been done.</dd></div>
    <div><dt>The Calendar</dt><dd>shows what is coming: Poya and uposatha days, and the week's practices.</dd></div>
    <div><dt>The Wall</dt><dd><i>coming</i> · a place to rejoice in one another's good deeds. Rejoicing is a merit of its own.</dd></div>
    <div><dt>The Library</dt><dd>is Lord Buddha's own words, unaltered, in Pāli, Sinhala and English.</dd></div>
  </dl>`)}
  ${sec('Every kindness counts', '<p>A good deed doesn\'t need a temple. Food for a hungry dog on the street, water for a bird, a hand to someone struggling with their bags, a gentle word to a tired stranger: each one belongs in the Book of Merit. Lord Buddha said that even pouring out the rinse-water of a bowl, wishing the small creatures in the pond to be fed, is a source of merit (AN 3.57). Above all, The Path is about being a good human being.</p>')}
  ${sec('A book of merit for everyone', `<p>As the Mahāvaṃsa tells it, King Duṭugemuṇu lay dying within sight of the great stūpa he had begun building, Ruwanwelisaya, and asked for his book of merits to be read to him: every gift and every act of service, one by one, so that his mind could rest on the good he had done before he passed.</p><p>The pin potha has been part of Sri Lankan Buddhist life ever since. The Path gives one to everyone, wherever they live, built around the real rhythm of Theravāda lay practice rather than a habit tracker dressed in Buddhist imagery.</p>`)}
  ${sec('What it will never be', ul([
    'No streaks, scores or leaderboards. Nothing wilts, and a precept that slips and is retaken still counts as kept.',
    'No astrology, yantras, charms or amulets. The Path holds to the Dhamma as found in the Tipiṭaka.',
    'No adverts, and no paywall on the Library, the Book of Merit, the scheduler or the calendar.',
    'No cut taken from donations to temples.',
  ]))}
  ${sec('Your data', '<p>Ticks, notes, photos and the schedule stay on this phone, or, once Google is connected, in a folder called <b>The Path</b> in your own Google Drive. The app can see only the files it creates there. A backup can be downloaded from Settings at any time.</p>')}
</div>`;

const HOWTO = `<div class="about prose">
  ${sec('Install it', ul([
    '<b>iPhone:</b> open the app in Safari, tap Share, then Add to Home Screen.',
    '<b>Android:</b> open it in Chrome, tap the ⋮ menu, then Add to Home screen or Install app.',
    'Installed, it opens like any other app and keeps its data safely. In a browser tab, a phone may clear it after some time away.',
  ]))}
  ${sec('Today', ul([
    'The day\'s practices, in order. Tap one to open it: its guidance, its tools and any notes. Tap the circle to mark it kept.',
    'Practices marked as anchored are the day\'s fixed points; the rest are flexible. Anything not kept simply closes at night.',
    'If a precept slips, open Pansil and tap the precept. Retaking it is recorded with it, and the day still counts.',
    'The gold <b>Good deed</b> button adds a gift, an act of service, a sermon heard, and files it under the right base of merit.',
    'The small floating lotus shows the week across the ten bases. In the evening, <b>Close the day</b> shares the merit with all beings.',
  ]))}
  ${sec('Meditation', ul([
    'Ānāpānasati has a guide, step by step: tap <b>Guided steps</b> on its practice, or open Tools. Guides for the other meditations are coming.',
    'The timer has temple bells and keeps the screen awake. The counter keeps rounds and running totals. Long chants open in a reader.',
  ]))}
  ${sec('The Book of Merit', ul([
    'The Wall: every day becomes a lotus. White for a day at Ruwanwelisaya, blue for another temple, gold for every other day. Tap one to look closer.',
    'Day, Gallery and Search hold the notes and photos. A whole year can be printed as a book.',
    'A sutta reference in a note, like MN 118 or Dhp 183, becomes a link into the Library.',
  ]))}
  ${sec('Practice, the Calendar and the Library', ul([
    '<b>Practice</b> is the quick guide to body, speech and mind, with the discourses behind each point.',
    '<b>Calendar</b> shows the weeks ahead, Poya days included.',
    '<b>Library:</b> read in English, Pāli, side by side, or in Buddha Jayanti Pāli and Sinhala. A gold reference opens the discourse; one marked ↗ opens on SuttaCentral until it joins the Library.',
  ]))}
  ${sec('Google', '<p>Google sync is open to beta testers for now. Without it everything stays on this phone; use <b>Download a backup</b> in Settings now and then.</p>')}
  <p class="row-actions"><button class="btn sm" data-ab="welcome">Show the welcome again</button></p>
</div>`;

const COMING = `<div class="about prose">
  <p class="ab-lede">Today it's personal practice. Next, it's the Theravāda world practising together. None of this is live yet.</p>
  ${sec('Meditations', ul([
    'A meditations tab, mapped like the Good deed sheet, with a guide for each: ānāpānasati, mettā, buddhānussati, maraṇasati, asubha and walking.',
    'Audio and video guidance from teachers, when the time is right.',
    'With consent, data from a fitness watch to show how a sit went, and guidance shaped by real research.',
  ]))}
  ${sec('Become a Buddhist, today', ul([
    'A free, guided path for anyone drawn to Lord Buddha\'s teaching, and for the children and partners of families abroad: short videos, then going for refuge and taking the five precepts, at a temple or at home.',
    'Then a gentle guide to living it, day by day, using the app\'s own practices, the Book of Merit and the Library.',
  ]))}
  ${sec('Ask the Sangha', ul([
    'A question from the Library or a note goes to verified monastics and bhikkhunīs around the world, and any of them can take it up.',
    'Several answers side by side, each with its teacher\'s tradition. The questions that matter most go to a weekly Dhamma talk.',
    'Simple factual questions can be answered first from the texts, with citations, and anything more goes straight to the Sangha.',
  ]))}
  ${sec('The Wall of good deeds', ul([
    'Good deeds shared by name, or as "a devotee", and answered with a Sādhu. Families and friends can share one deed together.',
    'Built as the opposite of the attention economy: no outrage, no comparison, no amounts, no rankings.',
    'Simple prompts keep posts about the deed. Dedicating merit to someone ill or departed has its own place. Light moderation keeps it calm.',
  ]))}
  ${sec('The sacred sites', ul([
    'Quiet views of Ruwanwelisaya, Sri Maha Bodhi, the Dalada Maligawa and the Solosmasthāna, with the trustees\' blessing.',
    'Offerings placed by vetted sellers, confirmed with a tagged photo and video in the devotee\'s name.',
    'Pilgrim stays, transport and guides, in both directions.',
  ]))}
  ${sec('Also coming', ul([
    'A recorder for reflections, recitations and bana, straight into the Book of Merit.',
    'Notes and questions from the Library, kept with their passages.',
    'The whole Tipiṭaka, mapped, so any sermon or note links to its place in the canon.',
    'English, Sinhala, Tamil and Thai chosen at install, and more Theravāda languages after.',
    'Live bana with live translation, and collective pūjās for Vesak and Kathina.',
    '"Read my book of merit to me": the good deeds read back, for an elder, someone unwell, or the end of a day.',
    'The App Store and Google Play.',
  ]))}
  <p class="row-actions"><a class="btn sm" href="preview/#next" target="_blank" rel="noopener">See the designs</a></p>
</div>`;

const WELCOME = [
  { h: 'Welcome to The Path', p: 'Lord Buddha\'s advice for everyday life, and a quiet place to live it.' },
  { h: 'Practise', p: 'Today holds the day: the precepts, worship, meditation and reading. Tap a practice to open it; tap its circle when it\'s kept.' },
  { h: 'Remember', p: 'Add good deeds with the gold button. Each day becomes a lotus in the Book of Merit, and nothing ever wilts.' },
  { h: 'Rejoice', p: 'In the evening, close the day by sharing the merit with all beings. About, How to use and What\'s coming live in Settings.' },
];
export function openWelcome() {
  let i = 0;
  const b = sheet('', `<div class="welcome"><img src="icons/icon-192.png" alt="" class="wl-mark"><div class="wl-card" id="wl-card"></div><div class="wl-dots" id="wl-dots"></div><button class="btn" id="wl-next">Next</button></div>`, { cls: 'welcomesheet', onClose: () => { try { localStorage.setItem('tp-welcomed', '1'); } catch (_) {} } });
  const draw = () => {
    const w = WELCOME[i]; $('#wl-card').innerHTML = `<h3>${w.h}</h3><p>${w.p}</p>`; $('#wl-card').classList.remove('in'); void $('#wl-card').offsetWidth; $('#wl-card').classList.add('in');
    $('#wl-dots').innerHTML = WELCOME.map((_, j) => `<i class="${j === i ? 'on' : ''}"></i>`).join('');
    $('#wl-next').textContent = i === WELCOME.length - 1 ? 'Begin' : 'Next';
  };
  $('#wl-next').onclick = () => { if (i < WELCOME.length - 1) { i++; draw(); } else closeSheet(); };
  draw();
}
export function maybeWelcome() { try { if (localStorage.getItem('tp-welcomed')) return; } catch (_) { return; } setTimeout(openWelcome, 900); }

export function openAbout(which) {
  const [t, h] = which === 'how' ? ['How to use The Path', HOWTO] : which === 'coming' ? ['What\'s coming', COMING] : ['About The Path', ABOUT];
  const b = sheet(t, h, { cls: 'aboutsheet' });
  import('./views.js').then(v => { v.linkRefs(b); b.querySelectorAll('a.reflink').forEach(a => a.addEventListener('click', () => { if (!a.classList.contains('ext')) closeSheet(); })); });
  const w = b.querySelector('[data-ab="welcome"]'); if (w) w.onclick = () => { closeSheet(); setTimeout(openWelcome, 200); };
}

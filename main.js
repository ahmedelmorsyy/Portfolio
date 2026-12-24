import './style.css';

const html = document.documentElement;
const $ = (id) => document.getElementById(id);
const save = (k, v) => { try { localStorage.setItem(k, v); } catch { /* storage unavailable */ } };

/* ---- language: every translated element carries its Arabic in data-ar */
const translated = [...document.querySelectorAll('[data-ar]')].map((el) => [el, el.innerHTML]);
const title = document.title;
let lang = 'en';
function setLang(next) {
  lang = next;
  html.lang = lang;
  html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  translated.forEach(([el, en]) => { el.innerHTML = lang === 'ar' ? el.dataset.ar : en; });
  document.title = lang === 'ar' ? 'أحمد المرسي | خرائط وتطبيقات ويب' : title;
  $('lang').textContent = lang === 'ar' ? 'English' : 'العربية';
  $('lang').lang = lang === 'ar' ? 'en' : 'ar';
  paintPlay();
  paintTheme();
  showYear(+$('year').value);
}

/* ---- theme (the inline script in <head> applies the saved one before first paint) */
function paintTheme() {
  const dark = html.dataset.theme === 'dark';
  $('theme').textContent = lang === 'ar' ? (dark ? 'فاتح' : 'داكن') : (dark ? 'Light' : 'Dark');
}
$('theme').onclick = () => {
  html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark';
  save('theme', html.dataset.theme);
  paintTheme();
};

/* ---- opening map */
const FARMLAND = [[1990, 12.9], [2000, 79.4], [2010, 118.7], [2015, 223.7], [2020, 306.8], [2024, 537.8]];
const layers = [...document.querySelectorAll('.map [data-year]')];
function showYear(i) {
  const [year, km2] = FARMLAND[i];
  layers.forEach((img) => img.classList.toggle('on', +img.dataset.year === year));
  $('yearNow').textContent = year;
  $('areaNow').textContent = lang === 'ar' ? `${km2} كم² من الأراضي المزروعة` : `${km2} km² of farmland`;
  $('year').value = i;
  $('year').setAttribute('aria-valuetext', `${year}: ${$('areaNow').textContent}`);
}
let timer = null;
function paintPlay() { $('play').textContent = lang === 'ar' ? (timer ? 'إيقاف' : 'تشغيل') : (timer ? 'Pause' : 'Play'); }
function stop() { clearInterval(timer); timer = null; paintPlay(); }
$('play').onclick = () => {
  if (timer) { stop(); return; }
  let i = 0;
  showYear(0);
  timer = setInterval(() => { showYear(++i); if (i === FARMLAND.length - 1) stop(); }, 1000);
  paintPlay();
};
$('year').oninput = (e) => { stop(); showYear(+e.target.value); };

$('lang').onclick = () => { setLang(lang === 'ar' ? 'en' : 'ar'); save('lang', lang); };
let saved = null;
try { saved = localStorage.getItem('lang'); } catch { /* storage unavailable */ }
setLang((new URLSearchParams(location.search).get('lang') || saved) === 'ar' ? 'ar' : 'en');

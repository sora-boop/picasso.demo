/* Салон «Светлана»: прайс, выбор услуг, запись в WhatsApp. */
const SITE = { name: 'Светлана', whatsapp: '' }; // пусто — демо-режим

const MENU = [
  { cat: 'Волосы', items: [
    ['Женская стрижка', 'от 3 000 ₸', 3000, 'с мытьём и укладкой'],
    ['Мужская стрижка', '2 000 ₸', 2000],
    ['Детская стрижка', '1 500 ₸', 1500, 'до 12 лет'],
    ['Укладка', 'от 3 000 ₸', 3000],
    ['Окрашивание в один тон', 'от 8 000 ₸', 8000, 'зависит от длины'],
    ['Мелирование, AirTouch', 'от 15 000 ₸', 15000],
    ['Кератин, ботокс для волос', 'от 12 000 ₸', 12000],
  ]},
  { cat: 'Ногти', items: [
    ['Маникюр без покрытия', '2 500 ₸', 2500],
    ['Маникюр с гель-лаком', '5 000 ₸', 5000, 'дизайн +500 ₸ за ноготь'],
    ['Наращивание ногтей', 'от 8 000 ₸', 8000],
    ['Педикюр с покрытием', '7 000 ₸', 7000],
  ]},
  { cat: 'Брови и ресницы', items: [
    ['Коррекция и окрашивание бровей', '3 000 ₸', 3000],
    ['Ламинирование бровей', '5 000 ₸', 5000],
    ['Ламинирование ресниц', '6 000 ₸', 6000],
    ['Наращивание ресниц', 'от 7 000 ₸', 7000],
  ]},
  { cat: 'Макияж', items: [
    ['Дневной макияж', '5 000 ₸', 5000],
    ['Вечерний макияж', '8 000 ₸', 8000],
    ['Образ на той, свадьбу', 'от 12 000 ₸', 12000, 'причёска и макияж'],
  ]},
];
const TIMES = ['10:00', '11:30', '13:00', '14:30', '16:00', '17:30'];

const $ = (q, r = document) => r.querySelector(q);
const $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => n.toLocaleString('ru-RU').replace(/\s/g, ' ') + ' ₸';

const flat = [];
MENU.forEach((g) => g.items.forEach(([n, p, v, note]) => flat.push({ n, p, v, note })));
const picked = new Set();
const order = { day: '', time: '' };

/* прайс */
let idx = 0;
$('[data-tabs]').innerHTML = MENU.map((g, i) => `<button class="tab" type="button" role="tab" aria-selected="${i === 0}" data-i="${i}">${esc(g.cat)}</button>`).join('');
$('[data-list]').innerHTML = MENU.map((g, i) => `<div data-panel="${i}"${i ? ' hidden' : ''}>${g.items.map(() => {
  const it = flat[idx], id = idx++;
  return `<button class="row" type="button" data-id="${id}"><span class="row__name">${esc(it.n)}${it.note ? `<span class="row__note">${esc(it.note)}</span>` : ''}</span><span class="row__price">${esc(it.p)}</span><span class="row__add" aria-hidden="true">+</span></button>`;
}).join('')}</div>`).join('');
$('[data-tabs]').addEventListener('click', (e) => {
  const t = e.target.closest('.tab'); if (!t) return;
  $$('.tab').forEach((x) => x.setAttribute('aria-selected', String(x === t)));
  $$('[data-panel]').forEach((p) => { p.hidden = p.dataset.panel !== t.dataset.i; });
});
$('[data-list]').addEventListener('click', (e) => {
  const r = e.target.closest('.row'); if (!r) return;
  const id = +r.dataset.id;
  picked.has(id) ? picked.delete(id) : picked.add(id);
  paint();
});

/* дни и время */
const days = [];
const DN = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
for (let i = 0; i < 6; i++) {
  const d = new Date(); d.setDate(d.getDate() + i);
  days.push(i === 0 ? 'Сегодня' : i === 1 ? 'Завтра' : `${DN[d.getDay()]}, ${d.getDate()}.${String(d.getMonth() + 1).padStart(2, '0')}`);
}
const chips = (host, list, key) => {
  host.innerHTML = list.map((v) => `<button class="chip" type="button" aria-pressed="false">${esc(v)}</button>`).join('');
  host.addEventListener('click', (e) => {
    const c = e.target.closest('.chip'); if (!c) return;
    order[key] = c.textContent;
    $$('.chip', host).forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
  });
};
chips($('[data-days]'), days, 'day');
chips($('[data-times]'), TIMES, 'time');

/* корзина */
function paint() {
  $$('.row').forEach((r) => { const on = picked.has(+r.dataset.id); r.classList.toggle('is-in', on); $('.row__add', r).textContent = on ? '−' : '+'; });
  const list = [...picked].map((id) => flat[id]);
  $('[data-picked]').innerHTML = list.map((it) => `<li><span>${esc(it.n)} / ${esc(it.p)}</span><button type="button" data-rm="${flat.indexOf(it)}" aria-label="Убрать">×</button></li>`).join('');
  $('[data-empty]').hidden = list.length > 0;
  const sum = list.reduce((s, it) => s + it.v, 0);
  $('[data-sum]').textContent = list.length ? 'от ' + money(sum) : '';
  $('[data-sum-text]').textContent = list.length ? `Выбрано услуг: ${list.length}` : 'Добавьте услугу';
  $('.demo').hidden = true;
  barUpd();
}
$('[data-picked]').addEventListener('click', (e) => { const b = e.target.closest('[data-rm]'); if (b) { picked.delete(+b.dataset.rm); paint(); } });

/* телефон */
const phone = $('input[name=phone]');
phone.addEventListener('focus', () => { if (!phone.value) phone.value = '+7 '; });
phone.addEventListener('input', () => {
  let d = phone.value.replace(/\D/g, '');
  if (d.startsWith('8')) d = '7' + d.slice(1);
  if (!d.startsWith('7')) d = '7' + d;
  d = d.slice(1, 11);
  const p = [d.slice(0, 3), d.slice(3, 6), d.slice(6, 8), d.slice(8, 10)];
  phone.value = '+7' + (p[0] ? ` (${p[0]}` : '') + (p[0].length === 3 ? ')' : '') + (p[1] ? ` ${p[1]}` : '') + (p[2] ? `-${p[2]}` : '') + (p[3] ? `-${p[3]}` : '');
});

/* отправка */
$('.form').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('input[name=name]').value.trim();
  const ok = phone.value.replace(/\D/g, '').length === 11;
  const miss = [!picked.size && 'услугу', !order.day && 'день', !order.time && 'время', !name && 'имя', !ok && 'телефон'].filter(Boolean);
  const err = $('.err');
  if (miss.length) { err.hidden = false; err.textContent = 'Осталось выбрать: ' + miss.join(', '); return; }
  err.hidden = true;
  const text = [`Здравствуйте! Хочу записаться в салон «${SITE.name}»:`, ...[...picked].map((id) => `— ${flat[id].n} (${flat[id].p})`),
    `Когда: ${order.day}, ${order.time}`, `Имя: ${name}`, `Телефон: ${phone.value}`].join('\n');
  if (!SITE.whatsapp) { const d = $('.demo'); d.hidden = false; d.textContent = 'Демо: в рабочей версии это сообщение уйдёт администратору в WhatsApp.\n\n' + text; return; }
  window.open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
});

/* шапка и нижняя кнопка */
const nav = $('.nav'), bar = $('.bar'), book = $('#book');
function barUpd() {
  const r = book.getBoundingClientRect();
  const inBook = r.top < innerHeight && r.bottom > 0;
  bar.hidden = !picked.size || inBook;
  $('[data-bar]').textContent = picked.size ? `Услуг: ${picked.size}` : '';
}
addEventListener('scroll', () => { nav.classList.toggle('is-solid', scrollY > innerHeight * 0.7); barUpd(); }, { passive: true });

paint();
document.fonts.ready.then(() => requestAnimationFrame(() => document.body.classList.add('is-in')));

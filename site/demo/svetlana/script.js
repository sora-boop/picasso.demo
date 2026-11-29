/* СВЕТЛАНА: оглавление-прайс, до/после, купон в WhatsApp. */
const SITE = { name: 'Светлана', whatsapp: '' }; // пусто — демо-режим

const MENU = [
  { cat: 'Волосы', items: [
    ['Женская стрижка', 'от 3 000', 3000, 'мытьё и укладка включены'],
    ['Мужская стрижка', '2 000', 2000],
    ['Окрашивание в один тон', 'от 8 000', 8000],
    ['Мелирование, AirTouch', 'от 15 000', 15000],
    ['Кератин, ботокс', 'от 12 000', 12000],
  ]},
  { cat: 'Ногти', items: [
    ['Маникюр с гель-лаком', '5 000', 5000, 'дизайн +500 за ноготь'],
    ['Наращивание', 'от 8 000', 8000],
    ['Педикюр с покрытием', '7 000', 7000],
  ]},
  { cat: 'Брови и ресницы', items: [
    ['Коррекция и окрашивание', '3 000', 3000],
    ['Ламинирование бровей', '5 000', 5000],
    ['Наращивание ресниц', 'от 7 000', 7000],
  ]},
  { cat: 'Образ', items: [
    ['Вечерний макияж', '8 000', 8000],
    ['Причёска и макияж на той', 'от 12 000', 12000],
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

/* оглавление */
let i = 0;
$('[data-toc]').innerHTML = MENU.map((g) => `<div class="cat"><h3>${esc(g.cat)}</h3>${g.items.map(() => {
  const it = flat[i], id = i++;
  return `<button class="it" type="button" data-id="${id}" aria-pressed="false"><span class="it__box"></span><span class="it__name">${esc(it.n)}${it.note ? `<span class="it__note">${esc(it.note)}</span>` : ''}</span><span class="it__dots"></span><span class="it__price">${esc(it.p)}</span></button>`;
}).join('')}</div>`).join('');
$('[data-toc]').addEventListener('click', (e) => {
  const b = e.target.closest('.it'); if (!b) return;
  const id = +b.dataset.id;
  picked.has(id) ? picked.delete(id) : picked.add(id);
  paint();
});

/* до / после */
const ba = $('[data-ba]'), range = $('.ba__range', ba);
range.addEventListener('input', () => ba.style.setProperty('--x', range.value + '%'));

/* купон */
$('[data-no]').textContent = String(Math.floor(1000 + Math.random() * 9000));
const DN = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'];
const days = [];
for (let k = 0; k < 6; k++) {
  const d = new Date(); d.setDate(d.getDate() + k);
  days.push(k === 0 ? 'Сегодня' : k === 1 ? 'Завтра' : `${DN[d.getDay()]}, ${d.getDate()}.${String(d.getMonth() + 1).padStart(2, '0')}`);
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

function paint() {
  $$('.it').forEach((b) => { const on = picked.has(+b.dataset.id); b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
  const list = [...picked].map((id) => flat[id]);
  $('[data-picked]').innerHTML = list.map((it) => `<li><span>${esc(it.n)}</span><span>${esc(it.p)}&nbsp;₸</span></li>`).join('');
  $('[data-empty]').hidden = list.length > 0;
  const sum = list.reduce((s, it) => s + it.v, 0);
  $('[data-sum]').textContent = (list.some((it) => it.p.startsWith('от')) ? 'от ' : '') + money(sum);
  $('.demo').hidden = true;
  barUpd();
}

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

$('.coupon').addEventListener('submit', (e) => {
  e.preventDefault();
  const name = $('input[name=name]').value.trim();
  const ok = phone.value.replace(/\D/g, '').length === 11;
  const miss = [!picked.size && 'услугу', !order.day && 'день', !order.time && 'время', !name && 'имя', !ok && 'телефон'].filter(Boolean);
  const err = $('.err');
  if (miss.length) { err.hidden = false; err.textContent = 'Осталось заполнить: ' + miss.join(', '); return; }
  err.hidden = true;
  const text = [`Здравствуйте! Купон №${$('[data-no]').textContent}, запись в салон «${SITE.name}»:`,
    ...[...picked].map((id) => `— ${flat[id].n} (${flat[id].p} ₸)`), `Когда: ${order.day}, ${order.time}`, `Имя: ${name}`, `Телефон: ${phone.value}`].join('\n');
  if (!SITE.whatsapp) { const d = $('.demo'); d.hidden = false; d.textContent = 'Демо: в рабочей версии купон уйдёт администратору в WhatsApp.\n\n' + text; return; }
  window.open(`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
});

const bar = $('.bar'), coupon = $('#coupon');
function barUpd() {
  const r = coupon.getBoundingClientRect();
  bar.hidden = !picked.size || (r.top < innerHeight && r.bottom > 0);
  $('[data-bar]').textContent = picked.size ? `Отмечено: ${picked.size}` : '';
}
addEventListener('scroll', barUpd, { passive: true });

paint();
document.fonts.ready.then(() => requestAnimationFrame(() => document.body.classList.add('is-in')));

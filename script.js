'use strict';

const $ = id => document.getElementById(id);

/* Simulação de idempotência: com a mesma chave, só a primeira requisição gera cobrança. */
const PRICE = 64.9;
const MAX_ROWS = 4;
const money = value => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const keyInput = $('demo-key');
const log = $('demo-log');
const total = $('demo-total');
const resetButton = $('demo-reset');
const hint = total.textContent;
let requests = 0;
let charges = 0;
let orderKey = newKey();

function newKey() {
  return Math.random().toString(16).slice(2, 8).padEnd(6, '0');
}
function resetDemo() {
  requests = 0;
  charges = 0;
  orderKey = newKey();
  log.replaceChildren();
  total.textContent = hint;
  total.classList.remove('is-wrong');
  resetButton.disabled = true;
}
$('demo-pay').addEventListener('click', () => {
  const withKey = keyInput.checked;
  const charged = !withKey || charges === 0;
  requests += 1;
  if (charged) charges += 1;

  const row = document.createElement('li');
  row.value = requests;
  row.className = charged ? 'is-charged' : 'is-same';
  const key = document.createElement('span');
  key.textContent = withKey ? `Chave ${orderKey}` : 'Sem chave';
  const result = document.createElement('strong');
  result.textContent = charged ? 'Cobrança criada' : 'Mesma cobrança devolvida';
  row.append(key, result);
  log.append(row);
  if (log.children.length > MAX_ROWS) log.firstElementChild.remove();

  total.textContent = `${plural(requests, 'clique', 'cliques')}, ${plural(charges, 'cobrança', 'cobranças')}. Total cobrado: ${money(charges * PRICE)}.`;
  total.classList.toggle('is-wrong', charges > 1);
  resetButton.disabled = false;
});
keyInput.addEventListener('change', resetDemo);
resetButton.addEventListener('click', () => { resetDemo(); $('demo-pay').focus(); });

/* Gráfico: valores de resultados/metricas_por_k.csv, do repositório clustering_IA. */
const silhouette = [[2, .2593], [3, .2849], [4, .2586], [5, .2315], [6, .2372], [7, .2036], [8, .1570], [9, .1499], [10, .1436]];
const best = Math.max(...silhouette.map(([, value]) => value));
const format = value => value.toLocaleString('pt-BR', { minimumFractionDigits: 3, maximumFractionDigits: 3 });
const readout = $('chart-readout');
silhouette.forEach(([k, value]) => {
  const bar = document.createElement('button');
  bar.type = 'button';
  bar.className = value === best ? 'bar is-best' : 'bar';
  bar.setAttribute('aria-label', `k igual a ${k}, silhueta ${format(value)}`);
  const plot = document.createElement('span');
  plot.className = 'bar-plot';
  const fill = document.createElement('span');
  fill.className = 'bar-fill';
  fill.style.height = `${value / .3 * 100}%`;
  if (value === best) fill.dataset.value = format(value);
  plot.append(fill);
  const tick = document.createElement('span');
  tick.className = 'bar-tick';
  tick.textContent = k;
  bar.append(plot, tick);
  const show = () => { readout.textContent = `Com ${k} grupos, silhueta de ${format(value)}${value === best ? ', a maior de todas' : ''}.`; };
  ['pointerenter', 'focus', 'click'].forEach(type => bar.addEventListener(type, show));
  $('bars').append(bar);

  const line = $('values').tBodies[0].insertRow();
  line.insertCell().textContent = k;
  line.insertCell().textContent = format(value);
});

/* Copiar e-mail */
const copyStatus = $('copy-status');
$('copy-email').addEventListener('click', async () => {
  const email = $('email');
  try {
    await navigator.clipboard.writeText(email.textContent);
    copyStatus.textContent = 'E-mail copiado.';
  } catch (_) {
    getSelection().selectAllChildren(email);
    copyStatus.textContent = 'O navegador bloqueou a cópia. Use a opção Copiar no endereço selecionado.';
  }
});

/* Navegação e seção atual */
const menu = document.querySelector('.menu');
const nav = $('nav');
const navLinks = [...nav.querySelectorAll('a'), document.querySelector('.contact-link')];
const sections = navLinks.map(link => $(link.hash.slice(1)));

menu.hidden = false;
function closeMenu() {
  menu.setAttribute('aria-expanded', 'false');
}
menu.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
});
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    closeMenu();
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && event.target !== menu) closeMenu();
});

function updateNav() {
  const atEnd = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2;
  const active = atEnd ? sections.length - 1 :
    sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .3);
  navLinks.forEach((link, index) => {
    if (index === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', updateNav, { passive: true });
window.addEventListener('resize', updateNav);

/* Filtros */
const filters = document.querySelector('.filters');
const projects = [...document.querySelectorAll('[data-category]')];
filters.hidden = false;
function filterProjects(category) {
  let count = 0;
  for (const project of projects) {
    project.hidden = category !== 'todos' && !project.dataset.category.split(' ').includes(category);
    if (!project.hidden) count++;
  }
  for (const button of filters.children) {
    button.setAttribute('aria-pressed', button.dataset.filter === category);
  }
  $('results').textContent = plural(count, 'projeto', 'projetos');
  updateNav();
}
filters.addEventListener('click', event => {
  if (event.target.dataset.filter) filterProjects(event.target.dataset.filter);
});

/* Sem JavaScript, os links apontam para os artigos na própria página. */
const dialog = $('project');
const details = $('details');
function restoreDetail() {
  const article = dialog.querySelector('.detail');
  if (!article) return;
  dialog.removeAttribute('aria-labelledby');
  article.querySelector('h2').removeAttribute('id');
  details.append(article);
}
function showDetail(target) {
  restoreDetail();
  const article = target.closest('.detail');
  article.querySelector('h2').id = 'detail-title';
  dialog.setAttribute('aria-labelledby', 'detail-title');
  dialog.append(article);
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = target === article ? 0 : target.offsetTop - 16;
}
if (dialog.showModal) {
  details.hidden = true;
  document.querySelectorAll('[data-category] a, .about a').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      showDetail($(link.hash.slice(1)));
    });
  });
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    if (dialog.contains($(location.hash.slice(1)))) history.replaceState(null, '', '#projetos');
    restoreDetail();
  });
}
function followHash() {
  const target = $(location.hash.slice(1));
  if (dialog.open && !target?.closest('.detail')) dialog.close();
  if (location.hash === '#ia') {
    filterProjects('ia');
    $('projetos').scrollIntoView({ behavior: 'instant' });
  } else if (details.hidden && target?.closest('.detail')) {
    $('projetos').scrollIntoView({ behavior: 'instant' });
    showDetail(target);
  }
}
window.addEventListener('hashchange', followHash);
followHash();
updateNav();
$('copy-email').hidden = false;

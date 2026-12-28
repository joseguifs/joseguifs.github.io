'use strict';

const root = document.documentElement;
const $ = id => document.getElementById(id);

/* Tema */
const themeButton = $('theme-toggle');
function labelTheme() {
  const label = root.dataset.theme === 'dark' ? 'Usar tema claro' : 'Usar tema escuro';
  themeButton.setAttribute('aria-label', label);
  themeButton.title = label;
}
labelTheme();
themeButton.addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem('theme', root.dataset.theme); } catch (_) {}
  labelTheme();
});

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
    copyStatus.textContent = 'O navegador bloqueou a cópia. O endereço está selecionado: use Ctrl+C.';
  }
});

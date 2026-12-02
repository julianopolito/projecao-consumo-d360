#!/usr/bin/env node
// Testa o motor do dashboard sem navegador.
// Uso: node tests/test_motor.js [cliente.json]   (padrão: examples/exemplo_marketing.json)
// Requer python3 (para rodar scripts/build.py) e node 18+.
'use strict';
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
const cfgPath = process.argv[2] || path.join(ROOT, 'examples', 'exemplo_marketing.json');
const out = path.join(os.tmpdir(), 'projecao_teste.html');
execFileSync('python3', [path.join(ROOT, 'scripts', 'build.py'), cfgPath, out], { stdio: 'pipe' });
const html = fs.readFileSync(out, 'utf8');
const cfg = html.match(/<script id="config" type="application\/json">([\s\S]*?)<\/script>/)[1];
const code = html.match(/<script>\n'use strict';([\s\S]*?)<\/script>/)[1];

// DOM mínimo: só o que o template usa
const els = {};
const mk = (id) => els[id] || (els[id] = { id, textContent: '', innerHTML: '', value: '', hidden: false, dataset: {},
  addEventListener() {}, setAttribute() {}, querySelectorAll() { return []; }, classList: { toggle() {} } });
global.document = { getElementById: (id) => (id === 'config' ? { textContent: cfg } : mk(id)), querySelectorAll: () => [] };
const E = new Function(code + '; return { S, run, month, tier, baselineAnnual, render, DS, FLEX };')();

let fails = 0, total = 0;
const ok = (nome, real, esperado, tol = 0.5) => { total++; const pass = Math.abs(real - esperado) <= tol;
  if (!pass) fails++; console.log(`${pass ? 'OK  ' : 'FALHA'} ${nome}: ${real}${pass ? '' : ` (esperado ${esperado})`}`); };
const is = (nome, cond) => { total++; if (!cond) fails++; console.log(`${cond ? 'OK  ' : 'FALHA'} ${nome}`); };

// 1. Faixas do Flex (créditos consumidos no mês, por medidor): 300 mil ×1 · até 1,5 mi ×0,8 · até 12,5 mi ×0,4 · acima ×0,2
ok('faixa: 300 mil base', E.tier(300000), 300000);
ok('faixa: 1,8 mi base → 1,5 mi', E.tier(1.8e6), 1.5e6);
ok('faixa: 29,3 mi base → 12,5 mi', E.tier(29.3e6), 12.5e6);
ok('faixa: 39,3 mi base → 14,5 mi', E.tier(39.3e6), 14.5e6);

// 2. Hoje: DS = soma dos medidores do mês de referência; Flex recalculado à mão, independente do motor
const C = JSON.parse(cfg), ks = Object.keys(C.baseline.meses), ref = C.baseline.meses[ks[ks.length - 1]];
E.S.bmode = 'ultimo';
const mensal = Object.fromEntries(Object.entries(ref).map(([k, v]) => [k, v / 12]));
const h = E.month(mensal);
ok('DS hoje = soma do mês de referência', h.ds * 12, Object.values(ref).reduce((a, b) => a + b, 0), 1);
const base = {};
for (const id in mensal) { const m = E.DS[id]; if (m.fx) base[m.fx] = (base[m.fx] || 0) + mensal[id] / m.r * E.FLEX[m.fx].r; }
const tierMao = (B) => { const caps = [300000, 1200000, 11000000, Infinity], rs = [1, .8, .4, .2]; let r = 0;
  for (let i = 0; i < 4 && B > 0; i++) { const u = Math.min(B, caps[i] / rs[i]); r += u * rs[i]; B -= u; } return r; };
ok('Flex hoje = conta à mão', h.fx, Object.values(base).reduce((s, b) => s + tierMao(b), 0), 1);
is('Batch Ingest e Federation não geram Flex', !h.perMeter.batch_ingest && !h.perMeter.federation);

// 3. Alavancas zeradas: projeção = hoje × 12
Object.assign(E.S, { gb: 0, gc: 0, opt: 0 });
let R = E.run();
ok('sem crescimento: DS 12 meses = hoje × 12', R.DSy, h.ds * 12, 1);
ok('sem crescimento: Flex 12 meses = hoje × 12', R.FXy, h.fx * 12, 1);

// 4. Crescimento só aumenta; Profiles = perfis × créditos-equivalentes + excedente + add-ons
Object.assign(E.S, { gb: 15, gc: 30 });
R = E.run();
is('com crescimento: DS e Flex sobem', R.DSy > h.ds * 12 && R.FXy > h.fx * 12);
ok('Profiles: total = perfis + excedente + add-ons', R.PFy, R.profEq + R.over + R.addEq, 1);
ok('Profiles: perfis × créditos-equivalentes', R.profEq, E.S.pn * 1e6 * R.ed.eq, 1);

// 5. Botões Comparar: todas as combinações
const esperado = { ds: ['kc-ds'], fx: ['kc-fx'], pf: ['kc-pf', 'card-pf', 'ctl-pn', 'ctl-ped'] };
for (const c of [[1,1,1],[1,1,0],[1,0,1],[0,1,1],[1,0,0],[0,1,0],[0,0,1]]) {
  E.S.show = { ds: !!c[0], fx: !!c[1], pf: !!c[2] }; E.render();
  let certo = true;
  for (const k in esperado) for (const id of esperado[k]) if (els[id].hidden === E.S.show[k]) certo = false;
  if (els['card-m'].hidden !== !(E.S.show.ds || E.S.show.fx)) certo = false;
  if (els['card-tiers'].hidden !== !(E.S.show.fx || E.S.show.pf)) certo = false;
  const linhas = (els.traj.innerHTML.match(/<path/g) || []).length;
  const linhasEsp = (c[0] ? 1 : 0) + (c[1] ? 2 : 0) + (c[2] ? 1 : 0); // Flex = realizado estimado + projetado
  if (linhas !== linhasEsp) certo = false;
  is(`Comparar ${['DS','Flex','Profiles'].filter((_, i) => c[i]).join(' + ')}`, certo);
}

console.log(`\n${total - fails}/${total} testes passaram`);
process.exit(fails ? 1 : 0);

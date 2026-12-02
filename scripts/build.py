#!/usr/bin/env python3
"""Gera o dashboard de projeção a partir de um JSON de cliente.
Uso: python3 build.py cliente.json saida.html [template.html]"""
import json, sys, pathlib
cfg_path, out = sys.argv[1], sys.argv[2]
tpl = pathlib.Path(sys.argv[3]) if len(sys.argv) > 3 else pathlib.Path(__file__).resolve().parent.parent / 'assets' / 'template.html'
cfg = json.loads(pathlib.Path(cfg_path).read_text(encoding='utf-8'))
for k in ('cliente', 'baseline'):
    if k not in cfg: sys.exit(f'faltando campo obrigatório: {k}')
meses = cfg['baseline'].get('meses') or {}
if not meses: sys.exit('baseline.meses precisa ter ao menos um mês com consumo por medidor')
VALID = {'batch_ingest','stream_ingest','batch_transform','stream_transform','identity_res','batch_ci','stream_ci','query','profile_api',
         'share_out','federation','inferences','stream_actions','internal_pipeline','segmentation','activate_stream','activation','realtime',
         'unstructured','intelligent'}
for m, d in meses.items():
    bad = set(d) - VALID
    if bad: sys.exit(f'medidor desconhecido em {m}: {sorted(bad)}')
h = cfg.get('historico')
if h and not (len(h['meses']) == len(h['ds']) == len(h['sa'])): sys.exit('historico: meses, ds e sa precisam ter o mesmo tamanho')
html = tpl.read_text(encoding='utf-8')
title = f"{cfg['cliente']} Projeção Data 360"
html = html.replace('__TITLE__', title).replace('__CONFIG__', json.dumps(cfg, ensure_ascii=False).replace('</', '<\\/'))
pathlib.Path(out).write_text(html, encoding='utf-8')
print('ok:', out)

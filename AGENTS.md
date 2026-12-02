# Guia para agentes (Claude, Codex, Cursor, Gemini…)

Repositório de um skill que gera um dashboard HTML comparando Data Services, Flex Credits e Profiles + Flex
(Salesforce Data 360) e projetando 12 meses de consumo.

## Leia primeiro, nesta ordem
1. `CONTEXTO.md`: decisões, limitações e pendências.
2. `SKILL.md`: como o skill é usado (o passo a passo que o agente segue).
3. `references/metodologia.md`: rate cards, mapeamento DS→Flex, faixas, fórmulas.
4. `assets/template.html`: motor (`DS`, `FLEX`, `TIERS`, `PRESETS`, `PROF_ED`, `ADDON`, `month`, `run`) e tela.

## Regras
- Nunca mostrar valores monetários na tela. Usar "cenário", nunca "fase".
- Não versionar dados de clientes (nomes, consumo real, prints). Use `examples/exemplo_marketing.json`, que é fictício.
  Dados reais ficam fora do repositório (o `.gitignore` já ignora `clientes/` e `*.local.json`).
- Mudou rate card ou regra de cálculo? Atualize `assets/template.html` **e** `references/metodologia.md` juntos e
  registre no Histórico do `CONTEXTO.md`.
- O template não tem doctype/html/head/body de propósito (é publicado como Artifact, que acrescenta o esqueleto).
- Cores só por tokens CSS, com tema claro e escuro.

## Antes de cada commit
```bash
node tests/test_motor.js                         # exemplo fictício
node tests/test_motor.js clientes/x.local.json   # opcional, com um cliente real fora do git
```
Todos os testes precisam passar. Se mudar a tela, acrescente o teste correspondente.

## Gerar um dashboard
```bash
python3 scripts/build.py cliente.json saida.html
```

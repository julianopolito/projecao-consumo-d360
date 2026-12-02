# projecao-consumo-d360

Skill que gera um dashboard interativo (HTML único) comparando **Data Services vs Flex Credits vs Profiles + Flex**
no Salesforce Data 360 e projetando o consumo dos próximos 12 meses a partir do consumo atual por medidor.

- `SKILL.md`: instruções do skill
- `assets/template.html`: dashboard (motor + UI), recebe o JSON do cliente
- `scripts/build.py`: `python3 scripts/build.py cliente.json saida.html`
- `references/metodologia.md`: rate cards, mapeamento DS→Flex, faixas, regras de Profiles
- `examples/exemplo_marketing.json`: exemplo fictício
- `tests/test_motor.js`: testes do motor e dos botões (`node tests/test_motor.js`)
- `CONTEXTO.md`: decisões, limitações e pendências
- `AGENTS.md`: guia para continuar o trabalho em outra LLM ou agente

Estimativas, não são cotação. Não inclua dados de clientes neste repositório.

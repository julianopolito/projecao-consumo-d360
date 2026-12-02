---
name: projecao-consumo-d360
description: Gera um dashboard interativo (HTML único) que compara Data Services vs Flex Credits vs Profiles + Flex para um cliente de Salesforce Data 360 (Data Cloud) e projeta o consumo dos próximos 12 meses a partir do consumo atual por medidor, com alavancas ajustáveis na tela (crescimento da base de clientes, crescimento de campanhas e disparos, otimização de segmentação, perfis e edição de Profiles). Use sempre que alguém enviar um print ou export do painel de consumo Data Services / "Estimated Annualized Credit Need by Meter" e pedir para mostrar ao cliente como fica no Flex, comparar modelos, simular migração do CDP / Data Services para Flex ou Profiles, projetar crescimento do ano que vem, ou montar um dashboard de comparação de modelos de crédito, mesmo sem citar o nome do skill.
---

# Projeção de consumo Data 360: DS vs Flex vs Profiles + Flex

O dashboard serve para uma conversa simples com o cliente: "hoje vocês consomem isto; no Flex ficaria assim; com
Profiles, assim; e se a base e as campanhas crescerem X e Y no ano que vem, a curva vai para cá". O cálculo é
medidor a medidor e o crescimento é proporcional ao uso atual. Quem mexe nas alavancas é o vendedor, ao vivo.

Arquivos:
- `assets/template.html`: dashboard completo (motor + UI). Recebe um JSON em `__CONFIG__`.
- `scripts/build.py`: valida o JSON e injeta no template.
- `references/metodologia.md`: rate cards, mapeamento DS→Flex, faixas, regras de Profiles e fórmulas. Leia antes de
  inferir qualquer número ou de explicar a conta ao cliente.
- `examples/exemplo_marketing.json`: exemplo completo (marketing outbound, migração do CDP).

## Passos

1. **Ler o consumo atual.** Normalmente vem como print do painel por medidor (barras por mês) e das linhas de
   tendência ("Annualized Data Service Credits Trend" e "Annualized Segmentation & Activation Credits Trend").
   - Use os rótulos das linhas de tendência como verdade para os totais mensais.
   - Leia as barras por medidor dos meses disponíveis (normalmente os últimos 3 a 4) pela escala do eixo e
     ajuste proporcionalmente para que a soma bata com o total do mês (DS separado de Segmentation & Activation).
   - Meses sem rótulo: estime pela posição da linha e registre em `notas`.
   - Se vier CSV/Excel, use os números direto. Valores mensais × 12 = anualizado.

2. **Definir o caso de uso** e escolher o preset de pesos: `marketing_outbound`, `personalizacao_rt`,
   `servico_agentforce` ou `analytics_lake`. Se o cliente tiver um medidor com comportamento diferente, sobrescreva
   em `pesos`. Escreva `caso_uso_desc` em linguagem de negócio.

3. **Inferir as variáveis que o cliente não deu**, sempre marcando como "a validar" em `notas`:
   - `alavancas.base_clientes` e `alavancas.campanhas` (% em 12 meses): use o que o cliente disse sobre o plano do
     ano; sem informação, comece em 10–15% de base e 20–30% de campanhas.
   - `profiles.perfis_milhoes`: perfis engajados (CPFs, clientes ativos, leads). Diga a fonte em `profiles.fonte`.
   - `profiles.segmentos`, `cis`, `transforms`: contagens ativas hoje. Definem se cabe em Standard (100/25/25) ou
     Enterprise (500/100/100). Com mais de 100 segmentos, comece em `enterprise`.

4. **Montar o JSON** no formato de `examples/exemplo_marketing.json`:
   - `cliente`, `caso_uso`, `caso_uso_desc`, `unidade_padrao` (`mes` ou `ano`)
   - `historico`: `meses` (rótulos "Mmm/AA"), `ds` e `sa` (totais anualizados por mês; mesmo tamanho)
   - `baseline.meses`: `{ "Nov/26": { "<id do medidor>": créditos anualizados } }` em ordem cronológica; ids em
     `references/metodologia.md`. Os rótulos devem bater com os de `historico.meses`.
   - `alavancas`, `profiles`, `premissas.paridade_ds_flex` (padrão 1), `notas`.
   - `mostrar` (opcional): modelos visíveis ao abrir, ex. `["ds","fx"]`. Padrão: os três. Na tela, os botões
     "Comparar" ligam e desligam cada modelo (sempre fica pelo menos um).
   Não coloque nomes de pessoas, e-mails ou dados pessoais no JSON.

5. **Gerar e conferir.**
   ```bash
   python3 scripts/build.py cliente.json <saida>/<cliente>_projecao_d360.html
   ```
   Confira se o consumo de hoje no card de Data Services ("hoje: X/ano") bate com o total do último mês do painel
   do cliente (DS + Segmentation & Activation). Se não bater, a leitura dos medidores está errada.

6. **Entregar.** Publique o HTML como Artifact (é material para o cliente; fica privado até o vendedor compartilhar)
   e resuma em 3–4 linhas: consumo hoje em DS, total de 12 meses nos três modelos, a razão DS→Flex, o ponto de
   equilíbrio de Profiles em perfis e o que precisa ser validado com o cliente.

## Regras de conteúdo
- **Nunca mostrar valores monetários.** Tudo em créditos; Profiles em créditos-equivalentes a preço de lista.
- Usar "cenário", nunca "fase".
- Explicar que o preço do crédito não muda nas faixas; o que cai é quantos créditos cada linha consome.
- Profiles é previsibilidade e proteção contra crescimento, não necessariamente economia. Não pode ir em Pre-Commit.
- Private Connect e storage ficam fora da comparação; mencione se forem relevantes.

## Para mudar o motor
O motor está todo em `assets/template.html` (`DS`, `FLEX`, `TIERS`, `PRESETS`, `PROF_ED`, `ADDON`). Se o rate card
mudar, atualize ali e em `references/metodologia.md` juntos.

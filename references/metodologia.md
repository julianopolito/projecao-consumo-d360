# Metodologia do motor (o template implementa exatamente isto)

## 1. Ponto de partida
- Entrada: créditos Data Services **anualizados** por medidor, por mês (como no painel "Estimated Annualized Credit Need by Meter").
  Se o cliente tiver valores mensais, multiplique por 12 antes de gravar no JSON.
- `baseline.modo`: `ultimo` (último mês informado) ou `media3` (média dos 3 últimos). O usuário troca na UI.
- Mensal = anualizado ÷ 12.

## 2. Conversão DS → Flex (medidor a medidor)
1. Linhas (em milhões) = créditos DS ÷ multiplicador DS.
2. Créditos-base Flex = linhas × multiplicador Flex do medidor de destino.
3. Medidores DS que caem no mesmo medidor Flex somam antes das faixas (ex.: Batch Transform + Batch CI → Prep).
4. Faixas por medidor, por mês, sobre créditos consumidos: até 300 mil ×1,0 · até 1,5 mi ×0,8 · até 12,5 mi ×0,4 · acima ×0,2.
5. O Flex de cada medidor DS é a fatia proporcional do medidor Flex.

| Medidor DS (id) | DS /1 mi | Destino Flex | Flex /1 mi | Profiles |
|---|---:|---|---:|---|
| batch_ingest | 2.000 | grátis | — | grátis |
| stream_ingest | 5.000 | streaming | 3.500 | medido |
| batch_transform | 400 | prep | 40 | coberto |
| stream_transform | 5.000 | streaming | 3.500 | medido |
| identity_res | 100.000 | unification | 75.000 | coberto |
| batch_ci | 15 | prep | 40 | coberto |
| stream_ci | 800 | streaming | 3.500 | medido |
| query | 2 | queries | 3 | medido |
| profile_api | 900 | queries (aprox.) | 3 | medido |
| share_out | 800 | zerocopy | 60 | medido |
| federation | 70 | grátis | — | grátis |
| inferences | 3.500 | grátis | — | grátis |
| stream_actions | 800 | streaming | 3.500 | medido |
| internal_pipeline | 2.000 | grátis | — | grátis |
| segmentation | 20 | segmentation | 50 | coberto |
| activate_stream | 1.600 | streaming | 3.500 | medido |
| activation | 10 | activation | 60 | coberto |
| realtime | 70.000 | realtime | 250.000 | medido |
| unstructured (MB) | 60 | unstructured | 150 | medido |
| intelligent (MB) | 750 | intelligent | 600 | medido |

Fora da comparação: Private Connect (SKU separado) e storage. Se forem relevantes, cite nas `notas`.

## 3. Crescimento (duas alavancas, proporcional ao uso atual)
Para o mês m (1..12): fator = (1+base)^(peso_base × m/12) × (1+campanhas)^(peso_campanhas × m/12).
Segmentation ainda recebe × (1 − otimização), com rampa de 3 meses.
Pesos por caso de uso ficam em `PRESETS` no template (`marketing_outbound`, `personalizacao_rt`,
`servico_agentforce`, `analytics_lake`). Para ajustar um medidor, use `pesos` no JSON: `{"query":[0.5,1]}`.
Lógica dos pesos de marketing: segmentação e ativação crescem com base × campanhas (peso 1/1); ingestão e
transforms crescem com a base e um pouco com campanhas (dados de engajamento de volta); unificação só com a base.

## 4. Profiles + Flex
- Custo em créditos-equivalentes a preço de lista: Standard 48 por perfil/ano (US$ 240 por mil ÷ US$ 0,005), Enterprise 84.
- Inclui 1 (Standard) ou 2 (Enterprise) Flex Credits por perfil/ano para os medidores não cobertos.
- Cobertos (desmedidos): Prep, Unification, Segmentation, Activation em batch, além de ingestão batch, federação e inferências.
- Continuam medidos: Queries, Streaming, Real-Time, Unstructured/Intelligent, Zero-Copy Sharing Out (com faixas).
- Flex adicional = max(0, consumo medido anual − créditos incluídos).
- Limites (hard): Standard 100 segmentos / 25 CIs / 25 transforms; Enterprise 500 / 100 / 100. Add-ons: +10 segmentos
  (1,8 mi créd.-eq.), +2 CIs ou +2 transforms (600 mil créd.-eq.). Segmentos crescem com campanhas; CIs com
  √(base×campanhas); transforms com base^0,3.
- Ponto de equilíbrio: número de perfis em que Profiles + Flex = Flex puro.
- Profiles não pode ser vendido em contrato Pre-Commit.

## 5. Regras de apresentação
- Sem valores monetários na tela. Tudo em créditos e créditos-equivalentes.
- Usar "cenário", nunca "fase".
- DS comparado 1:1 com Flex por padrão (`premissas.paridade_ds_flex`); se o contrato tiver outro preço, ajuste.

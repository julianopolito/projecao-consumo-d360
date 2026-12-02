# Contexto do projeto

Por que o skill existe, que decisões foram tomadas e o que ainda está em aberto. Leia antes de mudar o motor ou a tela.
Este arquivo não tem nomes nem números de clientes, e deve continuar assim.

## Objetivo
Uma ferramenta simples para o vendedor ou o SE conversar com o cliente sobre **crescimento** e **modelo de cobrança**
de Data 360: "hoje vocês consomem isto em Data Services; no Flex ficaria assim; com Profiles, assim; e se a base e as
campanhas crescerem X e Y no ano que vem, a curva vai para cá". As alavancas são ajustadas ao vivo, na reunião.

Entrada típica: print ou export do painel interno de consumo (*Estimated Annualized Credit Need by Meter* e as duas
linhas de tendência: *Annualized Data Service Credits* e *Annualized Segmentation & Activation Credits*) e o caso de uso.

## Decisões (e por quê)

### Apresentação
- **Nada de valores monetários na tela.** O preço é negociado no contrato. Tudo em créditos; Profiles em
  **créditos-equivalentes** a preço de lista (custo do perfil ÷ preço de lista do Flex Credit).
- Usar **"cenário"**, nunca "fase".
- As faixas de volume são **menos créditos por linha**, não desconto no preço do crédito. O texto da tela segue essa linha.
- **Profiles é previsibilidade**, não necessariamente economia. Em geral o Flex puro consome menos; Profiles protege
  contra crescimento imprevisível de segmentação e ativação. A tela mostra o ponto de equilíbrio em número de perfis.
- **Botões Comparar** ligam e desligam cada modelo, porque nem toda reunião deve mostrar os três. O campo `mostrar`
  do JSON define o estado inicial. Sempre fica pelo menos um modelo ligado.

### Dados de entrada
- **Valores anualizados = volume do mês × 12.** Não é soma de 12 meses nem progressão: cada mês é anualizado sozinho.
  O motor divide por 12 para obter o mês.
- **"Consumo de hoje" = Data Services + Segmentação e Ativação.** O painel mostra as duas partes em gráficos separados,
  mas as duas são medidores do rate card Data Services. Isso já gerou confusão uma vez (o cliente esperava só a linha
  de Data Services), por isso o card de DS mostra a divisão. Ver pendência 1.
- Quando há tabela exata por medidor, use a tabela. Leitura de gráfico de barras tem erro de ~5% por medidor e precisa
  ser ajustada para bater com os rótulos das linhas de tendência.

### Motor
- **Conversão medidor a medidor**, nunca razão única DS:Flex. A razão depende do mix e do volume (já foi de 1,3× a 4×
  em clientes diferentes). Linhas = créditos DS ÷ multiplicador DS; créditos Flex = linhas × multiplicador Flex.
- **Faixas por medidor, por mês, sobre créditos consumidos** (300 mil ×1,0 · até 1,5 mi ×0,8 · até 12,5 mi ×0,4 ·
  acima ×0,2). É a mesma regra da Calculadora Flex Credits. Medidores DS que viram o mesmo medidor Flex somam antes
  das faixas (Batch Transform + Batch CI → Prep).
- **Grátis no Flex:** Batch Ingest, Data Federation/Zero-Copy de entrada, Inferences, Internal Data Pipeline.
- **DS comparado 1:1 com Flex** (`premissas.paridade_ds_flex = 1`). Se o contrato tiver outro preço de crédito, ajuste.
- **Crescimento proporcional ao uso atual com duas alavancas**: base de clientes e campanhas/disparos. Cada medidor tem
  um peso para cada alavanca (presets por caso de uso no template). Fórmula e pesos em `references/metodologia.md`.
  A terceira alavanca, otimização de segmentação, é argumento de conversa: reduz linhas lidas por segmento.
- **Profiles:** o slider é o número de perfis **contratados**, não cresce com a alavanca de base. Segmentos crescem
  com campanhas; CIs e transforms crescem um pouco com base e campanhas, para checar os limites hard.

## Limitações conhecidas
- Profile API mapeado para Queries (aproximação; não há medidor equivalente claro no Flex).
- Activate DMO Streaming e Streaming Actions mapeados para Streaming Pipeline.
- Private Connect (SKU separado no Flex) e storage ficam fora da comparação.
- Add-ons de limite do Profiles tratados como anuais (o deck não diz a periodicidade).
- O Flex do período realizado é **estimado**: usa o mix por medidor do mês detalhado mais próximo, escalado pelos totais.
- Sem sandbox (pode ser acrescentado como % de uso a 80% do multiplicador, como na Calculadora).

## Pendências / ideias
1. **Opção "Segmentação e Ativação fora da comparação"**, para cliente cujo contrato antigo já cobre esses dois
   medidores. Precisa tirar os dois do DS, do Flex e do Profiles ao mesmo tempo, para a comparação ficar justa.
2. Importar CSV/export do painel direto (hoje o JSON é montado à mão ou pelo LLM).
3. Cenários salvos lado a lado (conservador / realista), em vez de só sliders.
4. Mostrar sandbox e Private Connect como linhas informativas.
5. Recalibrar os pesos dos presets com dados reais de clientes, quando houver.

## Fontes
- Flex Credits Rate Card, 21/04/2026.
- Salesforce Customer Data Cloud Rate Card (Data Services Credits), agosto/2025.
- Deck *Data 360 on Flex Credits & Profiles* (mar/2026) e FAQs de Profiles para vendedores (material interno, não
  versionado aqui): regras de cobertura, limites por edição, Pre-Commit.
- Calculadora Flex Credits e Profiles + Flex (skill `questionario-calculadora-flex`): mesmo algoritmo de faixas.

## Histórico
- v1: dashboard com três modelos, duas alavancas + otimização, presets por caso de uso, baseline editável.
- v2: card de DS mostra a divisão Data Services + Segmentação e Ativação.
- v3: botões Comparar para ligar e desligar cada modelo; campo `mostrar` no JSON; `tests/test_motor.js`.

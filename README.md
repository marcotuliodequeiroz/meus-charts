# Soldier Charts

Charts semanais, recordes, certificados, Year End e colagens de capas a partir do Last.fm.

Os dados entram pelo arquivo exportado no lastfmstats.com e ficam salvos só no aparelho.

# Fit Marco (`/fit`)

Treino, presença, peso e alimentação. Tudo fica salvo só no aparelho.

- `fit/index.html`: telas e dados do app.
- `fit/dieta.js`: lê o que foi escrito ou falado ("150 g de arroz e 2 ovos"), procura o alimento e calcula.
- `fit/alimentos.js`: tabela de alimentos por 100 g ou 100 ml.
- `fit/foto.js`: reconhece a comida numa foto, no próprio aparelho, e aprende com as correções.
- `fit/olho.js`: roda o modelo da foto fora da tela.
- `fit/ia/`: o modelo (`olho-1.bin` a `olho-8.bin`, 40 MB), o motor (`motor.wasm`) e o que ele sabe ver (`rotulos.json`).
- `fit/sw.js`: faz o app abrir sem internet.

Ao mudar `dieta.js`, `alimentos.js`, `foto.js`, `olho.js`, `ia/motor.wasm` ou `ia/rotulos.json`, troque o número em `DV` (index.html) e em `FILES` e `C` (sw.js).

## Foto da refeição

Na primeira foto o app pede para baixar o modelo, uma vez só. Ele fica no cache `fit-foto-1`, separado das versões do app. A foto não é enviada nem guardada.

O app olha a foto inteira e alguns recortes, sugere os alimentos com uma porção comum e a pessoa corrige: troca, escreve o nome, ajusta a quantidade, tira ou toca na foto onde faltou. Ao salvar, cada comida confirmada vira um exemplo (512 números, em `fit-marco-foto`, no máximo 200), que ajuda a reconhecer a próxima. Esses exemplos não entram no backup.

Para acrescentar ou ajustar comidas: edite `fit/ia/fonte/rotulos.txt` e rode `python3 fit/ia/fonte/gerar.py`. O alimento precisa existir em `alimentos.js`.

O modelo é o TinyCLIP ViT-40M/32, da Microsoft, com licença MIT (`fit/ia/LICENCA-TinyCLIP.txt`), convertido para int8.

## Refeição pronta para colar

O botão "Colar refeição do Claude" aceita este texto. Os valores já são os da quantidade comida. A data e o período são opcionais, a última coluna (fonte) também, e `?` marca um valor desconhecido.

```
FIT MARCO · 22/12/2026
Tarde
alimento | quantidade em g ou ml | kcal | proteína g | carboidrato g | açúcar g | gordura g | fibra g | sódio mg | fonte
Arroz branco cozido | 150 g | 192 | 3,8 | 42,2 | 0 | 0,3 | 2,4 | 2 | TACO
Peito de frango grelhado | 150 g | 239 | 48 | 0 | 0 | 3,8 | 0 | 75 | TACO
```

## Exportar para o Claude avaliar

O botão da aba Dieta gera um texto do dia, da semana (segunda a domingo) ou do mês da data aberta na tela, para copiar e colar no chat. Vai com metas, peso, treinos, totais e alimentos. O mês traz os totais por dia e os alimentos sem os macros de cada um. A média não conta hoje quando há outros dias registrados.

## Fontes dos alimentos

- TACO, Tabela Brasileira de Composição de Alimentos, 4ª ed. (NEPA/Unicamp, 2011).
- IBGE, POF 2008-2009, Tabela de Medidas Referidas para os Alimentos Consumidos no Brasil. A ligação entre os alimentos da TACO e as medidas do IBGE vem do projeto [taco-br-mcp](https://github.com/ianhudsonai/taco-br-mcp).
- USDA National Nutrient Database, SR28: alimentos que a TACO não tem e a proporção de açúcar usada para estimar o açúcar dos itens da TACO.
- Rótulos dos fabricantes, nos itens marcados com `R`.
- Misturas (`M`): receitas comuns calculadas com itens da própria tabela.
- Marcas buscadas na hora no [Open Food Facts](https://world.openfoodfacts.org) (licença ODbL).

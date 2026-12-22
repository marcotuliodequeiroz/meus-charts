# Soldier Charts

Charts semanais, recordes, certificados, Year End e colagens de capas a partir do Last.fm.

Os dados entram pelo arquivo exportado no lastfmstats.com e ficam salvos só no aparelho.

# Fit Marco (`/fit`)

Treino, presença, peso e alimentação. Tudo fica salvo só no aparelho.

- `fit/index.html`: telas e dados do app.
- `fit/dieta.js`: lê o que foi escrito ou falado ("150 g de arroz e 2 ovos"), procura o alimento e calcula.
- `fit/alimentos.js`: tabela de alimentos por 100 g ou 100 ml.
- `fit/sw.js`: faz o app abrir sem internet.

Ao mudar `dieta.js` ou `alimentos.js`, troque o número em `DV` (index.html) e em `FILES` e `C` (sw.js).

## Refeição pronta para colar

O botão "Colar refeição do Claude" aceita este texto. Os valores já são os da quantidade comida. A data e o período são opcionais, a última coluna (fonte) também, e `?` marca um valor desconhecido.

```
FIT MARCO · 22/12/2026
Tarde
alimento | quantidade em g ou ml | kcal | proteína g | carboidrato g | açúcar g | gordura g | fibra g | sódio mg | fonte
Arroz branco cozido | 150 g | 192 | 3,8 | 42,2 | 0 | 0,3 | 2,4 | 2 | TACO
Peito de frango grelhado | 150 g | 239 | 48 | 0 | 0 | 3,8 | 0 | 75 | TACO
```

## Fontes dos alimentos

- TACO, Tabela Brasileira de Composição de Alimentos, 4ª ed. (NEPA/Unicamp, 2011).
- IBGE, POF 2008-2009, Tabela de Medidas Referidas para os Alimentos Consumidos no Brasil. A ligação entre os alimentos da TACO e as medidas do IBGE vem do projeto [taco-br-mcp](https://github.com/ianhudsonai/taco-br-mcp).
- USDA National Nutrient Database, SR28: alimentos que a TACO não tem e a proporção de açúcar usada para estimar o açúcar dos itens da TACO.
- Rótulos dos fabricantes, nos itens marcados com `R`.
- Marcas buscadas na hora no [Open Food Facts](https://world.openfoodfacts.org) (licença ODbL).

/* Base de alimentos do Fit Marco. Valores por 100 g (ou 100 ml).
   T = TACO, 4ª ed. (NEPA/Unicamp, 2011); U = USDA National Nutrient Database SR28; R = rótulo; M = mistura calculada com itens da base.
   Medidas caseiras: IBGE, POF 2008-2009 (Tabela de Medidas Referidas) e USDA. Açúcar dos itens da TACO: estimado pela proporção açúcar/carboidrato do equivalente no USDA; vazio = sem dado.
   id|nome|apelidos|kcal|proteína|carboidrato|açúcar|gordura|fibra|sódio (mg)|fonte|medidas em g|marcas (c = comum, l = líquido) */
window.ALIMENTOS=`1|Arroz integral cozido|arroz integral|124|2.6|25.8|0.2|1|2.7|1|T|!po198 cs20 cb10 cc5 sv63 co117 es59 pf200 pr100 ps50|c
2|Arroz integral cru||360|7.3|77.5|0.7|1.9|4.8|2|T||
3|Arroz branco cozido|arroz,arroz branco,arroz cozido,arroz parboilizado|128|2.5|28.1|0|0.2|1.6|1|T|!po125 cs25 cb12.5 cc6.3 sv45 co100 es85 pf200 pr100 ps50|c
4|Arroz tipo 1 cru||358|7.2|78.8|0.1|0.3|1.6|1|T||
5|Arroz tipo 2 cozido||130|2.6|28.2|0.1|0.4|1.1|2|T|!po125 cf3.1 cc6.3 cb12.5 cs25 co100 es85 pf200|
6|Arroz tipo 2 cru||358|7.2|78.9|0.1|0.3|1.7|1|T||
7|Aveia em flocos|aveia,flocos de aveia,farinha de aveia,aveia em flocos finos|394|13.9|66.6|1|8.5|9.1|5|T|!po30 cc2 cb7 cs15 xi80|c
8|Biscoito maisena|biscoito maizena,bolacha maisena,bolacha maizena,biscoito maria,bolacha maria,bolacha,biscoito doce,bolacha doce|443|8.1|75.2|24.1|12|2.1|352|T|!un5 po35|c
9|Biscoito recheado de chocolate|biscoito recheado,bolacha recheada|472|6.4|70.5|40.4|19.6|3|239|T|!un13 po34|c
10|Biscoito recheado de morango||471|5.7|71|40.7|19.6|1.5|230|T||c
11|Wafer de chocolate|wafer,biscoito wafer|502|5.6|67.5|41|24.7|1.8|137|T|!un7.5|c
12|Wafer de morango||513|4.5|67.4|41|26.4|0.8|120|T||c
13|Biscoito cream cracker|cream cracker,bolacha de agua e sal,bolacha agua e sal,biscoito agua e sal,biscoito de agua e sal,bolacha salgada,biscoito salgado|432|10.1|68.7|1.2|14.4|2.5|854|T|!un5 po32.5|c
14|Mistura para bolo||419|6.2|84.7|44.8|6.1|1.7|463|T||
15|Bolo de aipim|bolo de mandioca,bolo de macaxeira|324|4.4|47.9|29.8|12.7|0.7|111|T|!fa80|c
16|Bolo de chocolate|bolo chocolate|410|6.2|54.7|41.4|18.5|1.4|283|T|!fa60 po35|c
17|Bolo de coco||333|5.7|52.3|32.5|11.3|1.1|190|T|!fa60|c
18|Bolo de milho|bolo,bolo de fuba,bolo simples|311|4.8|45.1|28|12.4|0.7|134|T|!fa60 po50|c
19|Canjica branca crua||358|7.2|78.1|1.6|1|5.5|1|T||
20|Canjica com leite|canjica,mungunza|112|2.4|23.6||1.2|1.2|28|T||c
21|Flocos de milho com sal||370|7.3|80.8|1.6|1.6|5.3|272|T||
22|Flocos de milho sem sal||363|6.9|80.4|1.6|1.2|1.8|31|T||
23|Mingau de milho infantil (pó)||394|6.4|87.3||1.1|3.2|399|T||
24|Mistura de cereais para vitamina||381|8.9|81.6||2.1|5|1163|T||
25|Cereal de milho (corn flakes)|cereal,cereal matinal,cereal de milho,corn flakes,flocos de milho|365|7.2|83.8|9.5|1|4.1|655|T|!po30 cs4 xi30 pu9 cp40 ti40|c
26|Cereal de milho com açúcar|sucrilhos,cereal acucarado,cereal com acucar|377|4.7|88.8|35.3|0.7|2.1|405|T|!po30 cs4 xi30 cp40 ti40|c
27|Creme de arroz pó||386|7|83.9|0.1|1.2|1.1|1|T||
28|Creme de milho pó||333|4.8|86.1|1.7|1.6|3.7|594|T||
29|Curau de milho verde|curau|78|2.4|13.9||1.6|0.5|21|T||c
30|Mistura para curau||402|2.2|79.8||13.4|2.5|223|T||
31|Farinha de arroz enriquecida||363|1.3|85.5|0.2|0.3|0.6|17|T||
32|Farinha de centeio integral||336|12.5|73.3|2.5|1.8|15.5|41|T||
33|Farinha de milho|flocao de milho,flocao|351|7.2|79.1|1.6|1.5|5.5|45|T|!po42 cs12 cb6 cc3|c
34|Farinha de rosca||371|11.4|75.8|6.5|1.5|4.8|333|T||
35|Farinha de trigo||360|9.8|75.1|0.3|1.4|2.3|1|T||c
36|Farinha láctea||415|11.9|77.8||5.8|1.9|125|T||c
37|Lasanha massa fresca cozida||164|5.8|32.5|0.6|1.2|1.6|207|T||
38|Lasanha massa fresca crua||220|7|45.1|0.8|1.3|1.6|667|T||
39|Macarrão instantâneo (seco)|miojo,lamen,macarrao instantaneo|436|8.8|62.4|2.1|17.2|5.6|1516|T|!un80 pc80|c
40|Macarrão cru||371|10|77.9|1.4|1.3|2.9|7|T||c
41|Macarrão trigo cru com ovos||371|10.3|76.6|1.4|2|2.3|15|T||
42|Amido de milho|maisena,maizena|361|0.6|87.1|0|0|0.7|8|T||c
43|Fubá||353|7.2|78.9|0.7|1.9|4.7|0|T||c
44|Milho verde cru||138|6.6|28.6|9.6|0.6|3.9|1|T||
45|Milho em conserva|milho,milho verde,milho enlatado|98|3.2|17.1|5.3|2.4|4.6|260|T|!po172 cs24 cb17|c
46|Mingau tradicional pó||373|0.6|89.3||0.4|0.9|15|T||
47|Pamonha||171|2.6|30.7||4.8|2.4|132|T||c
48|Pão de forma de aveia|pao de aveia|343|12.3|59.6|10|5.7|6|606|T||c
49|Pão de soja||309|11.3|56.5|6.5|3.6|5.7|663|T||
50|Pão de forma de glúten||253|12|44.1|5.1|2.7|2.5|22|T||
51|Pão de forma de milho|pao de milho|292|8.3|56.4|6.5|3.1|4.3|507|T||c
52|Pão de forma integral|pao integral,pao de forma integral|253|9.4|49.9|5.1|3.7|6.9|506|T|!fa25|c
53|Pão francês|pao,pao de sal,paozinho,cacetinho|300|8|58.6|2|3.1|2.3|648|T|!po50 un50 me25 fa25|c
54|Pão sovado|pao doce|311|8.4|61.5|5.1|2.8|2.4|431|T||c
55|Pastel de carne cru||289|10.7|42|0.1|8.8|1|1309|T||
56|Pastel de carne|pastel|388|10.1|43.8|0.2|20.1|1|1040|T|!un32 me16 up8|c
57|Pastel de queijo cru||308|9.9|45.9|0.2|9.6|1.1|985|T||
58|Pastel de queijo||422|8.7|48.1|0.2|22.7|0.9|821|T|!un32|c
59|Massa de pastel crua||310|6.9|57.4|0.2|5.5|1.4|1344|T||
60|Massa de pastel frita||570|6|49.3|0.2|40.9|1.3|1175|T||
61|Pipoca com óleo|pipoca|448|9.9|70.3|0.8|15.9|14.3|4|T|!po30 ps10 pf24 pr14 pu10|c
62|Polenta|angu|103|2.3|23.3|0.5|0.3|2.4|442|T||c
63|Torrada|torrada de pao frances|377|10.5|74.6|2.5|3.3|3.4|829|T|!un8 po40|c
64|Abóbora cabotiá cozida|abobora,abobora cozida,jerimum,cabotia|48|1.4|10.8|4.6|0.7|2.5|1|T|!po70 cc9 cb18 cs36 es100 pe50|c
65|Abóbora cabotian crua||39|1.7|8.4|3.6|0.5|2.2|0|T||
66|Abóbora menina brasileira crua||14|0.6|3.3|1.4|0|1.2|0|T||
67|Abóbora moranga crua||12|1|2.7|1.1|0.1|1.7|0|T||
68|Abóbora moranga refogada||29|0.4|6|2.5|0.8|1.5|3|T|!cs30|
69|Abóbora pescoço crua||24|0.7|6.1|2.6|0.1|2.3|1|T||
70|Abobrinha cozida|abobrinha|15|1.1|3|1.9|0.2|1.6|1|T|!un335 cb15 cs30 es90 fa61 pe17|c
71|Abobrinha italiana crua||19|1.1|4.3|3.5|0.1|1.4|0|T||
72|Abobrinha refogada||24|1.1|4.2|2.7|0.8|1.4|2|T||c
73|Abobrinha paulista crua||31|0.6|7.9|6.4|0.1|2.6|1|T||
74|Acelga||21|1.4|4.6|1.4|0.1|1.1|1|T|!cs6 sv10 fo10|c
75|Agrião||17|2.7|2.3|0.4|0.2|2.1|7|T|!cs7 ra5 pr80|c
76|Aipo cru||19|0.8|4.3|1.9|0.1|1|10|T||
77|Alface americana||9|0.6|1.7|1.1|0.1|1|7|T|!po27 cc2 cb4 cs8 fo10 me100 ps30 pf60 pr50 un200 up130|c
78|Alface crespa|alface|11|1.3|1.7|0.5|0.2|1.8|3|T|!po27 cc2 cb4 cs8 fo10 me100 ps30 pf60 pr50 un200 up130|c
79|Alface lisa crua||14|1.7|2.4|0.7|0.1|2.3|4|T|!po27 cc2 cb4 cs8 fo10 me100 ps30 pf60 pr50 un200 up130|
80|Alface roxa crua||13|0.9|2.5|0.5|0.2|2|7|T|!po27 cc2 cb4 cs8 fo10 me100 ps30 pf60 pr50 un200 up130|
81|Alfavaca crua||29|2.7|5.2|0.6|0.5|4.1|5|T||
82|Alho||113|7|23.9|0.7|0.2|4.3|5|T|!un4.4 de4.4|c
83|Alho-poró cru||32|1.4|6.9|1.9|0.1|2.5|2|T||
84|Almeirão cru||18|1.8|3.3|0.5|0.2|2.6|2|T|!cs25 fo12|
85|Almeirão refogado||65|1.7|5.7|0.8|4.8|3.4|15|T|!cs25|c
86|Mandioquinha cozida|mandioquinha,batata baroa,batata salsa|80|0.9|18.9||0.2|1.8|2|T|!un80 cs35|c
87|Batata baroa crua||101|1|24||0.2|2.1|0|T||
88|Batata-doce cozida|batata doce|77|0.6|18.4|6|0.1|2.2|3|T|!po150 cs42 fa70 me177.5 un355|c
89|Batata-doce crua||118|1.3|28.2|5.9|0.1|2.6|9|T||
90|Batata chips|chips,batata palha|543|5.6|51.2|0.3|36.6|2.5|607|T|!po25 pc50|c
91|Batata cozida|batata,batata inglesa,batata assada|52|1.2|11.9|0.5|0|1.3|2|T|!un140 cc7.5 cb15 cs30 es80 me70 pe16 up70|c
92|Batata inglesa crua||64|1.8|14.7|0.7|0|1.2|0|T||
93|Batata frita|fritas|267|5|35.6|0.4|13.1|8.1|2|T|!po110 cs25 es65 ps78|c
94|Batata sauté||68|1.3|14.1|0.6|0.9|1.4|8|T||c
95|Berinjela cozida|berinjela|19|0.7|4.5|1.6|0.1|2.5|1|T|!po60|c
96|Berinjela crua||20|1.2|4.4|2.6|0.1|2.9|0|T||
97|Beterraba cozida|beterraba|32|1.3|7.2|5.8|0.1|1.9|23|T|!po43 cb10 cs20 es45 fa12 me62.5 ps168 un125 up75|c
98|Beterraba crua|beterraba ralada|49|1.9|11.1|7.8|0.1|3.4|10|T||c
99|Biscoito de polvilho|polvilho|438|1.3|80.5|3|12.2|1.2|98|T|!un3|c
100|Brócolis cozido|brocolis|25|2.1|4.4|0.9|0.5|3.4|2|T|!po60 cb5 cs10|c
101|Brócolis cru||25|3.6|4|1|0.3|2.9|3|T||
102|Cará cozido|cara,inhame cozido|78|1.5|18.9|0.3|0.1|2.6|1|T||c
103|Cará cru||96|2.3|23|0.4|0.1|7.3|0|T||
104|Caruru cru||34|3.2|6|0.7|0.6|4.5|14|T||
105|Catalonha crua||24|1.9|4.8|0.7|0.3|2|9|T||
106|Catalonha refogada||63|1.9|4.8|0.7|4.8|3.6|25|T||
107|Cebola||39|1.7|8.9|4|0.1|2.2|1|T|!fa6 me35 cc2.5 cb5 cs10 un70 up30|c
108|Cebolinha crua||20|1.9|3.4|1.1|0.3|3.5|2|T|!cs2.3 ra6.2|
109|Cenoura cozida||30|0.8|6.7|2.8|0.2|2.6|8|T|!po35 fa5 me50 un100 up46|c
110|Cenoura crua|cenoura,cenoura ralada|34|1.3|7.7|3.8|0.2|3.2|3|T|!po38 me60 cb6 cs12 un120 up55|c
111|Chicória crua||14|1.1|2.9|0.4|0.1|2.2|14|T||
112|Chuchu cozido|chuchu|19|0.4|4.8|1.8|0|1|2|T|!po57 sv45 cb10 cs20 es110 me115 pe30 un230 up145|c
113|Chuchu cru||17|0.7|4.1|1.5|0.1|1.3|0|T||
114|Coentro folhas desidratadas||309|20.9|48|6.7|10.4|37.3|18|T||
115|Couve crua||27|2.9|4.3|0.4|0.5|3.1|6|T|fo20|c
116|Couve refogada|couve,couve manteiga|90|1.7|8.7|0.6|6.6|5.7|11|T|!cs20 cc5 cb10 fo25|c
117|Couve-flor crua||23|1.9|4.5|1.7|0.2|2.4|3|T||
118|Couve-flor cozida|couve flor|19|1.2|3.9|2|0.3|2.1|2|T|!po69 cs25 ps100 ra60|c
119|Espinafre Nova Zelândia cru||16|2|2.6|0.3|0.2|2.1|17|T||
120|Espinafre refogado|espinafre|67|2.7|4.2|0.5|5.4|2.5|47|T||c
121|Farinha de mandioca crua||361|1.6|87.9|3.9|0.3|6.4|1|T||
122|Farinha de mandioca|farinha|365|1.2|89.2|4|0.3|6.5|10|T|!cs16 cf3 cc5 cb10|c
123|Farinha de puba||360|1.6|87.3|3.9|0.5|4.2|4|T||
124|Fécula de mandioca||331|0.5|81.1|3.1|0.3|0.6|2|T||
125|Feijão broto cru||39|4.2|7.8|5.4|0.1|2|2|T||
126|Inhame cru||97|2.1|23.2|0.4|0.2|1.7|0|T||
127|Jiló cru||27|1.4|6.2|3.7|0.2|4.8|0|T||
128|Jurubeba crua||126|4.4|23.1||3.9|23.9|1|T||
129|Mandioca cozida|mandioca,aipim,macaxeira|125|0.6|30.1|1.3|0.3|1.6|1|T|!po128 cs30 sv60 pe100|c
130|Mandioca crua||151|1.1|36.2|1.6|0.3|1.9|2|T||
131|Farofa pronta|farofa|406|2.1|80.3|3.6|9.1|7.8|575|T|!cs15 sv45 po30|c
132|Mandioca frita|aipim frito,macaxeira frita|300|1.4|50.3|2.2|11.2|1.9|9|T|!po80 cs35 pe80|c
133|Manjericão cru||21|2|3.6|0.4|0.4|3.3|4|T||
134|Maxixe cru||14|1.4|2.7|1.2|0.1|2.2|11|T||
135|Mostarda folha crua||18|2.1|3.2|0.9|0.2|1.9|3|T||
136|Nhoque de batata|nhoque,gnocchi|181|5.9|36.8|1.6|1.9|1.8|7|T|!po200 cs30 pr200|c
137|Nabo cru||18|1.2|4.1|2.4|0.1|2.6|2|T||
138|Palmito juçara em conserva||23|1.8|4.3||0.4|3.1|514|T|!un100 cs15|c
139|Palmito em conserva|palmito,palmito pupunha|29|2.5|5.5||0.5|2.5|563|T|!un100 cs15|c
140|Pão de queijo||363|5.1|34.2|1.3|24.6|0.6|773|T|!un20 po58 up10 ug50|c
141|Pão de queijo cru||295|3.6|38.5|1.5|14|1|405|T||
142|Pepino||10|0.9|2|0.9|0|1.1|0|T|!cs18 cc4.5 cb9 fa3 me50 un100|c
143|Pimentão amarelo||28|1.2|6|4.2|0.4|1.9|0|T|!po56 cs13 fa6 me27.5 un55 up38|c
144|Pimentão verde|pimentao|21|1.1|4.9|2.5|0.1|2.6|0|T|!po56 cs13 fa6 me27.5 un55 up38|c
145|Pimentão vermelho||23|1|5.5|3.8|0.1|1.6|0|T|!po56 cs13 fa6 me27.5 un55 up38|c
146|Polvilho doce||351|0.4|86.8|3.3|0|0.2|2|T||
147|Quiabo||30|1.9|6.4|1.3|0.3|4.6|1|T|!un18|c
148|Rabanete cru||14|1.4|2.7|1.5|0.1|2.2|11|T||
149|Repolho cru|repolho|17|0.9|3.9|2.2|0.1|1.9|4|T|!po60 cc2.5 cb5 cs10 es25 fo26|c
150|Repolho roxo cru||31|1.9|7.2|3.7|0.1|2|2|T||
151|Repolho roxo refogado||42|1.8|7.6|3.6|1.2|1.8|3|T||
152|Rúcula||13|1.8|2.2|1.2|0.1|1.7|9|T|ra6|c
153|Salsinha|salsa,cheiro verde|33|3.3|5.7|0.8|0.6|1.9|2|T||c
154|Seleta de legumes enlatada||57|3.4|12.7|4.2|0.4|3.1|398|T|!cs24|
155|Serralha crua||30|2.7|4.9|1.4|0.7|3.5|19|T||
156|Taioba crua||34|2.9|5.4|1.6|0.9|4.5|1|T||
157|Tomate||15|1.1|3.1|2.1|0.2|1.2|1|T|!un100 me50 cc7.5 cb15 cs30 fa15 po80 up50|c
158|Extrato de tomate||61|2.4|15|9.7|0.2|2.8|498|T||
159|Molho de tomate|molho|38|1.4|7.7|5.2|0.9|3.1|418|T|!cs20 cb17 sv45|c
160|Purê de tomate||28|1.4|6.9|3.7|0|1|104|T||
161|Tomate salada||21|0.8|5.1|3.4|0|2.3|5|T||
162|Vagem crua||25|1.8|5.3|2.5|0.2|2.4|0|T||
163|Abacate||96|1.2|6|0.5|8.4|6.3|0|T|!me215 cs45 po45 un430 up370|c
164|Abacaxi||48|0.9|12.3|9.2|0.1|1|0|T|!fa75 me375 po130 un750 up480|c
165|Polpa de abacaxi||31|0.5|7.8|5.9|0.1|0.3|1|T||
166|Abiu||62|0.8|14.9||0.7|1.7|0|T||
167|Açaí com xarope de guaraná|acai,acai na tigela,acai com guarana|110|0.7|21.5|15.3|3.7|1.7|15|T|!po202 cm187 cp273 ti300 un300|c
168|Açaí puro (polpa)|acai puro,polpa de acai|58|0.8|6.2||3.9|2.6|5|T|!po100 un100|c
169|Acerola||33|0.9|8||0.2|1.5|0|T|!po224 un12|
170|Polpa de acerola||22|0.6|5.5||0|0.7|1|T||
171|Ameixa calda enlatada||183|0.4|46.9|45|0|0.5|3|T||
172|Ameixa||53|0.8|13.9|12.1|0|2.4|0|T|!un42 po30 up34|c
173|Ameixa em calda enlatada drenada||177|1|47.7|45.8|0.3|4.5|3|T||
174|Atemóia||97|1|25.3|18.4|0.3|2.1|1|T||
175|Banana-da-terra||128|1.4|33.7|15.9|0.2|1.5|0|T|!un150|c
176|Doce de banana em barra||280|2.2|75.7|53.3|0.1|3.8|10|T||
177|Banana figo||105|1.1|27.8|14.9|0.1|2.8|0|T||
178|Banana-maçã||87|1.8|22.3|11.9|0.1|2.6|0|T|!un75 fa26 po86 up56.3|c
179|Banana-nanica|banana dagua,banana caturra|92|1.4|23.8|12.7|0.1|1.9|0|T|!un100 fa26 po86 up75|c
180|Banana-ouro||112|1.5|29.3|15.7|0.2|2|0|T|!un56.3 fa26 po86|c
181|Banana pacova||78|1.2|20.3|10.9|0.1|2|1|T||
182|Banana-prata|banana|98|1.3|26|13.9|0.1|2|0|T|!un75 up56.3 me37.5 fa26 po86 ug100|c
183|Cacau||74|1|19.4||0.1|2.2|1|T||
184|Cajá-Manga||46|1.3|11.4||0|2.6|1|T||
185|Polpa de cajá||26|0.6|6.4||0.2|1.4|7|T||
186|Caju||43|1|10.3||0.3|1.7|3|T|!un90 up80|c
187|Polpa de caju||37|0.5|9.4||0.2|0.8|4|T||
188|Suco concentrado de caju||45|0.4|10.7||0.2|0.6|45|T|!cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50|l
189|Caqui||71|0.4|19.3|13|0.1|6.5|2|T|!un110 me55 up85|c
190|Carambola||46|0.9|11.5|6.8|0.2|2|4|T|!un75|c
191|Ciriguela||76|1.4|18.9||0.4|3.9|2|T||
192|Cupuaçu||49|1.2|10.4||1|3.1|3|T||
193|Polpa de cupuaçu||49|0.8|11.4||0.6|1.6|1|T||
194|Figo||41|1|10.2|8.6|0.2|1.8|0|T|!un55|c
195|Figo enlatado em calda||184|0.6|50.3|45.5|0.1|2|7|T||
196|Fruta-pão||67|1.1|17.2|7|0.2|5.5|1|T||
197|Goiaba branca||52|0.9|12.4|7.7|0.5|6.3|0|T|!un170 me85 up50|c
198|Goiabada cremosa||269|0.6|74.1|52.2|0|3.7|4|T||
199|Goiabada|goiabada cascao|286|0.4|78.7|55.4|0.1|4.4|11|T|!po40 fa40|c
200|Goiaba vermelha|goiaba|54|1.1|13|8.1|0.4|6.2|0|T|!un170 me85 up50|c
201|Graviola||62|0.8|15.8|12.7|0.2|1.9|4|T||
202|Polpa de graviola||38|0.6|9.8|7.9|0.1|1.2|3|T||
203|Jabuticaba||58|0.6|15.3||0.1|2.3|0|T||
204|Jaca||88|1.4|22.5|18.5|0.3|2.4|2|T|!po132|
205|Jambo||27|0.9|6.5||0.1|5.1|22|T||
206|Jamelão||41|0.5|10.6||0.1|1.8|1|T||
207|Kiwi||51|1.3|11.5|7.1|0.6|2.7|0|T|!un94 ro11|c
208|Laranja baía||45|1|11.5|9.2|0.1|1.1|0|T|!un180 me90 po144 up90|
209|Suco de laranja baía||37|0.7|8.7|7|0|0|0|T|!cp240 cm150 cg300 cr250 xi200 ca300 la350 cs15 xc50|l
210|Laranja da terra||51|1.1|12.9|10.3|0.2|4|1|T|!po144 me90 un180 up90|
211|Suco de laranja da terra||41|0.7|9.6|7.8|0.1|1|0|T|!cp240 cm150 cg300 cr250 xi200 ca300 la350 cs15 xc50|l
212|Laranja lima||46|1.1|11.5|9.2|0.1|1.8|1|T|!po144 me90 un180 up90|
213|Suco de laranja lima||39|0.7|9.2|7.4|0.1|0.4|0|T|!cp240 cm150 cg300 cr250 xi200 ca300 la350 cs15 xc50|l
214|Laranja-pera|laranja|37|1|8.9|7.1|0.1|0.8|0|T|!un180 me90 po144 up90|c
215|Suco de laranja|suco de laranja natural|33|0.7|7.6|6.1|0.1|0|0|T|!cp240 cm150 cg300 cr250 xi200 ca300 la350 cs15 xc50|cl
216|Laranja valência||46|0.8|11.7|9.3|0.2|1.7|1|T|!po144 me90 un180 up90|
217|Suco de laranja valência||36|0.5|8.6|6.9|0.1|0.4|0|T|!cp240 cm150 cg300 cr250 xi200 ca300 la350 cs15 xc50|l
218|Suco de limão cravo||14|0.3|5.2|1|0|0|0|T|!cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50|l
219|Suco de limão puro||22|0.6|7.3|1.5|0.1|0|0|T|!cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50|cl
220|Limão||32|0.9|11.1|1.8|0.1|1.2|1|T|!un84 me42 po252|c
221|Maçã argentina||63|0.2|16.6|12.5|0.2|2|1|T|!un150 me75 po130 up90|c
222|Maçã|maca fuji,maca gala|56|0.3|15.2|11.4|0|1.3|0|T|!un150 me75 po130 up90|c
223|Macaúba||404|2.1|13.9||40.7|13.4|1|T||
224|Mamão doce em calda drenado||196|0.2|54|50.5|0.1|1.3|3|T||
225|Mamão formosa||45|0.8|11.6|8.4|0.1|1.8|3|T|!fa170 po160|c
226|Mamão papaia|mamao,papaia,papaya|40|0.5|10.4|7.5|0.1|1|2|T|!me155 fa170 pe120 un310 up270|c
227|Mamão verde doce em calda drenado||209|0.3|57.6|53.9|0.1|1.2|5|T||
228|Manga haden||64|0.4|16.7|15.2|0.3|1.6|1|T|!po110 fa22 me70 un200|c
229|Manga palmer|manga|72|0.4|19.4|17.7|0.2|1.6|2|T|!po110 me70 un200|c
230|Polpa de manga||48|0.4|12.5|11.4|0.2|1.1|7|T||
231|Manga tommy||51|0.9|12.8|11.7|0.2|2.1|0|T|!po110 me70 un200|c
232|Maracujá||68|2|12.3|5.9|2.1|1.1|2|T|!un45|c
233|Polpa de maracujá||39|0.8|9.6|9.5|0.2|0.5|8|T||
234|Suco concentrado de maracujá||42|0.8|9.6|9.5|0.2|0.4|22|T|!cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50|l
235|Melancia||33|0.9|8.1|6.7|0|0.1|0|T|!fa200 pe150 po296|c
236|Melão||29|0.7|7.5|6.7|0|0.3|11|T|!fa90 me330 po230 un660|c
237|Mexerica murcote||58|0.9|14.9|11.8|0.1|3.1|1|T|!un135 up100|c
238|Mexerica Rio||37|0.7|9.3|7.4|0.1|2.7|2|T|!un135 up100|
239|Morango||30|0.9|6.8|4.3|0.3|1.7|0|T|!po120 un12 up7|c
240|Nêspera||43|0.3|11.5||0|3|0|T||
241|Pequi||205|2.3|13||18|19|0|T||
242|Pera park||61|0.2|16.1|10.3|0.2|3|1|T|!un130 me65|c
243|Pera|pera williams|53|0.6|14|9|0.1|3|0|T|!un130 me65|c
244|Pêssego||36|0.8|9.3|8.2|0|1.4|0|T|!un60 po226 up32|c
245|Pêssego enlatado em calda||63|0.7|16.9|13.4|0|1|3|T||
246|Pinha||88|1.5|22.4|16.3|0.3|3.4|1|T||
247|Pitanga||41|0.9|10.2||0.2|3.2|2|T||
248|Polpa de pitanga||19|0.3|4.8||0.1|0.7|5|T||
249|Romã||56|0.4|15.1|11|0|0.4|1|T||
250|Tamarindo||276|3.2|72.5|45|0.5|6.4|0|T||
251|Mexerica poncã|mexerica,tangerina,bergamota,ponkan|38|0.8|9.6|7.6|0.1|0.9|0|T|!un135 me67.5 up100|c
252|Suco de tangerina Poncã||36|0.5|8.8|8.6|0|0|0|T|!cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50|l
253|Tucumã||262|2.1|26.5||19.1|12.7|4|T||
254|Umbu||37|0.8|9.4||0|2|0|T||
255|Polpa de umbu||34|0.5|8.8||0.1|1.3|6|T||
256|Uva verde (itália)|uva verde,uva italia|53|0.7|13.6|11.6|0.2|0.9|0|T|!po99.2 ch170 un8 up4|c
257|Uva rubi|uva,uva roxa|49|0.6|12.7|10.9|0.2|0.9|8|T|!po99.2 ch170 un8 up4|c
258|Suco concentrado de uva||58|0|14.7|14.1|0|0.2|10|T|!cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50|l
259|Azeite de dendê||884|0|0|0|100|0||T||
260|Azeite de oliva|azeite|884|0|0|0|100|0||T|!cs8 cf1 cc2 cb5 po7.6|c
261|Manteiga com sal|manteiga|726|0.4|0.1|0|82.4|0|579|T|!cc8 cb23 cs32 po9.8|c
262|Manteiga sem sal||758|0.4|0|0|86|0|4|T|!cc8 cb23 cs32 po9.8|c
263|Margarina com sal|margarina|596|0|0|0|67.4|0|894|T|!cc8 cb23 cs32 po9.8|c
264|Margarina com óleo hidrogenado sem sal (80% de gordura)||723|0|0|0|81.7|0|78|T|!po9.8 cc8 cb23 cs32|
265|Margarina com óleo interesterificado com sal (65% de gordura)||594|0|0|0|67.2|0|561|T|!po9.8 cc8 cb23 cs32|
266|Margarina com óleo interesterificado sem sal (65% de gordura)||593|0|0|0|67.1|0|33|T|!po9.8 cc8 cb23 cs32|
267|Óleo de babaçu||884|0|0|0|100|0||T||
268|Óleo de canola||884|0|0|0|100|0||T||c
269|Óleo de girassol||884|0|0|0|100|0||T||
270|Óleo de milho||884|0|0|0|100|0||T||
271|Óleo de pequi||884|0|0|0|100|0||T||
272|Óleo de soja|oleo|884|0|0|0|100|0||T|!cs8 cf1 cc2|c
273|Abadejo filé assado||112|23.5|0|0|1.2|0|334|T||
274|Abadejo filé cozido||91|19.3|0|0|0.9|0|189|T||
275|Abadejo filé cru||59|13.1|0|0|0.4|0|79|T||
276|Abadejo filé grelhado||130|27.6|0|0|1.3|0|305|T||
277|Atum em óleo|atum,atum em lata,atum enlatado|166|26.2|0|0|6|0|362|T|!po112 la120 cs20|c
278|Atum fresco cru||118|25.7|0|0|0.9|0|30|T||
279|Bacalhau salgado cru||136|29|0|0|1.3|0|13585|T||
280|Bacalhau salgado refogado||140|24|1.2|0|3.6|0|1256|T||
281|Cação posta com farinha de trigo frita||208|25|3.1|0.3|10|0.5|160|T||
282|Cação posta cozida||116|25.6|0|0|0.7|0|115|T||
283|Cação posta crua||83|17.9|0|0|0.8|0|176|T||
284|Camarão cozido|camarao|90|19|0|0|1|0|367|T|!po190|c
285|Camarão Rio Grande grande cru||47|10|0|0|0.5|0|201|T||
286|Camarão Sete Barbas sem cabeça com casca frito||231|18.4|2.9|0.2|15.6|0|99|T||
287|Caranguejo cozido||83|18.5|0|0|0.4|0|360|T||
288|Corimba cru||128|17.4|0|0|6|0|47|T||
289|Corimbatá assado||261|19.9|0|0|19.6|0|40|T||
290|Corimbatá cozido||239|20.1|0|0|16.9|0|37|T||
291|Corvina de água doce crua||101|18.9|0|0|2.2|0|45|T||
292|Corvina do mar crua||94|18.6|0|0|1.6|0|68|T||
293|Corvina grande assada||147|26.8|0|0|3.6|0|85|T||
294|Corvina grande cozida||100|23.4|0|0|2.6|0|68|T||
295|Dourada de água doce fresca||131|18.8|0|0|5.6|0|40|T||
296|Lambari cru||131|16.8|0|0|6.5|0|48|T||
297|Lambari frito||327|28.4|0|0|22.8|0|65|T||
298|Lambari fresco cru||152|15.7|0|0|9.4|0|41|T||
299|Manjuba com farinha de trigo frita||344|23.4|10.2|0.9|22.6|0.4|37|T||
300|Manjuba frita||349|30.1|0|0|24.5|0|41|T||
301|Merluza assada|merluza,peixe,peixe assado,file de peixe,file de merluza|122|26.6|0|0|0.9|0|120|T|!po120 fi120|c
302|Merluza filé cru||89|16.6|0|0|2|0|80|T||
303|Merluza filé frito||192|26.9|0|0|8.5|0|90|T||
304|Pescada branca crua||111|16.3|0|0|4.6|0|76|T||
305|Pescada frita|peixe frito,pescada|223|27.4|0|0|11.8|0|107|T|!po120 fi120|c
306|Pescada filé com farinha de trigo frito||283|21.4|5|0.4|19.1|0|91|T||
307|Pescada filé cru||107|16.6|0|0|4|0|77|T||
308|Pescada filé frito||154|28.6|0|0|3.6|0|115|T||
309|Pescada filé molho escabeche||142|11.8|5|0.4|8|0.8|51|T||
310|Pescadinha crua||76|15.5|0|0|1.1|0|120|T||
311|Pintado assado||192|36.5|0|0|4|0|81|T||
312|Pintado cru||91|18.6|0|0|1.3|0|43|T||
313|Pintado grelhado||152|30.8|0|0|2.3|0|53|T||
314|Porquinho cru||93|20.5|0|0|0.6|0|67|T||
315|Salmão filé com pele fresco grelhado||229|23.9|0|0|14|0|85|T||
316|Salmão cru (sashimi)|sashimi,sashimi de salmao,salmao cru|170|19.3|0|0|9.7|0|64|T|!po90 un15 fa15|c
317|Salmão grelhado|salmao|243|26.1|0|0|14.5|0|96|T|!po120 fi120 pe120|c
318|Sardinha assada||164|32.2|0|0|3|0|74|T|!un41.5|c
319|Sardinha em óleo|sardinha,sardinha em lata,sardinha enlatada|285|15.9|0|0|24|0|666|T|!po41.5 un41.5 la84|c
320|Sardinha frita||257|33.4|0|0|12.7|0|60|T||c
321|Sardinha inteira crua||114|21.1|0|0|2.6|0|60|T||
322|Tucunaré filé cru||88|18|0|0|1.2|0|57|T||
323|Apresuntado||129|13.4|2.9|0|6.7|0|943|T|!fa15|
324|Caldo de carne tablete||241|7.8|15.1||16.6|0.6|22180|T||
325|Caldo de galinha tablete||251|6.3|10.6||20.4|11.8|22300|T||
326|Carne moída cozida|carne moida,carne moida refogada,patinho moido|212|26.7|0|0|10.9|0|52|T|!cs25 cb12.5 po63|c
327|Acém moído cru||137|19.4|0|0|5.9|0|49|T||
328|Acém cozido|acem,carne de panela,carne cozida|215|27.3|0|0|10.9|0|56|T|!po100 pe50 cs25|c
329|Acém sem gordura cru||144|20.8|0|0|6.1|0|50|T||
330|Almôndegas cruas||189|12.3|9.8|0.8|11.2|0|621|T||
331|Almôndega frita|almondega|272|18.2|14.3|1.2|15.8|0|1030|T|!po100 un50 up30|c
332|Bucho cozido||133|21.6|0|0|4.5|0|38|T||
333|Bucho cru||137|20.5|0|0|5.5|0|45|T||
334|Capa de contrafilé com gordura crua||217|19.2|0|0|15|0|58|T||
335|Capa de contrafilé com gordura grelhada||312|30.7|0|0|20|0|81|T||c
336|Capa de contrafilé sem gordura crua||131|21.5|0|0|4.3|0|79|T||
337|Capa de contrafilé sem gordura grelhada||239|35.1|0|0|9.9|0|83|T||
338|Charque cozido|charque|263|36.4|0|0|11.9|0|1443|T||c
339|Charque cru||249|22.7|0|0|16.8|0|5875|T||
340|Bife à milanesa|carne a milanesa|352|20.6|12.2|1.1|24|0.4|77|T|!po120 bi120 un120|c
341|Contrafilé de costela cru||202|19.8|0|0|13.1|0|39|T||
342|Contrafilé de costela grelhado||275|29.9|0|0|16.3|0|51|T||
343|Contrafilé com gordura cru||206|21.1|0|0|12.8|0|44|T||
344|Contrafilé com gordura grelhado||278|32.4|0|0|15.5|0|57|T|!bi100|c
345|Contrafilé sem gordura cru||157|24|0|0|6|0|53|T||
346|Contrafilé grelhado|contrafile,contra file|194|35.9|0|0|4.5|0|58|T|!bi100|c
347|Costela bovina assada|costela,costela de boi|373|28.8|0|0|27.7|0|92|T|!po120 pe40|c
348|Costela crua||358|16.7|0|0|31.8|0|70|T||
349|Coxão duro sem gordura cozido||217|31.9|0|0|8.9|0|41|T||
350|Coxão duro sem gordura cru||148|21.5|0|0|6.2|0|49|T||
351|Coxão mole sem gordura cozido||219|32.4|0|0|8.9|0|44|T||
352|Coxão mole sem gordura cru||169|21.2|0|0|8.7|0|61|T||
353|Cupim assado|cupim|330|28.6|0|0|23|0|72|T||c
354|Cupim cru||221|19.5|0|0|15.3|0|47|T||
355|Fígado cru||141|20.7|1.1|0|5.4|0|76|T||
356|Fígado bovino grelhado|figado,bife de figado|225|29.9|4.2|0|9|0|82|T||c
357|Filé mignon sem gordura cru||143|21.6|0|0|5.6|0|49|T||
358|Filé-mignon grelhado|file mignon|220|32.8|0|0|8.8|0|58|T|!bi100|c
359|Flanco (carne) sem gordura cozido||196|29.4|0|0|7.8|0|42|T||
360|Flanco (carne) sem gordura cru||141|20|0|0|6.2|0|54|T||
361|Fraldinha cozida|fraldinha|338|24.2|0|0|26|0|39|T||c
362|Fraldinha com gordura crua||221|17.6|0|0|16.1|0|51|T||
363|Lagarto cozido|lagarto|222|32.9|0|0|9.1|0|48|T||c
364|Lagarto cru||135|20.5|0|0|5.2|0|54|T||
365|Língua (carne) cozida||315|21.4|0|0|24.8|0|59|T||
366|Língua (carne) crua||215|17.1|0|0|15.8|0|73|T||
367|Maminha crua||153|20.9|0|0|7|0|37|T||
368|Maminha grelhada|maminha|153|30.7|0|0|2.4|0|58|T|!bi100|c
369|Miolo de alcatra sem gordura cru||163|21.6|0|0|7.8|0|43|T||
370|Alcatra grelhada|alcatra,bife,carne,bife grelhado,carne bovina,carne vermelha,bife de alcatra,bife acebolado,churrasco|241|31.9|0|0|11.6|0|52|T|!bi100|c
371|Músculo cozido|musculo|194|31.2|0|0|6.7|0|62|T||c
372|Músculo (carne) sem gordura cru||142|21.6|0|0|5.5|0|66|T||
373|Paleta (carne) com gordura crua||159|21.4|0|0|7.5|0|65|T||
374|Paleta (carne) sem gordura cozida||194|29.7|0|0|7.4|0|58|T||
375|Paleta (carne) sem gordura crua||141|21|0|0|5.7|0|66|T||
376|Patinho sem gordura cru||133|21.7|0|0|4.5|0|49|T||
377|Patinho grelhado|patinho,bife de patinho|219|35.9|0|0|7.3|0|60|T|!bi100|c
378|Peito (carne) sem gordura cozido||338|22.2|0|0|27|0|56|T||
379|Peito (carne) sem gordura cru||259|17.6|0|0|20.4|0|64|T||
380|Picanha com gordura crua||213|18.8|0|0|14.7|0|38|T||
381|Picanha com gordura grelhada|picanha|289|26.4|0|0|19.5|0|60|T|!bi100|c
382|Picanha sem gordura crua||134|21.3|0|0|4.7|0|61|T||
383|Picanha sem gordura grelhada||238|31.9|0|0|11.3|0|61|T|!bi100|c
384|Carne-seca cozida|carne seca,carne de sol|313|26.9|0|0|21.9|0|1943|T|!po80 cs25|c
385|Carne-seca crua||313|19.7|0|0|25.4|0|4440|T||
386|Coxinha de frango|coxinha|283|9.6|34.5|0.1|11.8|5|532|T|!un50 up20 ug100|c
387|Croquete de carne cru||246|12|13.9|1.2|15.6|0|711|T||
388|Croquete de carne frito||347|16.9|18.1|1.6|22.7|0|916|T||
389|Empada de frango|empada,empadinha|358|6.9|47.5|0.2|15.6|2.2|525|T|!un55 me27.5 up12 po55|c
390|Empada de frango pré-cozida||377|7.3|35.5|0.1|22.9|2.2|771|T||
391|Asa de frango com pele crua||213|18.1|0|0|15.1|0|96|T||
392|Frango caipira inteiro com pele cozido||243|23.9|0|0|15.6|0|56|T||
393|Frango caipira inteiro sem pele cozido||196|29.6|0|0|7.7|0|53|T||
394|Coração de frango cru||222|12.6|0|0|18.6|0|95|T||
395|Coração de frango grelhado|coracao de frango,coracao|207|22.4|0.6|0|12.1|0|128|T|!po80 un5 cs50|c
396|Coxa de frango assada|coxa de frango,coxa|215|28.5|0.1|0|10.4|0|95|T|!un55|c
397|Coxa de frango com pele crua||161|17.1|0|0|9.8|0|95|T||
398|Coxa de frango sem pele cozida||167|26.9|0|0|5.8|0|64|T||
399|Coxa de frango sem pele crua||120|17.8|0|0|4.9|0|98|T||
400|Fígado de frango cru||106|17.6|0|0|3.5|0|82|T||
401|Frango à milanesa|frango empanado,file de frango a milanesa,file de frango empanado|221|28.5|7.5|0.6|7.8|1.1|122|T|!fi140 po80|c
402|Frango inteiro com pele cru||226|16.4|0|0|17.3|0|63|T||
403|Frango assado sem pele|frango assado|187|28|0|0|7.5|0|70|T|!po100 pe55|c
404|Frango cozido sem pele|frango cozido|170|25|0|0|7.1|0|51|T|!po100 pe55|c
405|Frango inteiro sem pele cru||129|20.6|0|0|4.6|0|73|T||
406|Peito de frango com pele assado||212|33.4|0|0|7.6|0|56|T||
407|Peito de frango com pele cru||149|20.8|0|0|6.7|0|62|T||
408|Peito de frango cozido|frango desfiado,peito de frango desfiado|163|31.5|0|0|3.2|0|36|T|!fi100 cs20 sv40 po100|c
409|Peito de frango sem pele cru||119|21.5|0|0|3|0|56|T||
410|Peito de frango grelhado|frango,peito de frango,file de frango,frango grelhado,bife de frango,file de peito de frango|159|32|0|0|2.5|0|50|T|!fi100 po100 cs20 sv40 bi100 un100|c
411|Sobrecoxa assada com pele|sobrecoxa,sobrecoxa de frango|260|28.7|0|0|15.2|0|96|T|!po65 un65|c
412|Sobrecoxa de frango com pele crua||255|15.5|0|0|20.9|0|68|T||
413|Sobrecoxa assada sem pele||233|29.2|0|0|12|0|106|T|!po65 un65|c
414|Sobrecoxa de frango sem pele crua||162|17.6|0|0|9.6|0|80|T||
415|Hambúrguer bovino cru||215|13.2|4.2|0.4|16.2|0|869|T||
416|Hambúrguer bovino frito||258|20|6.3|0.5|17|0|1252|T|!un56|c
417|Hambúrguer bovino grelhado|hamburguer,carne de hamburguer|210|13.2|11.3|1|12.4|0|1090|T|!un56|c
418|Linguiça de frango crua||218|14.2|0|0|17.4|0|1126|T||
419|Linguiça de frango frita||245|18.3|0|0|18.5|0|1374|T|!fa10 go60|
420|Linguiça de frango grelhada|linguica de frango|244|18.2|0|0|18.4|0|1351|T|!po60 go60 un60|c
421|Linguiça de porco crua||227|16.1|0|0|17.6|0|1176|T|!fa10 go60|
422|Linguiça de porco frita||280|20.5|0|0|21.3|0|1432|T|!fa10 go60 cs22 sv36|
423|Linguiça de porco grelhada|linguica,linguica toscana,linguica calabresa,calabresa|296|23.2|0|0|21.9|0|1456|T|!po60 go60 un60 fa10 cs22|c
424|Mortadela||269|12|5.8|0|21.6|0|1212|T|!fa15 po62|c
425|Peru assado|peru|163|26.2|0|0|5.7|0|628|T||c
426|Peru cru||94|18.1|0|0|1.8|0|711|T||
427|Bisteca de porco crua||164|21.5|0|0|8|0|54|T||
428|Bisteca de porco frita||311|33.7|0|0|18.5|0|63|T||
429|Bisteca de porco grelhada|bisteca|280|28.9|0|0|17.4|0|51|T|!po100 un100|c
430|Costela de porco assada|costelinha,costelinha de porco|402|30.2|0|0|30.3|0|63|T|!po100 pe25|c
431|Costela de porco crua||256|18|0|0|19.8|0|88|T||
432|Lombo de porco assado|lombo,carne de porco|210|35.7|0|0|6.4|0|39|T|!po95 fa95|c
433|Lombo de porco cru||176|22.6|0|0|8.8|0|53|T||
434|Orelha de porco salgada crua||258|18.5|0|0|19.9|0|616|T||
435|Pernil assado|pernil|262|32.1|0|0|13.9|0|62|T||c
436|Pernil de porco cru||186|20.1|0|0|11.1|0|102|T||
437|Rabo de porco salgado cru||377|15.6|0|0|34.5|0|1158|T||
438|Presunto com capa de gordura||128|14.4|1.4|0|6.8|0|1021|T|!fa15|c
439|Presunto||94|14.3|2.1|0|2.7|0|1039|T|!fa15|c
440|Quibe assado||136|14.6|12.9|1.1|2.7|1.9|40|T||c
441|Quibe cru||109|12.4|10.8|0.9|1.7|1.6|39|T||
442|Quibe frito|quibe,kibe|254|14.9|12.3|1.1|15.8|0|836|T|!un50 up12|c
443|Salame||398|25.8|2.9|0|30.6|0|1574|T|!fa20 po20|c
444|Toucinho cru||593|11.5|0|0|60.3|0|50|T||
445|Torresmo||697|27.3|0|0|64.3|0|125|T|!po30 cs15|c
446|Bebida láctea pêssego||55|2.1|7.6|7.6|1.9|0.3|46|T|!cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50|l
447|Creme de leite||221|1.5|4.5|4.5|22.5|0|52|T|!cs15|c
448|Iogurte natural integral|iogurte,iogurte natural|51|4.1|1.9|1.9|3|0|52|T|!pt170 cm150 cr240 cg300 cp240 cs15 gf200|c
449|Iogurte natural desnatado|iogurte desnatado|41|3.8|5.8|5.8|0.3|0|60|T|!pt170 cm150 cp240 cs15 gf200|c
451|Iogurte de morango||70|2.7|9.7|9.7|2.3|0.2|38|T|!pt170 cm150 cp240 cg300 cr240 cs15 gf200|c
452|Iogurte de pêssego||68|2.5|9.4|9.4|2.3|0.7|37|T|!pt170 cm150 cp240 cg300 cr240 cs15 gf200|c
453|Leite condensado||313|7.7|57|57|6.7|0|94|T|!cs15 cb10 cc2|c
454|Leite de cabra||66|3.1|5.2|5.2|3.8|0|74|T|!cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50|l
455|Achocolatado pronto|achocolatado,leite com chocolate,toddynho|83|2.1|14.2|13.1|2.2|0.6|72|T|!cp240 cm150 cg300 cr250 xi200 ca300 la350 cs15 xc50|cl
456|Leite em pó desnatado||362|34.7|53|53|0.9|0|432|T|!cs10|c
459|Leite em pó integral|leite em po,leite ninho|497|25.4|39.2|39.2|26.9|0|323|T|!cs16 cb9|c
460|Leite fermentado|yakult|70|1.9|15.7|15.7|0.1|0|33|T|!po80 un80 cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50|cl
461|Queijo minas frescal|queijo minas,queijo branco,queijo frescal|264|17.4|3.2|2.2|20.2|0|31|T|!fa45 po50|c
462|Queijo minas meia cura|queijo meia cura,queijo canastra|321|21.2|3.6|2.5|24.6|0|501|T||c
463|Queijo muçarela|queijo,mucarela,mussarela,queijo mussarela,mozarela,mozzarella|330|22.6|3|1.4|25.2|0|581|T|!fa20 po45|c
464|Queijo parmesão|parmesao,queijo ralado|453|35.6|1.7|0.4|33.5|0|1844|T|!cs15 cb8 cc4 cf2 po30|c
465|Queijo pasteurizado||303|9.4|5.7|2.7|27.4|0|780|T||
466|Petit suisse de morango|danoninho,petit suisse|121|5.8|18.5|18.5|2.8|0|412|T|!po40 un40|c
467|Queijo prato||360|22.7|1.9|1.9|29.1|0|580|T|!fa15 po30|c
468|Requeijão cremoso|requeijao|257|9.6|2.4|1.6|23.4|0|558|T|!cs30 cf3.8 cc10 cb15 po45|c
469|Ricota||140|12.6|3.8|0.3|8.1|0|283|T|!fa35 po100|c
470|Isotônico|gatorade|26|0|6.4|5.2|0|0|44|T|!un500 cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50 gf500|cl
471|Café sem açúcar|cafe,cafe preto,cafezinho,cafe coado,cafe expresso,expresso,espresso|9|0.7|1.5|0|0.1|0|1|T|!xc50 cm150 cr250 cg300 cp240 xi200 ca300 la350 cs15|cl
472|Cachaça|pinga,aguardente|216|0|0|0|0|0|3|T|!do50|cl
473|Caldo de cana|garapa|65|0|18.2|18.2|0|0.1|0|T|!cp240 cm150 cg300 cr250 xi200 ca300 la350 cs15 xc50|cl
474|Cerveja|chope,chopp|41|0.6|3.3|0|0|0|4|T|!la350 cm150 cp240 cg300 cr250 gf600 ln355 xi200 ca300 cs15 xc50|cl
475|Chá de ervas|cha,cha de camomila,cha de erva doce,cha de hortela|1|0|0.4|0|0|0|1|T|!cp240 cm150 cg300 cr250 xi200 ca300 la350 cs15 xc50|cl
476|Chá-mate|mate|3|0|0.6|0|0.1|0|0|T|!cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50|cl
477|Chá preto|cha verde|2|0|0.6|0|0|0|0|T|!cp240 cm150 cg300 cr250 xi200 ca300 la350 cs15 xc50|cl
478|Água de coco||22|0|5.3|4.9|0|0.1|2|T|!cp240 cm150 cg300 cr250 xi200 un340 cx200 ca300 la350 cs15 xc50|cl
479|Água tônica|tonica|31|0|8|8|0|0|8|T|!cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50|cl
480|Refrigerante de cola|coca,coca cola,refrigerante,refri,pepsi|34|0|8.7|8.7|0|0|7|T|!la350 cm150 cp240 cg300 cr250 xi200 ca300 cs15 xc50|cl
481|Refrigerante de guaraná|guarana|39|0|10|10|0|0|9|T|!la350 cm150 cp240 cg300 cr250 xi200 ca300 cs15 xc50|cl
482|Refrigerante de laranja|fanta|46|0|11.8|11.8|0|0|9|T|!la350 cm150 cp240 cg300 cr250 xi200 ca300 cs15 xc50|cl
483|Refrigerante de limão|sprite,soda limonada|40|0|10.3|10.3|0|0|9|T|!la350 cm150 cp240 cg300 cr250 xi200 ca300 cs15 xc50|cl
484|Omelete de queijo||268|15.6|0.4|0.4|22|0|216|T|!po65 un65|c
485|Ovo de codorna||177|13.7|0.8|0.8|12.7|0|129|T|!un10|c
486|Clara de ovo cozida|clara de ovo,clara|59|13.4|0|0|0.1|0|181|T|!un33|c
487|Gema de ovo cozida|gema de ovo,gema|353|15.9|1.6|1.6|30.8|0|45|T|!un17|c
488|Ovo cozido|ovo|146|13.3|0.6|0.6|9.5|0|146|T|!un45 me22.5 po90|c
489|Ovo de galinha inteiro cru||143|13|1.6|1.6|8.9|0|168|T||
490|Ovo frito||240|15.6|1.2|1.2|18.6|0|166|T|!un50 me25 po50|c
491|Achocolatado em pó|nescau,toddy,chocolate em po|401|4.2|91.2|82.7|2.2|3.9|65|T|!cs16 cb11 cc4 cf2|c
492|Açúcar cristal||387|0.3|99.6|99.4|0|0|0|T|!cc5 cf2 cb16 cs24 po28|
493|Açúcar mascavo||369|0.8|94.5|93.5|0.1|0|25|T|!cc5 cs19|c
494|Açúcar|acucar refinado|387|0.3|99.5|99.3|0|0|12|T|!cc5 cf2 cb16 cs24 po28|c
495|Chocolate ao leite|chocolate|540|7.2|59.6|51.7|30.3|2.2|77|T|!po25 pe6.3 ba170|c
496|Chocolate ao leite com castanha do Pará||559|7.4|55.4|48|34.2|2.5|64|T|!po25 pe6.3 ba170|
497|Chocolate ao leite dietético||557|6.9|56.3||33.8|2.8|85|T||
498|Chocolate meio amargo|chocolate amargo|475|4.9|62.4|53.2|29.9|4.9|9|T|!po25 pe6.3 ba170|c
499|Cocada||449|1.1|81.4|57.7|13.6|3.6|29|T|!un70|c
500|Doce de abóbora cremoso||199|0.9|54.6|38.5|0.2|2.3|0|T||
501|Doce de leite||306|5.5|59.5|53.5|6|0|120|T|!cs40 cb25 cc10 cf8 po50|c
502|Geleia de mocotó||106|2.1|24.2|23|0.1|0|43|T|!un100|c
503|Glicose de milho||292|0|79.4|79.4|0|0|59|T||
504|Maria mole||301|3.8|73.6|52.1|0.2|0.7|15|T||
505|Maria mole coco queimado||307|3.9|75.1|53.2|0.1|0.6|14|T||
506|Marmelada||257|0.4|70.8|49.9|0.1|4.1|11|T||
507|Mel||309|0|84|83.7|0|0|6|T|!cs15 cf2 cc7 cb9 po37.5|c
508|Melado||297|0|76.6|76.6|0|0|4|T||c
509|Quindim||411|4.7|46.3|46.3|24.4|3.2|27|T|!un35 up20|c
510|Rapadura||352|1|90.8|89.8|0.1|0|22|T|!pe55|c
511|Café pó torrado||419|14.7|65.8||11.9|51.2|1|T||
512|Cappuccino em pó|capuccino em po|417|11.3|73.6||8.6|2.4|382|T|!cs10|c
513|Fermento em pó químico||90|0.5|43.9||0.1||10052|T||
514|Fermento biológico levedura tablete||90|17|7.7||1.5|4.2|40|T||
515|Gelatina em pó||380|8.9|89.2|84.8|0||235|T||c
518|Shoyu|molho shoyu,molho de soja|61|3.3|11.6|0.9|0.3||5024|T|!cs6|c
519|Tempero a base de sal||21|2.7|2.1||0.3|0.6|32560|T||
520|Azeitona preta||194|1.2|5.5|0|20.3|4.6|1567|T|!cs25 cb14 pu45|c
521|Azeitona verde|azeitona|137|0.9|4.1|0.6|14.2|3.8|1347|T|!un4 cb14 cs25 pu45|c
522|Chantilly||315|0.5|16.9|16.9|27.3||110|T|!cs10|c
523|Leite de coco||166|1|2.2||18.4|0.7|44|T|!cs15|cl
524|Maionese||302|0.6|7.9|3|30.5||787|T|!cs27 cb17 cc6 sv50|c
525|Acarajé||289|8.3|19.1|3|19.9|9.4|305|T||
526|Arroz carreteiro||154|10.8|11.6|0|7.1|1.5|1622|T||
527|Baião de dois arroz e feijão-de-corda||136|6.2|20.4|0|3.2|5.1|93|T||
528|Barreado||165|18.3|0.2||9.5|0.1|48|T||
529|Bife à cavalo com contrafilé||291|23.7|0|0|21.1||83|T||
530|Bolinho de arroz||274|8|41.7|0.1|8.3|2.7|59|T||c
531|Camarão à baiana||101|7.9|3.2||6|0.4|85|T||
532|Charuto de repolho||78|6.8|10.1||1.1|1.5|12|T||
533|Cuscuz de milho|cuscuz,cuscuz nordestino|113|2.2|25.3|0.5|0.7|2.1|248|T|!po135 me67.5 pe135|c
534|Cuscuz paulista||142|2.6|22.5|0.5|4.6|2.4|236|T||
535|Cuxá molho||80|5.6|5.7||3.6|3|1344|T||
536|Dobradinha||125|19.8|0|0|4.4||29|T||
537|Estrogonofe de carne|strogonoff de carne|173|15|3||10.8||123|T|!po170 cs25 co170 sv40 es80|c
538|Estrogonofe de frango|estrogonofe,strogonoff,strogonoff de frango,strogonofe|157|17.6|2.6||8||99|T|!po170 cs25 co170 sv40 es80|c
539|Feijão tropeiro||152|10.2|19.6|0.3|6.8|3.6|365|T|!po110 cs25 co110|c
540|Feijoada||117|8.7|11.6|0.2|6.5|5.1|278|T|!po225 co225 pf350|c
541|Frango com açafrão||113|9.7|4.1||6.2|0.2|29|T||
542|Macarrão à bolonhesa|macarronada,macarrao com molho,macarrao bolonhesa,espaguete a bolonhesa,macarrao com carne moida|120|4.9|22.5|2.5|0.9|0.8|9|T|!po220 cs25 pg110 sv50 pr220 pf300 es110|c
543|Maniçoba||134|10|3.4||8.7|2.2|407|T||
544|Quibebe||86|8.6|6.6||2.7|1.7|247|T||
545|Salada de maionese|maionese de batata|96|1.1|8.9||7|2.2|228|T|!po70 cs38 sv70|c
546|Legumes cozidos no vapor|legumes,legumes cozidos,salada de legumes|35|2|7.1||0.3|2.5|3|T|!po84 cs20 sv42|c
547|Salpicão de frango|salpicao|148|13.9|4.6||7.8|0.4|248|T||c
548|Sarapatel||123|18.5|1.1||4.4||216|T||
549|Tabule||57|2|10.6||1.2|2.1|1|T||
550|Tacacá||47|7|3.4||0.4|0.2|1349|T||
551|Tapioca com manteiga||348|0.1|63.6|2.4|10.9|0|158|T|!po70 me25 un70|c
552|Tucupi com pimenta-de-cheiro||27|2.1|4.7||0.3|0.2|5|T||
553|Vaca atolada||145|5.1|10.1||9.3|2.3|26|T||
554|Vatapá||255|6|9.7||23.2|1.7|880|T||
555|Virado à paulista||307|10.2|14.1||25.6|2.2|346|T||
556|Yakisoba|yakissoba|113|7.5|18.3||2.6|1.1|794|T|!po300 pf350 pr300 un300|c
557|Amendoim grão cru||544|27.2|20.3|5.9|43.9|8|0|T|!cs17|
558|Amendoim torrado|amendoim|606|22.5|18.7|4.3|54|7.8|376|T|!po30 cs17 pu30|c
559|Ervilha em vagem||88|7.5|14.2|5.6|0.5|9.7|0|T||
560|Ervilha em conserva|ervilha|74|4.6|13.4|4.4|0.4|5.1|372|T|!cs27 sv38 cb13.5|c
561|Feijão carioca cozido|feijao,feijao carioca,feijao cozido|76|4.8|13.6|0.2|0.5|8.5|2|T|!co140 cs17 cb8.5 cc4.3 sv35 es35 pf280 po50|c
562|Feijão carioca cru||329|20|61.2|2.1|1.3|18.4|0|T||
563|Feijão-fradinho cozido|feijao fradinho,feijao de corda|78|5.1|13.5|2.1|0.6|7.5|1|T|!co140 cs17 cc4.3 sv35 es35 pf280 po50|c
564|Feijão fradinho cru||339|20.2|61.2|9.7|2.4|23.6|10|T||
565|Feijão jalo cozido||93|6.1|16.5|0.2|0.5|13.9|1|T|!co140 cs17 cb8.5 cc4.3 sv35 es35 pf280 po50|
566|Feijão jalo cru||328|20.1|61.5|2.1|0.9|30.3|25|T||
567|Feijão preto cozido|feijao preto|77|4.5|14|0.2|0.5|8.4|2|T|!co140 cs17 cb8.5 cc4.3 sv35 es35 pf280 po50|c
568|Feijão preto cru||324|21.3|58.8|0.8|1.2|21.8|0|T||
569|Feijão rajado cozido||85|5.5|15.3|0.2|0.4|9.3|1|T|!co140 cs17 cb8.5 cc4.3 sv35 es35 pf280 po50|
570|Feijão rajado cru||326|17.3|62.9|2.1|1.2|24|14|T||
571|Feijão rosinha cozido||68|4.5|11.8|0.2|0.5|4.8|2|T|!co140 cs17 cb8.5 cc4.3 sv35 es35 pf280 po50|
572|Feijão rosinha cru||337|20.9|62.2|2.1|1.3|20.6|24|T||
573|Feijão roxo cozido||77|5.7|12.9|0.2|0.5|11.5|1|T|!co140 cs17 cb8.5 cc4.3 sv35 es35 pf280 po50|
574|Feijão roxo cru||331|22.2|60|2|1.2|33.8|10|T||
575|Grão-de-bico cru||355|21.2|57.9|9.8|5.4|12.4|5|T||
576|Guandu cru||344|19|64||2.1|21.3|2|T||
577|Lentilha cozida|lentilha|93|6.3|16.3|1.5|0.5|7.9|1|T|!co160 cs18 po48|c
578|Lentilha crua||339|23.2|62|2|0.8|16.9|0|T||
579|Paçoca|pacoquinha|487|16|52.4|46.7|26.1|7.3|167|T|!un30|c
580|Pé de moleque||503|13.2|54.7|39.4|28|3.4|16|T|!un30|c
581|Farinha de soja||404|36|38.4|9|14.6|20.2|6|T||
582|Leite de soja|bebida de soja|39|2.4|4.3|1|1.6|0.4|57|T|!cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50|cl
583|Soja extrato solúvel pó||459|35.7|28.5||26.2|7.3|83|T||
584|Tofu||64|6.6|2.1|0.4|4|0.8|1|T|!po100 fa50|c
585|Tremoço cru||381|33.6|43.8||10.3|32.3|3|T||
586|Tremoço em conserva||121|11.1|12.4||3.8|14.4|1809|T||
587|Amêndoa torrada|amendoa|581|18.6|29.5|7.6|47.3|11.6|279|T|!po20 un1 pu20|c
588|Castanha-de-caju|castanha,castanha de caju|570|18.5|29.1|5.7|46.3|3.7|125|T|!po30 un2.5 pu30|c
589|Castanha-do-pará|castanha do brasil|643|14.5|15.1|3|63.5|7.9|1|T|!un4 po8|c
590|Coco fresco|coco,coco ralado|406|3.7|10.4|4.3|42|5.4|15|T|!cs15 pe25|c
592|Farinha de mesocarpo de babaçu crua||329|1.4|79.2||0.2|17.9|12|T||
593|Gergelim||584|21.2|21.6|0.3|50.4|11.9|3|T|!cs10|c
594|Linhaça||495|14.1|43.3|2.3|32.3|33.5|9|T|!cs13 cb3|c
595|Pinhão cozido|pinhao|174|3|43.9||0.7|15.6|1|T|!po50 un5|c
596|Pupunha cozida||219|2.5|29.6||12.8|4.3|1|T||
597|Noz||620|14|18.4|3.5|59.4|7.2|5|T|!po20 un5 pu20|c
u1077|Leite integral|leite,leite de vaca|61|3.1|4.8|4.8|3.2|0|43|U|!cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50|cl
u1082|Leite semidesnatado|leite zero lactose,leite sem lactose|42|3.4|5|5|1|0|44|U|!cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50|cl
u1085|Leite desnatado||34|3.4|5|5|0.1|0|42|U|!cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50|cl
rwhey|Whey protein concentrado|whey,whey protein,whey concentrado,proteina em po|413|80|7.7|5.7|7|0|157|R|!po30 do30 un30 cs10|c
rwheyi|Whey protein isolado|whey isolado|327|80|8.7||0|2.3|237|R|!po30 do30 un30 cs10|c
rcrea|Creatina||0|0|0|0|0|0|0|R|!po3 do3 cc3 un3|c
ryo15m|YoPRO 15 g morango|yopro,yopro 15g,yopro morango|60|6|6.6|5.5|1|0|127|R|!po250 un250 cx250 gf250|cl
ryo15c|YoPRO 15 g chocolate|yopro chocolate|69|6|8.4|7.3|1.1|0.6|92|R|!po250 un250 cx250 gf250|cl
ryo15b|YoPRO 15 g banana|yopro banana|62|6|7.6|6.2|0.8|0|131|R|!po250 un250 cx250 gf250|cl
ryo15d|YoPRO 15 g coco com batata-doce|yopro coco,yopro coco com batata doce|63|6|7.5|6.1|0.9|0|128|R|!po250 un250 cx250 gf250|cl
ryo15i|YoPRO iogurte 15 g café|yopro cafe,yopro iogurte|52|6|5.2|4.6|0.7|0|58|R|!po250 un250 gf250|cl
ryo25c|YoPRO 25 g chocolate|yopro 25g|74|10|5.7|5.4|1|0.5|131|R|!po250 un250 cx250 gf250|cl
ryo25b|YoPRO 25 g baunilha|yopro baunilha|74|10|5.8|5.7|1.1|0|142|R|!po250 un250 cx250 gf250|cl
rtapi|Tapioca (goma hidratada)|tapioca,goma de tapioca,goma,beiju|242|0|60|0|0|0|0|R|!po70 un70 cs20|c
u20121|Macarrão cozido|macarrao,espaguete,massa,penne,talharim,parafuso|158|5.8|30.9|0.6|0.9|1.8|1|U|!po110 pg110 cs25 sv50 es110 pr200 pf250|c
u20125|Macarrão integral cozido|macarrao integral|149|6|30.1|0.8|1.7|3.9|4|U|!po110 pg110 cs25 sv50 es110 pr200 pf250|c
u18069|Pão de forma branco|pao de forma|266|8.8|49.4|5.7|3.3|2.7|490|U|!fa25 po50 un25|c
u18350|Pão de hambúrguer|pao de cachorro quente,pao de hot dog,pao de leite|279|9.8|50.1|7.3|3.9|1.8|494|U|!un70 po70|c
u18041|Pão sírio|pao pita,pita|275|9.1|55.7|1.3|1.2|2.2|536|U|!po60 un60 up28|c
u18364|Tortilha de trigo (wrap)|wrap,tortilha,tortilla,rap10|306|8.2|49.4|3.7|8|3.5|736|U|!po48 un48|c
u18239|Croissant de manteiga|croissant|406|8.2|45.8|11.3|21|2.6|467|U|!po80 un80 up28|c
u18288|Panqueca||233|5.2|37.8|8.3|6.8|1|461|U|!po80 un80|c
u18159|Cookie com gotas de chocolate|cookie|492|5.1|65.4|32.9|24.7|2|311|U|!po26 un12.9|c
u18151|Brownie||405|4.8|63.9|36.6|16.3|2.1|286|U|!po56 un56 pe56|c
u8037|Granola||489|13.7|53.9|19.8|24.3|8.9|26|U|!po40 cs10 xi80 cm80|c
u19404|Barra de cereal|barrinha de cereal,barrinha|418|5.7|70.2|28.9|16.6|3.8|251|U|!po25 un25 ba25|c
u20033|Farelo de aveia||246|17.3|66.2|1.4|7|15.4|4|U|!po20 cs10|c
u20137|Quinoa cozida|quinoa|120|4.4|21.3|0.9|1.9|2.8|7|U|!po100 cs20 xi185|c
u20029|Cuscuz marroquino|couscous|112|3.8|23.2|0.1|0.2|1.4|5|U|!po100 cs20 xi157|c
u16057|Grão-de-bico cozido|grao de bico|164|8.9|27.4|4.8|2.6|7.6|7|U|!po100 cs22 co120|c
u16137|Homus|hummus|177|4.9|20.1|0.3|8.6|4|242|U|!po30 cs15|c
u11053|Vagem cozida|vagem|35|1.9|7.9|3.6|0.3|3.2|1|U|!po80 cs20|c
u11168|Milho cozido (espiga)|espiga de milho,espiga|96|3.4|21|4.5|1.5|2.4|1|U|!po100 un100|c
u11371|Purê de batata|pure|113|2|16.9|1.4|4.2|1.5|333|U|!po90 cs45 sv80 es80|c
u11264|Champignon em conserva|champignon,cogumelo|25|1.9|5.1|2.3|0.3|2.4|425|U|!po50 cs15|c
u11012|Aspargo cozido|aspargo|22|2.4|4.1|1.3|0.2|2|14|U|!po90 un15|c
u11212|Edamame||121|11.9|8.9|2.2|5.2|5.2|6|U|!po80 cs15|c
u1012|Queijo cottage|cottage|98|11.1|3.4|2.7|4.3|0|364|U|!po60 cs30|c
u1017|Cream cheese||350|6.2|5.5|3.8|34.4|0|314|U|!cs14.5 cc5 po29|c
u1035|Queijo provolone|provolone|351|25.6|2.1|0.6|26.6|0|876|U|!po28 fa28|c
u1009|Queijo cheddar|cheddar|404|22.9|3.1|0.5|33.3|0|653|U|!po28 fa20|c
u1004|Queijo gorgonzola|gorgonzola|353|21.4|2.3|0.5|28.7|0|1146|U|!po28 fa28 cs15|c
u1293|Iogurte grego natural|iogurte grego|97|9|4|4|5|0|35|U|!po100 pt100 un100 cs20 cm150|c
u1256|Iogurte grego zero gordura|iogurte grego zero,iogurte grego desnatado,iogurte grego light|59|10.2|3.6|3.2|0.4|0|36|U|!po100 pt100 un100 cs20 cm150|c
u1289|Kefir||41|3.8|4.5|4.5|0.9|0|40|U|!cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50|cl
u1132|Ovo mexido|ovos mexidos|149|10|1.6|1.4|11|0|145|U|!po61 un61 cs13.7|c
u1130|Omelete|omelete simples|154|10.6|0.6|0.3|11.7|0|155|U|!po122 un61 cs15|c
u15262|Tilápia grelhada|tilapia,file de tilapia,peixe grelhado|128|26.1|0|0|2.6|0|56|U|!po87 fi87 un87|c
u15121|Atum em água|atum ao natural,atum natural,atum light|86|19.4|0|0|1|0|247|U|!po85 la120 cs20|c
u15077|Salmão defumado||117|18.3|0|0|4.3|0|672|U|!po50 fa20|c
u7046|Peito de peru fatiado|peito de peru,blanquet de peru,blanquet|109|21.8|3.5|3.5|0.8|0.5|772|U|!fa17 po34|c
u7939|Salsicha||269|12.8|0.3|0|23.7|0.1|816|U|!un31 po50|c
u10862|Bacon frito|bacon|468|33.9|1.7|0|35.1|0|1684|U|!fa11.5 cs10 po23|c
u22974|Nuggets de frango|nuggets,nugget|260|12.4|16.3|0.8|16.1|1.3|560|U|!po92 un23|c
u21091|Cheeseburger|x burger,x salada,cheese burger,sanduiche de hamburguer|254|13.1|25|5.1|11.5|1.4|546|U|!po125 un125|c
u21118|Cachorro-quente simples|cachorro quente,hot dog,dogao|247|10.6|18.4||14.8||684|U|!po98 un98|c
u21224|Pizza de muçarela|pizza,pizza de mucarela,pizza de queijo,pizza marguerita,pizza margherita|268|10.4|29|3.6|12.3|2.2|447|U|!fa100 pe100 po100 un400|c
u22903|Pizza de pepperoni|pizza pepperoni,pizza de calabresa,pizza calabresa|274|14.4|24.7|3.4|13.1|2|590|U|!fa90 pe90 po90 un360|c
u22977|Lasanha com carne|lasanha,lasanha a bolonhesa,lasanha bolonhesa|135|7.3|15.4|3.1|4.9|1.7|373|U|!po250 pe250 fa250|c
u19095|Sorvete de creme|sorvete,sorvete de baunilha|207|3.5|23.6|21.2|11|0.7|80|U|!po80 bo80 un84 cs50 pt84|c
u19270|Sorvete de chocolate||216|3.8|28.2|25.4|11|1.2|76|U|!po80 bo80 un84 cs50 pt84|c
u19094|Pudim de leite|pudim,flan|145|4.5|22.8|22.8|4|0|53|U|!po130 fa130 un130 pe130 cs50|c
u19173|Gelatina||62|1.2|14.2|13.5|0|0|75|U|!po110 un110 pt110 cs25 cp240|c
u19176|Gelatina zero|gelatina diet,gelatina sem acucar|20|0.8|4.2|0|0|0|48|U|!po110 un110 pt110 cs25 cp240|c
u19297|Geleia de frutas|geleia,geleia de morango|278|0.4|68.9|48.5|0.1|1.1|32|U|!po20 cs20 cc7|c
u19125|Creme de avelã com chocolate|nutella,creme de avela|541|5.4|62.2|54|29.7|5.4|41|U|!po18.5 cs18.5 cc7|c
u16390|Pasta de amendoim integral|pasta de amendoim,manteiga de amendoim|587|24.4|21.3|4.9|49.7|8.4|6|U|!po16 cs16 cc6 do15|c
u12006|Chia|semente de chia|486|16.5|42.1||30.7|34.4|16|U|!po12 cs12 cc4|c
u12036|Semente de girassol|girassol|584|20.8|20|2.6|51.5|8.6|9|U|!po30 cs10|c
u12151|Pistache||560|20.2|27.2|7.7|45.3|10.6|1|U|!po30 un0.7 pu30|c
u12120|Avelã||628|14.9|16.7|4.3|60.8|9.7|0|U|!po30 un1.4 pu30|c
u12131|Macadâmia||718|7.9|13.8|4.6|75.8|8.6|5|U|!po30 un2.5 pu30|c
u12142|Noz-pecã||691|9.2|13.9|4|72|9.6|0|U|!po20 un3 pu20|c
u9298|Uva-passa|passas,passa|299|3.1|79.2|59.2|0.5|3.7|11|U|!cs18 po30 un0.3|c
u9087|Tâmara||282|2.5|75|63.4|0.4|8|2|U|!un7.1 po21|c
u9032|Damasco seco|damasco|241|3.4|62.6|53.4|0.5|7.3|10|U|!po28 un7|c
u9291|Ameixa seca||240|2.2|63.9|38.1|0.4|7.1|2|U|!po28.5 un9.5|c
u9050|Mirtilo|blueberry|57|0.7|14.5|10|0.3|2.4|1|U|!po100 xi148 un1.4|c
u9302|Framboesa||52|1.2|11.9|4.4|0.7|6.5|1|U|!po100 xi123|c
u9042|Amora||43|1.4|9.6|4.9|0.5|5.3|1|U|!po100 xi144|c
u9070|Cereja||63|1.1|16|12.8|0.2|2.1|0|U|!po100 un8 xi138|c
u9079|Cranberry seco|cranberry|308|0.2|82.8|72.6|1.1|5.3|5|U|!po30 cs15|c
u9135|Suco de uva integral|suco de uva|60|0.4|14.8|14.2|0.1|0.2|5|U|!cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50|cl
u9016|Suco de maçã||46|0.1|11.3|9.6|0.1|0.2|4|U|!cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50|cl
u14154|Energético|red bull|43|0.5|10.2|10.2|0|0|39|U|!la250 cp240 cm150 xi200 cg300 cr250 ca300 cs15 xc50 un250|cl
u14156|Energético zero|red bull zero,energetico sem acucar|5|0.2|0.7|0|0.1|0|83|U|!la250 cp240 cm150 xi200 cg300 cr250 ca300 cs15 xc50 un250|cl
u14416|Refrigerante zero|coca zero,coca cola zero,refrigerante diet,guarana zero,pepsi black|2|0.1|0.3|0|0|0|8|U|!la350 cp240 cm150 xi200 cg300 cr250 ca300 cs15 xc50 gf600|cl
u14096|Vinho tinto|vinho|85|0.1|2.6|0.6|0|0|4|U|!ta150 cm150 cp240 gf750|cl
u14106|Vinho branco||82|0.1|2.6|1|0|0|5|U|!ta150 cm150 cp240 gf750|cl
u14037|Destilado (vodca, gim, uísque, rum)|vodka,vodca,gin,whisky,uisque,rum,tequila|231|0|0|0|0|0|1|U|!do50|cl
u11935|Ketchup|catchup|101|1|27.4|21.3|0.1|0.3|907|U|!po17 cs17 un9|c
u2046|Mostarda||60|3.7|5.8|0.9|3.3|4|1104|U|!cc5 cs15 po5|c
u6150|Molho barbecue|barbecue|172|0.8|40.8|33.2|0.6|0.9|1027|U|!po34 cs17|c
u6629|Molho pesto|pesto|372|4.2|6.9|2.6|36.4|2.1|1028|U|!po32 cs16|c
u14091|Leite de amêndoas sem açúcar|leite de amendoas,leite de amendoa,bebida de amendoas|15|0.6|0.6|0|1.1|0|71|U|!cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50|cl
u4047|Óleo de coco||892|0|0|0|99.1|0|0|U|!cs13 cc4.5|c
u19816|Biscoito de arroz|bolacha de arroz|387|8.2|81.5|0.9|2.8|4.2|26|U|!po18 un9|c
zagua|Água|agua com gas,agua mineral|0|0|0|0|0|0|0|R|!cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50 gf500|cl
zadoc|Adoçante|stevia,sucralose,xilitol em gotas|0|0|0|0|0|0|0|R|!sa0.8 go0.1 un0.8|c
rpanet|Panetone de frutas|panetone,panettone|347|6.4|51|23|13|2|142|R|!po80 fa80 un500|c
rchoco|Chocotone|panetone de chocolate,chocottone|423|8.6|50|25|21|1.9|129|R|!po80 fa80 un500|c
u18147|Cheesecake|torta de queijo|321|5.5|25.5|21.8|22.5|0.4|438|U|!po100 fa100 pe100|c
u18301|Torta de maçã|torta de frutas|237|1.9|34|15.7|11|1.6|201|U|!po125 fa125 pe125|c
u18255|Donut glaceado|donut,donuts,rosquinha|421|6.1|47.9|22.8|22.7|2.1|316|U|!po60 un60|c
u11529|Tomate-cereja|tomate cereja,tomatinho,tomate grape,sweet grape|18|0.9|3.9|2.6|0.2|1.2|5|U|!po60 un12 xi150|c
mcafe|Café com leite|pingado,media,cafe com leite sem acucar|35|1.9|3.1|2.4|1.6|0|22|M|!xi200 cp240 cm150 cg300 cr250 ca300 la350 cs15 xc50|cl
mpao|Pão francês com manteiga|pao na chapa,pao com manteiga,pao com manteiga na chapa|371|6.7|48.9|1.7|16.3|1.9|636|M|!po60 un60 me30|c
mmisto|Misto quente|sanduiche misto,sanduiche de presunto e queijo,pao com presunto e queijo na chapa|277|12.3|28.5|3.5|12.5|1.5|607|M|!po90 un90 me45|c
mqueijo|Queijo quente|sanduiche de queijo|316|13.7|28.6|3.7|16.2|1.5|530|M|!po90 un90 me45|c
msalada|Salada de alface e tomate|salada,salada verde,salada crua,salada de folhas,salada mista|13|1.2|2.4|1.3|0.2|1.5|2|M|!po60 sv60 cs15 pr100 ps60|c
msushi|Sushi de salmão|sushi,niguiri,nigiri,uramaki,hossomaki,sushi salmao|149|7.2|22.7|3.5|2.9|1.1|19|M|!po240 un30|c
mhot|Hot roll|hot filadelfia,hot philadelphia,hot holl,sushi frito|257|6.5|21.9|2|15.8|1.2|83|M|!po240 un30|c
mtemaki|Temaki de salmão|temaki,temaki de salmao com cream cheese|165|9.1|15.4|0.4|7|0.8|54|M|!po160 un160|c
msfrut|Salada de frutas|salada de fruta|58|0.8|15.2|10.1|0.1|1.3|1|M|!po150 pt150 xi150 ti200 cp180 cs25|c
mmingau|Mingau de aveia|mingau,aveia com leite|104|4.5|12.9|4.3|3.9|1.2|38|M|!po230 pr230 ti230 xi200 cs15|c
mmix|Mix de castanhas|mix de nuts,mix de oleaginosas,mix de castanhas e frutas secas|520|13.9|38.9|19|38.5|6.5|110|M|!po30 pu30 pc30 cs12|c
mbrig|Brigadeiro|brigadeiros,docinho de festa|384|8|63.6|62.5|11.6|0.4|98|M|!po40 un20 cs25|c
mbcen|Bolo de cenoura com chocolate|bolo de cenoura,bolo de cenoura com cobertura de chocolate|397|4.4|52.8|34.6|19.3|1.3|29|M|!po80 fa80 pe80|c
mrab|Rabanada|rabanadas|284|7.2|37.7|12|11.5|1|342|M|!po60 un60 fa60|c
mvit|Vitamina de banana|vitamina,vitamina de banana com leite,batida de banana|72|2.6|10.9|7.4|2.3|0.6|31|M|!po280 cp280 cg300 cm150|cl
mcaip|Caipirinha|caipirinha de limao|111|0.2|13|11.6|0|0.2|2|M|!po200 cp200 un200|cl
msopa|Sopa de legumes|sopa,sopa de verduras|39|0.8|5.6|0.9|1.6|1|294|M|!po300 pf300 co130 ti300 pr300 xi200 ca300 cp240|c
mcaldo|Caldo verde|caldo verde com linguica|48|2.4|4.8|0.2|2.2|0.9|379|M|!po300 pf300 co130 ti300 pr300 xi200 ca300 cp240|c
mabob|Creme de abóbora|sopa de abobora,caldo de abobora|44|1|7.2|3.2|1.8|1.6|265|M|!po300 pf300 co130 ti300 pr300 xi200 ca300 cp240|c
mverde|Suco verde|suco detox|32|0.6|7.6|5.7|0.1|0.5|0|M|!cp240 cm150 xi200 cg300 cr250 ca300 la350 cs15 xc50|cl
mnat|Sanduíche natural de frango|sanduiche natural,sanduiche de frango|185|12.8|19.9|2.6|6.6|3|273|M|!po137 un137 me68|c
mwrap|Wrap de frango|burrito,wrap recheado|188|16.2|16.7|1.7|5.9|1.4|311|M|!po155 un155 me78|c
mesf|Esfiha de carne|esfiha,esfirra,sfiha,esfiha aberta|234|12.3|29|1.8|7.2|1|267|M|!po70 un70|c
mpanq|Panqueca de carne|panqueca recheada,crepe,crepe salgado|174|13.1|12.9|2.8|7.5|1|145|M|!po125 un125|c
macai|Açaí com banana e granola|acai com granola,acai com banana,acai completo|145|2.2|25.3|15.2|5.1|2.5|13|M|!po290 ti290 cp290 un290|c
mcrepi|Crepioca|crepioca com queijo|210|11|19.4|1.1|9.5|0|200|M|!po95 un95|c`;

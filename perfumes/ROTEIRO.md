# Top 5 perfumes para dar de Natal (projeto iniciado em 03/12/2026)

Proposta do usuário: vídeo "5 perfumes para você dar de Natal para a sua família".
Aparece um perfume por vez (1 → 5), cada um com o nome, as notas e para quem dar.
Depois dos 5, chamada para o **grupo de promo** que ele vai criar.

## Exemplo de fala do usuário (perfume 1)
"Le Male Le Parfum, com uma fragrância madeirada e cítrica. Este perfume consegue fazer
aquele seu primo ficar com um cheiro agradável e doce."
(Conferir as notas no anúncio: até onde sei, o Le Male Le Parfum é mais cardamomo, lavanda, íris e baunilha.)

## Faltando
- 5 perfumes: nome + link de afiliado (ou fotos)
- fala de cada perfume (texto do usuário)
- grupo de promo: nome, WhatsApp/Telegram, onde fica o link
- quem apresenta e qual voz

## Sugestão de roteiro (minha, 03/12/2026 — esperando o usuário ajustar)
Perfumes escolhidos só como exemplo (conferir notas e preço no anúncio antes de gravar).
Duração estimada: ~45 s.

0. Gancho: "Ainda não sabe o que dar de Natal? Eu separei 5 perfumes que acertam em cheio."
1. Primo — Le Male Le Parfum (Jean Paul Gaultier): "O primeiro é o Le Male Le Parfum. Ele tem cardamomo, lavanda e baunilha: um cheiro doce e marcante, perfeito pra aquele seu primo que vive se arrumando pro rolê."
2. Pai/tio — Malbec (O Boticário): "O segundo é o Malbec. Amadeirado e forte, feito com álcool de vinho. É a cara do seu pai… ou daquele tio do pavê."
3. Mãe — Lily (O Boticário): "O terceiro é o Lily. Floral, suave e elegante. Esse aqui é pra sua mãe, que merece o melhor presente da ceia."
4. Irmã/namorada — Good Girl (Carolina Herrera): "O quarto é o Good Girl. Tem jasmim, cacau e café: doce e misterioso. Perfeito pra sua irmã ou pra namorada."
5. Pai/irmão/avô fresco — Kaiak (Natura): "E o quinto é o Kaiak. Fresquinho e cítrico, ótimo pro calor do fim de ano. Agrada qualquer um da família."
6. Chamada: "Quer o link de todos com desconto? Entra no meu grupo de promoções, o link tá na bio. E comenta aí: qual você vai dar?"

Visual sugerido: cada perfume entra girando com brilho, número grande ("Nº 1"), nome embaixo, 3 ícones das notas (ex.: baunilha, lavanda) e um selo "PRA QUEM DAR: PRIMO". Fundo de Natal (pisca-pisca, neve), selo #publi discreto.

## Ideia do usuário (03/12/2026): perfume → cenas do que ele "passa"
Mostra o perfume e depois corta para cenas do cotidiano/natureza que combinam com o cheiro
(caloroso → fogueira, brasa; cítrico → Itália no pôr do sol com limões e laranjas).
Proposta de estrutura por perfume (~8 s): foto do perfume girando com brilho + "Nº X" + nome
→ 2 ou 3 cenas do cheiro, com as notas escritas por cima → volta pro perfume com o selo "PRA QUEM DAR".
Cenas sugeridas (vídeos reais grátis do Mixkit, como no vídeo do tênis):
- Le Male Le Parfum (lavanda, baunilha, quente): campo de lavanda → lareira/brasa.
- Malbec (amadeirado, vinho): vinhedo no pôr do sol → barris de carvalho → taça de vinho.
- Lily (floral suave): jardim florido de manhã → flores brancas com orvalho.
- Good Girl (jasmim, cacau, café): cidade à noite com luzes → café/chocolate quente.
- Kaiak (fresco, cítrico): mar/cachoeira → limões e laranjas no pé, costa da Itália no pôr do sol.

## Visual decidido pelo usuário (03/12/2026)
- Cenas **reais** do Mixkit (lista em `clips/FONTES.md`), cortando conforme o que o perfume passa.
- **Tela limpa:** nada de texto grande no meio da imagem ("FRESCO • CÍTRICO" etc.).
- **Legenda amarela do narrador, uma frase de cada vez** — é o destaque.
- Nome do perfume + notas **bem pequenos no cantinho** (em cima, à esquerda).
- Amostra: `python3 preview_cenas.py` → `amostra_cenas_perfumes.mp4` (frases de exemplo minhas até o usuário escrever o roteiro).
- (03/12) **Miniatura do perfume ao lado do nome** no canto (provisória: frasco desenhado `thumbs_provisorios.py` → `thumbs/*.png`; trocar pelas fotos reais dos anúncios sem fundo).
- (09/12) **Legenda UMA PALAVRA DE CADA VEZ** (pedido do usuário): amarela, maiúsculas, contorno escuro, entra com leve desfoque e cresce um pouco, no tempo exato de cada palavra da voz (ElevenLabs). Substitui a letra por letra.
- (03/12, substituída) **Legenda letra por letra** (máquina de escrever: cada letra acende na sua vez, em ASS com `\t` de alpha; a frase não aparece formada). Na versão final, o ritmo das letras segue o tempo de cada palavra da narração.

## ROTEIRO DO USUÁRIO (texto oficial — só entra o que ele escreve)
### Abertura (08/12/2026)
"Natal chegando e você ainda não sabe o que vai dar pra quem você tirou no amigo secreto?
Calma, que nesse vídeo eu vou te ajudar. 5 presentes de Natal que sua família vai adorar."
Cenas (Mixkit): 44562 árvore de Natal em casa → 4713 pessoa procurando no notebook → 14839 entregando presente
→ 100608 presentes com pisca-pisca → 42063 mãe dando presente pra filha → 46407 árvore com presentes.
**"5 presentes de Natal…" vira TÍTULO no centro da tela** (versão aprovada 08/12: "5" grande e "PRESENTES DE NATAL" em **amarelo**, "QUE SUA FAMÍLIA VAI ADORAR" menor em branco; palavras entram com pulinho, fundo escurece um pouco; **sem estrela e sem brilho** — testados e o usuário pediu pra tirar; sem legenda embaixo nessa frase). Prévia: `python3 preview_abertura.py` → `abertura_previa.mp4` (voz provisória Piper em `audio/f1..3.wav`, 10 s).

## PRODUTOS DO USUÁRIO (08/12/2026) — os "5 presentes" não são só perfumes
| Nº | Produto (como aparece na tela) | Código Mercado Livre | Link de afiliado | Foto |
|---|---|---|---|---|
| 1 | KIT DE FERRAMENTAS 122 PEÇAS (Kit Jogo de Ferramentas Completo 122 peças, maleta TBNT13 The Black Tools) | `2JUBS1-RVQT` | https://meli.la/2gzzqoA | `produtos/p1_ferramentas.png` (recortada do print com `recorta_produto.py`) |
| 2 | FONE BLUETOOTH TWS A6S (Fone de Ouvido Bluetooth TWS A6s, preto) | `2JUBS1-UVSL` | https://meli.la/2MKR4AD | `produtos/p2_fone.png` (fundo de mármore → miniatura quadrada com cantos redondos e borda branca) |
| 3 | JOGO DE PANELAS 5 PEÇAS (Conjunto de Panelas Caçarolas 5 peças antiaderente + 3 utensílios e tampas, Rei das Panelas) | `2JUBS1-VEY2` | https://meli.la/17jJpq3 | `produtos/p3_panelas.png` (`recorta_produto.py … 200`) |
| 4 | CAMINHÃO ESCAVADEIRA DE CONTROLE REMOTO (MoveBrinca, RC 11 canais, escala 1:12, gira 360°, luzes e sons) | `2JUBS1-T3UD` | https://meli.la/2P5HWnX | `produtos/p4_caminhao.png` (foto do anúncio com fundo desenhado → miniatura quadrada com cantos redondos e borda branca) |
| 5 | CAMISA DO PALMEIRAS 2026/27 (Camisa Palmeiras 2026/27 masculina jogo torcedor, Puma, verde) | `2JUBS1-B3SD` | https://meli.la/2LVT9V6 | `produtos/p5_camisa.png` (`recorta_produto.py … 225`) |

Canto da tela (teste `produtos/teste_canto_p1.jpg`): miniatura + nome + "CÓDIGO NO MERCADO LIVRE:" + código em amarelo.

### Presente 1 — kit de ferramentas (08/12/2026)
Texto do usuário: "Sabe quando seu pai ou seu tio tem a ideia de mudar alguma coisa da casa, como mudar o armário de lugar
ou fazer uma pilastra no meio da sala aleatoriamente, todo final de semana? Pois esse kit de ferramentas é perfeito pra isso."
Qualidades (escritas por mim a pedido do usuário; versão curta aprovada em 08/12, sem "mais vendidos"): "São 122 peças numa maleta só. Martelo, alicate, trena, bits e soquetes, tudo organizado e fácil de levar."

## Como montar a prévia (vale para o vídeo todo)
`roteiro.json` (falas com `say` falado, partes = pedaço de legenda + cenas `[clipe, início, posição_do_corte]`, `PROD` = foto grande
do produto em fundo escuro com zoom lento; `produto` liga o cantinho com miniatura + nome + código) → `python3 build_previa.py presentes_previa.mp4`.
Voz provisória Piper em `audio/<id>.wav` (refeita só quando o texto muda).

### Presente 2 — fone (08/12/2026)
Texto do usuário: "Agora, para aquele primo quieto e introvertido que fica no quarto só comendo a ceia de Natal antes do horário,
esse fone é a melhor escolha possível."
Qualidades (escritas por mim a pedido do usuário, curtas, só o que o anúncio diz): "Sem fio, com Bluetooth e microfone pra atender
ligação. E vem num estojinho que carrega o fone e cabe no bolso."
Cenas: 43526 rapaz no quarto escuro jogando → 13168 deitado no celular → 36423/36426 comendo petisco → foto do fone →
52121 moça pondo o fone no ouvido → 4842 rapaz ouvindo música → foto do fone.
Acréscimo do usuário no fone: "E o melhor: ele tá saindo por menos de R$ 20, no grupo de promoções que tá na minha bio."
(o print do anúncio mostrava R$ 20,95 — avisei para conferir o preço no grupo antes de postar).

### Presente 3 — panelas (08/12/2026)
Texto do usuário: "Agora este aqui é perfeito para sua mãe, para sua tia, até mesmo para sua avó. Um jogo de panelas antiaderente
que além de não deixar aqueles pedacinhos pretos cancerígenos na comida, ela ainda não gruda. Pode fazer um ovo, pode fazer
brigadeiro e pode fazer qualquer tipo de alimento para essa ceia de Natal que não vai ter grudado."
(avisei: "cancerígenos" é uma afirmação de saúde arriscada em anúncio; sugeri tirar a palavra — esperando a decisão dele.)
Qualidades (minhas, curtas, pelo anúncio/foto): "São 5 panelas com tampa de vidro, pra ver a comida sem abrir, e ainda vem com 3 utensílios."
Cenas: 21304 mãe/avó conversando → 5383 avó abraçada pela neta → foto das panelas → 49231 legumes na frigideira no fogo →
42910 omelete virando → 14530 ovo frito → 41112 chocolate → 3806 almôndegas no molho → 42148 mesa de Natal → 42909 ovo na frigideira → foto → 47555 refogado no fogão.
- (08/12) Cantinho maior (miniatura 145 px, nome 38, código 56) — o usuário não tinha visto o código do kit e do fone.

### Presente 4 — caminhão (08/12/2026)
Texto do usuário: "Já para aquele seu priminho pequenininho que fica pintando de giz a parede da sua tia, esse caminhão de controle
remoto é uma ótima opção. Em vez de ele dar uma de Picasso e dar trabalho para sua tia, agora ele pode brincar organizando seus
brinquedos com a sua retroescavadeira." (sem qualidades minhas desta vez — ofereci uma frase, esperando ele dizer se quer)
Cenas: 4569 menino sorrindo com brinquedo → 15163 mãozinhas pintando com tinta → foto do caminhão → 45147 tinta no papel →
32155 menina desenhando na mesa com a mãe atrás → 34145 menino no meio de um monte de peças → 45164 carrinho de controle → foto.

### Presente 5 — camisa do Palmeiras (08/12/2026)
Texto do usuário: "E por último, mas não menos importante, para aquele seu tio do pavê, que agora que o Palmeiras ganhou mais uma
Libertadores, fica gritando tetra por tudo que é lugar. Essa camisa do Verdão vai deixar ele pulando de alegria."
(conferido: o Palmeiras ganhou a Libertadores 2026 em 28/11/2026, 1x0 no Estudiantes — é o tetra.)
Cenas: 5824 mesa de Natal → 12851 tio no sofá → 4064 fogos → 33581 homem gritando gol na sala → foto da camisa → 12851 família comemorando.
Falta: o FINAL do vídeo (chamada pro grupo / comentários).
Qualidades da camisa (minhas, a pedido do usuário): "É o modelo torcedor 2026/27, da Puma, verdinha, com a gola listrada e detalhes em vermelho nas laterais."

### FINAL — duas versões (pedido do usuário, 08/12/2026)
- **TikTok** (`fim_tt`): "Todos esses produtos estão disponíveis no grupo de promoções do Telegram e do WhatsApp, que tá na bio do meu perfil."
  Tela final: "OS 5 PRESENTES" + as 5 fotos com os códigos + selo amarelo "LINKS NO GRUPO DA BIO / TELEGRAM • WHATSAPP".
- **Instagram/Facebook** (`fim_ig`): "Gostou de algum desses presentes? Comenta eu quero, que eu te mando os produtos na sua DM." Selo "COMENTA "EU QUERO"".
- Montar: `python3 build_previa.py presentes_tiktok_previa.mp4` e `VERSAO=ig python3 build_previa.py presentes_instagram_facebook_previa.mp4`.

## VERSÃO FINAL (08/12/2026) — voz ElevenLabs Will
`TTS=eleven SPEED=1.15 python3 build_previa.py presentes_tiktok_final.mp4` e o mesmo com `VERSAO=ig` → `presentes_instagram_facebook_final.mp4` (2:06 / 2:05).
Conta `api.us.elevenlabs.io` (tentada primeiro): ficou 9.508/10.000. Cache em `audio/cache/` (mudar texto de uma fala gasta crédito de novo só nela e nas vizinhas).
As legendas usam o tempo exato de cada letra do ElevenLabs para dividir as partes. "cancerígenos" ficou (texto do usuário; recomendei tirar).

- (11/12) **Início cortado** (pedido do usuário): o vídeo começa direto no título "5 presentes de Natal que sua família vai adorar". As falas ab1/ab2 ficaram no `roteiro.json` com `"cortada": true` (não entram no vídeo; só servem de contexto pra voz não mudar). TikTok 1:59, Instagram/Facebook 1:58.
- (11/12) **Música de Natal do usuário** (Drive, pasta "exemplos de edição", `2026-12-11 14-04-43.mp3`, não vai pro repositório) de fundo, volume 0.16 (~10 dB abaixo da voz), começando em 1,7 s do arquivo (pula o silêncio), fade in/out → `presentes_tiktok_final_musica.mp4` e `presentes_instagram_facebook_final_musica.mp4` (ffmpeg amix por cima dos `_final.mp4`).

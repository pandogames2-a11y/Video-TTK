# Estilo "palito com cabeça de foto" (canal de histórias + memes, 02/12/2026)

Pedido do usuário: bonecos de palito; alguns com a cabeça sendo o rosto (foto) de figuras públicas da internet;
**boca de marionete** (o queixo desce e sobe) para mostrar que estão falando — a voz é a do próprio usuário.

## Como funciona
- `cut_head.py foto.jpg faces/X.png cx cy rx ry_cima ry_baixo boca_y` → recorta a cabeça em formato de ovo com borda branca
  de "adesivo" e grava `faces/X.json` (posição da boca/pescoço).
- `index.html`: `stick(id, x, chão, opções)` desenha o boneco de palito (traço preto com contorno branco) e `head()` a cabeça;
  o bloco do queixo (entre os cantos da boca) desce conforme o volume da voz, mostrando a boca escura com língua,
  e a cabeça balança um pouco enquanto fala. Traço "tremidinho" a 10 quadros/s + textura de papel = marca do estilo.
- `build_audio.py`: junta as falas (`audio/l*.mp3`) e calcula a boca de cada personagem pelo volume (`timeline.json`).
  No vídeo de verdade as falas serão os áudios gravados pelo usuário (um arquivo por fala / por personagem).
- Teste: `teste_estilo_palito.mp4` (rostos de banco grátis Mixkit, só para teste; vozes ElevenLabs de teste).

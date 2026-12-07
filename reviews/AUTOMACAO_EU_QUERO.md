# Mandar o link automático quando alguém comentar "EU QUERO" (Instagram)

Ferramenta: **ManyChat** (manychat.com) — parceira oficial da Meta, tem plano grátis.

## 1. Antes de tudo (no app do Instagram)
- Perfil precisa ser **Profissional** (Criador de conteúdo ou Empresa): Configurações → Tipo de conta e ferramentas → Mudar para conta profissional.
- Configurações → Mensagens e respostas aos stories → Controles de mensagens → **Ferramentas conectadas → Permitir acesso às mensagens** (ligado).

## 2. Criar a conta no ManyChat
1. Entre em manychat.com → **Get Started Free** → escolha **Instagram**.
2. Faça login com o Instagram e aceite as permissões.

## 3. Criar a automação
1. Menu **Automation** → **+ New Automation** → **Start from Template** → escolha **"Auto-DM links from comments"**
   (ou crie do zero com o gatilho **"User comments on your Post or Reel"**).
2. Gatilho:
   - **Qual post:** "Specific Post or Reel" → escolha o Reels do tênis (ou "Any Post or Reel" para valer em todos).
   - **Palavras-chave:** `EU QUERO`, `eu quero`, `Eu quero`, `euquero`, `quero` (marque "contains" / "contém").
   - Ative **"Reply to their comment publicly"** com respostas variadas, por exemplo:
     - `Te mandei no direct! 📩`
     - `Enviado! Confere sua DM 😉`
     - `Já tá no seu direct! 🐯`
3. Mensagem no Direct (DM):
   ```
   Opa! Aqui está o link do tênis Fila 👟🐯

   🔗 https://meli.la/2xCt7on

   Ou cole este código no buscador do Mercado Livre: 2JUBS1-CKKG
   ```
   Dica: use o bloco **"Button"** com o texto **"VER O TÊNIS"** apontando para o link — botão é clicado muito mais que link solto.
4. Clique em **Set Live** (ativar).

## 4. Testar
Peça para um amigo comentar "eu quero" no Reels (o seu próprio comentário não dispara).

## Observações
- Plano grátis do ManyChat: até ~1.000 contatos; depois disso é pago.
- Para cada vídeo novo, crie uma automação nova (ou edite o link da existente).
- Alternativas parecidas: LinkDM, Inrō.

---

# Facebook (mesma ideia, mesmo ManyChat)

## 1. Antes
- Precisa ser uma **Página do Facebook** (não perfil pessoal). Se ainda não tem: facebook.com/pages/create.
- Você precisa ser administrador da página.

## 2. Ligar o Facebook no ManyChat
1. No ManyChat: **Settings** (engrenagem) → **Channels** → **Facebook Messenger** → **Connect**.
2. Faça login no Facebook, escolha a **Página** e aceite as permissões.
   (A mesma conta do ManyChat fica com Instagram e Facebook juntos.)

## 3. Criar a automação
1. **Automation** → **+ New Automation** → gatilho **"Facebook Comments"** (comentário em post da Página).
2. Escolha o post/vídeo (ou todos) e as palavras: `eu quero`, `quero` (contém).
3. Ative a resposta pública no comentário ("Te mandei no Messenger! 📩").
4. Mensagem no Messenger com o link + botão (igual ao do Instagram).
5. **Set Live**.

## Modelo de mensagem do EP13 (tênis Nike Revolution 8)
```
Opa! Aqui está o link do tênis do Pedrinho 👟

🔗 https://meli.la/2QSsVuL

Ou cole este código no buscador do Mercado Livre: 2JUBS1-C8CW
```

## Observações
- No Facebook a resposta automática no Messenger só pode ser **uma mensagem** por comentário; se a pessoa responder, a conversa pode continuar.
- Alternativa sem ManyChat: **Meta Business Suite** → Caixa de entrada → **Automações** (tem respostas automáticas para Messenger e Instagram; a opção de responder comentário com mensagem pode aparecer como "Respostas a comentários" — depende da conta).

---

# Story e palavra "GRUPO" (07/12/2026)

## Responder quem responde o Story
1. **Automation** → **+ New Automation** → **Start from scratch** → gatilho **"User replies to your Story"**.
2. **Qual story:** "Specific Story" (o da oferta) ou "Any Story".
3. **Palavras:** `LINK`, `link`, `EU QUERO`, `quero` (contém).
4. Mensagem no Direct com o link + botão → **Set Live**.

## Palavra "GRUPO" (manda os links da Promoteca e do Promos 2027)
- Gatilho **"User sends a message"** (DM) **e** outra automação com **"User comments on your Post or Reel" → Any Post or Reel**, palavras `GRUPO`, `PROMO`, `PROMOS`.
- Mensagem:
  ```
  Bem-vindo(a)! 🛍️ Ofertas todo dia, é só entrar:

  📲 Telegram (Promoteca): t.me/...
  💬 WhatsApp (Promos 2027): ...
  ```
- Atenção: uma automação "Any Post or Reel" com `quero` pode disparar junto com a de um Reels específico — use palavras diferentes (`GRUPO` x `EU QUERO`).

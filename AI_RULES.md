# Tech Stack

- You are building a React application.
- Use TypeScript.
- Use React Router. KEEP the routes in src/App.tsx
- Always put source code in the src folder.
- Put pages into src/pages/
- Put components into src/components/
- The main page (default page) is src/pages/Index.tsx
- UPDATE the main page to include the new components. OTHERWISE, the user can NOT see any components!
- ALWAYS try to use the shadcn/ui library.
- Tailwind CSS: always use Tailwind CSS for styling components. Utilize Tailwind classes extensively for layout, spacing, colors, and other design aspects.

Available packages and libraries:

- The lucide-react package is installed for icons.
- You ALREADY have ALL the shadcn/ui components and their dependencies installed. So you don't need to install them again.
- You have ALL the necessary Radix UI components installed.
- Use prebuilt components from the shadcn/ui library after importing them. Note that these files shouldn't be edited, so make new components if you need to change them.

## 📱 Sistema de Atualizações (In-App Updates)

### Como funciona

O app agora verifica automaticamente se há uma nova versão disponível ao iniciar. A versão atual é lida do `package.json` e comparada com uma configuração armazenada no Supabase.

### Configuração

1. **Execute o script SQL** no painel do Supabase (SQL Editor):

```sql
-- Execute o arquivo: supabase-setup-atualizacoes.sql
-- Isso cria a tabela 'configuracoes' e insere a versão inicial
```

2. **Para lançar uma nova versão**:

No painel do Supabase, vá em **Table Editor** → **configuracoes** → **Editar** a linha com `chave = 'versao_app'` e altere:

- `versao`: ex: `0.1.0`, `0.2.0`, etc.
- `forcar_atualizacao`: `TRUE` se quiser forçar a atualização (bloqueia o "Agora não" button)
- `mensagem`: mensagem personalizada para o usuário
- `url_download`: link para o novo APK no GitHub Releases (ex: `https://github.com/inzaghi-Ospar/Appoio-k-version/releases/latest`)

### Como testar localmente

1. Rode `npm run dev` para iniciar o servidor de desenvolvimento
2. Ao carregar o app, se a versão no Supabase for maior que `0.1.0`, o dialog aparecerá
3. Clique em "Baixar" para abrir o GitHub Releases
4. Clique em "Agora não" para fechar (a menos que `forcar_atualizacao` seja `TRUE`)

### Estrutura de arquivos adicionados

- `src/hooks/use-atualizacoes.ts` - Hook que verifica versão no Supabase
- `src/components/AtualizacaoDialog.tsx` - Dialog de atualização com botões
- `supabase-setup-atualizacoes.sql` - Script SQL para criar a tabela
- `AI_RULES.md` - Este guia

### Personalização

- O hook `useAtualizacoes` recebe a versão atual como parâmetro
- Se quiser usar um endpoint externo em vez do Supabase, basta modificar o hook
- O dialog pode ser removido se não desejado (apenas remova o componente do App.tsx)

---

## 🔧 Correções e Contexto Atuais (para próxima geração)

### Correções de TypeScript aplicadas

1. **`src/components/ui/alert-dialog.tsx`** — Removido `AlertDialogPrimitive.Close` (não existe no Radix UI). Removida a constante `AlertDialogClose` e sua exportação.
2. **`src/pages/Index.tsx`** — Corrigido destructuring: `const { data: encomendas }` em vez de `const { data: { data: encomendas } }`.
3. **`src/pages/Login.tsx`** — Corrigido `maxLength="14"` para `maxLength={14}` (string → number).
4. **`src/pages/LoginEntregador.tsx`** — Adicionado `Package` ao import de `lucide-react`.
5. **`src/services/update-service.ts`** — Removido import de `@capacitor/share` (módulo não encontrado). Substituído `Share.share()` por `window.open(updateInfo.downloadUrl, '_blank')`.

### Workflow de build APK (`.github/workflows/build-apk.yml`)

- Dispara em push para `main`/`master`, tags `v*` e `workflow_dispatch`
- **Debug APK**: gerado em todo push para main/master, disponível como artifact por 30 dias
- **Release APK**: gerado apenas em tags `v*`, anexado ao GitHub Release
- Segredos necessários para Release: `KEYSTORE_PASSWORD`, `KEY_PASSWORD`, `KEY_ALIAS`
- Para baixar: vá em **Actions** → workflow "Build Android APK" → **Artifacts**

### Sistema de Atualizações (In-App Updates)

- Versão atual: `0.1.0` (conforme `package.json`)
- Tabela `configuracoes` no Supabase com chave `versao_app`
- Arquivos: `src/hooks/use-atualizacoes.ts`, `src/components/AtualizacaoDialog.tsx`, `supabase-setup-atualizacoes.sql`
- Para lançar nova versão: editar `versao_app` no Supabase Table Editor com `versao`, `forcar_atualizacao`, `mensagem`, `url_download`

### 📲 PWA + Web Push Notifications (alternativa ao APK)

O app roda como **PWA** no navegador (deploy Vercel) e pode ser "instalado" na tela inicial. Notificações push funcionam via Web Push API.

**Arquivos:**
- `public/sw.js` — Service worker (cache + handlers `push`/`notificationclick`). **Nunca cachear HTML** (causa tela branca com cache antigo)
- `public/manifest.json` — Ícones 192/512 obrigatórios (`icon-192.png`, `icon-512.png` em `public/`)
- `src/lib/push-notifications.ts` — `registerServiceWorker()`, `subscribeToPush()`, `unsubscribeFromPush()`, `isSubscribed()`
- `src/components/AtivarNotificacoes.tsx` — Botão na tela inicial (`src/pages/Index.tsx`)
- `supabase/functions/send-push/index.ts` — Edge Function que envia push (exige `Authorization: Bearer <SERVICE_ROLE_KEY>`)
- Tabela `push_subscriptions` (id, user_id, endpoint UNIQUE, subscription JSONB, user_agent) com RLS

**Configuração necessária (manual):**
1. Gerar chaves VAPID: `npx web-push generate-vapid-keys`
2. `VITE_VAPID_PUBLIC_KEY` no `.env` local + Vercel (Settings → Environment Variables)
3. `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` nos secrets da Edge Function `send-push`
4. Ícones PNG 192x192 e 512x512 em `public/`

**Limitações:**
- Push no navegador exige **HTTPS** (Vercel já fornece)
- **iPhone/iPad**: push só funciona se o PWA for instalado na tela inicial (iOS 16.4+)
- Android/Chrome: funciona direto após aceitar a permissão

**Router:** `src/App.tsx` usa `HashRouter` (não `BrowserRouter`) — necessário para funcionar dentro do WebView do Capacitor e como PWA sem servidor de fallback.

---

## 📝 Estado atual do projeto (atualizado nesta sessão)

### O que foi feito

1. **Correções de TypeScript** (5 erros) — ver seção acima
2. **Workflow APK** (`.github/workflows/build-apk.yml`) — corrigido: indentação YAML, `--no-daemon` antes da task, `pnpm exec cap` em vez de `npx cap`, step de verificação de assets
3. **PWA + Push Notifications** — implementado completo:
   - `public/sw.js` reescrito (handlers `push`/`notificationclick`, nunca cacheia HTML)
   - `src/lib/push-notifications.ts` criado
   - `src/components/AtivarNotificacoes.tsx` criado e adicionado em `src/pages/Index.tsx`
   - Tabela `push_subscriptions` criada no Supabase com RLS
   - Edge Function `supabase/functions/send-push/index.ts` criada
   - Ícones SVG criados: `public/icon-192.svg`, `public/icon-512.svg` (tema indigo `#6366F1`, ícone de pacote)
   - `public/manifest.json` atualizado com os ícones SVG
   - `vercel.json` atualizado (headers pro `sw.js` sem cache + manifest)
   - `VITE_VAPID_PUBLIC_KEY` adicionada no `.env` local
   - `src/App.tsx`: `BrowserRouter` → `HashRouter`

### ⚠️ Problema em aberto: APK com tela branca

- O app funciona no navegador, mas o APK gerado pelo GitHub Actions abre com **tela branca** no celular
- Causas prováveis já tratadas: cache do service worker, `BrowserRouter`, assets não copiados
- **Se persistir:** pedir pro usuário rodar `unzip -l app-debug.apk | grep assets/public` e/ou ver erros via `chrome://inspect` com celular conectado via USB
- **Decisão do usuário:** migrar pra PWA (web app instalável) em vez de APK — push notifications via Web Push API

### 🔑 Chaves VAPID (NÃO commitar a private!)

- **Public Key:** já está no `.env` local como `VITE_VAPID_PUBLIC_KEY` (o `.env` está no `.gitignore`)
- **Private Key:** NUNCA salvar em arquivo no repo (nem ZIP com senha — senha fraca é quebrável). Deve ficar só nos Secrets do Supabase
- ⚠️ A private key foi colada no chat — recomendar gerar par novo após tudo funcionando

### 📋 Pendências do usuário (só ele pode fazer)

1. **Supabase → Edge Functions → `send-push` → Secrets:** adicionar `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (mailto:...)
2. **Vercel → Settings → Environment Variables:** adicionar `VITE_VAPID_PUBLIC_KEY`
3. **Deploy:** `git push origin main` (Vercel faz deploy automático)
4. **Testar:** abrir no Chrome do celular → "Ativar notificações" → aceitar permissão

### Próximos passos sugeridos

- Testar o push ponta a ponta após o deploy
- Se o APK continuar com tela branca, diagnosticar com `chrome://inspect` ou logs do `adb logcat`
- Considerar gerar par VAPID novo (chave atual circulou no chat)
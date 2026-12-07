# Appoio - Contexto do Projeto

## Visão Geral
**Appoio** é um aplicativo de recebimento de entregas para o ponto de apoio de Jurujuba. O app permite que moradores recebam e gerenciem encomendas. O aplicativo ainda está em estágio inicial e passa por testes constantes.

## Tecnologia Stack
- **Framework**: React 18 com TypeScript
- **Build Tool**: Vite
- **Routing**: React Router DOM (rotas mantidas em `src/App.tsx`)
- **Styling**: Tailwind CSS com classes extensivas
- **Componentes UI**: shadcn/ui (já instalados todas dependências)
- **Ícones**: lucide-react
- **Backend**: Supabase (autenticação, banco de dados com RLS)
- **Mobile**: Capacitor para builds Android/iOS
- **Build otimizada**: esbuild minificação, source maps desativados em produção

## Estrutura de Pastas Importante

```
src/
├── App.tsx              - Componente raiz com rotas lazy-loaded
├── main.tsx             - Ponto de entrada com ErrorBoundary
├── pages/               - Telas do aplicativo
│   ├── Index.tsx        - Tela principal (cliente)
│   ├── Login.tsx        - Tela de login (CPF ou senha)
│   ├── Welcome.tsx      - Tela de boas-vindas (centralizado ícone)
│   ├── Cadastro.tsx     - Tela de cadastro
│   ├── EsqueciSenha.tsx - Recuperação de senha
│   ├── LoginEntregador.tsx - Login para entregadores
│   ├── TelaEntregas.tsx - Tela de entregas
│   ├── TelaAdmin.tsx    - Painel admin
│   └── NotFound.tsx     - Página não encontrada
├── components/          - Componentes reutilizáveis
│   ├── AtualizacaoDialog.tsx - Dialog de atualização de versão
│   ├── DownloadProgresso.tsx - Componente de progresso de download
│   ├── ErrorBoundary.tsx   - Boundary de erro global
│   └── ReportarProblema.tsx - Reportar problema
├── hooks/              - Hooks customizados
│   └── use-atualizacoes.ts - Verifica versão no Supabase
├── lib/                - Utilitários
│   ├── format.ts        - Formatações (CPF, etc.)
│   ├── rate-limit.ts    - Controle de taxa de requisições
│   └── utils.ts         - Utilitários diversos
└── integrations/        - Integrações externas
    └── supabase/        - Cliente Supabase
```

## Decisões Recentes (Remoção de Código Residual)

Foram removidos os seguintes itens considerados "resíduos" (não utilizados):

1. **`src/hooks/use-mobile.tsx`** - Arquivo totalmente órfão, nunca importado
2. **`src/components/InstallPrompt.tsx`** - Removido (app distribuído como APK via GitHub Actions, sem PWA)
3. **Imports não utilizados removidos de `src/pages/Index.tsx`**:
   - `React` (default import - jsx: "react-jsx")
   - `ArrowLeft`, `Clock` (lucide-react)
   - `useMemo`, `useCallback` (react)
   - `Button`, `Input`, `Label` (ui)
4. **Imports não utilizados em `src/pages/Welcome.tsx`** - Ajustado centralização de ícone
5. **Imports não utilizados em `src/pages/AtualizacaoDialog.tsx`**:
   - `DownloadProgresso` - importado mas nunca referenciado

## Sistema de Atualizações

O app verifica automaticamente novas versões ao iniciar. A versão atual vem do `package.json` (0.1.0).

### Configuração de atualizações (GitHub Releases):
1. Execute o script SQL `supabase-setup-atualizacoes.sql` no painel Supabase
2. No Table Editor → `configuracoes` → edite a linha `chave = 'versao_app'`:
   - `versao`: ex: `0.1.0`, `0.2.0`
   - `forcar_atualizacao`: `TRUE` para bloquear "Agora não"
   - `mensagem`: mensagem personalizada
   - `url_download`: link do GitHub Releases (ex: `https://github.com/inzaghi-Ospar/Appoio-k-version/releases/latest`)

### Testes locais:
1. `npm run dev`
2. Se versão Supabase > 0.1.0, dialog aparece
3. "Baixar" → abre o link do GitHub Releases para download do APK
4. "Agora não" → fecha (a menos que `forcar_atualizacao` seja TRUE)

## Rotas Principais

| Caminho | Tela |
|---------|------|
| `/` | Welcome (boas-vindas) |
| `/login` | Login (cliente) |
| `/login-entregador` | Login entregador |
| `/cadastro` | Cadastro de usuário |
| `/esqueci-senha` | Recuperação de senha |
| `/tela-entregas` | Tela de entregas |
| `/tela-admin` | Painel administrativo |
| `/tela-inicial` | Página principal (Index) |

## Observações Importantes

- **Distribuição**: O app é distribuído como APK via GitHub Actions (não como PWA). Por isso, o `InstallPrompt` e o service worker foram removidos.
- **Build otimizado**: Configurações de minificação agressiva para celulares fracos (esbuild, sourcemap false).
- **Capacitor**: Configurado para Android e iOS, mas o foco atual é o build Android APK.
- **Supabase**: Usado para autenticação e banco de dados. RLS (Row Level Security) está configurado nas tabelas.
- **GitHub Actions**: Deploy via `gh-pages` para o branch padrão quando `npm run deploy` é executado.

## Próximos Passos Possíveis

- Implementar tela inicial (`Index.tsx`) com funcionalidades de recebimento
- Adicionar mais telas de administração
- Expandir o sistema de atualizações
- Adicionar mais componentes shadcn/ui conforme necessidade
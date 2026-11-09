# esnupi_front

Interface web do **Esnupi**, um assistente para cuidados com animais de estimação. Aqui o tutor cadastra seus pets e acompanha o histórico de saúde e rotina de cada um: vacinas, medicamentos, consultas veterinárias, banho e tosa, dieta e peso.

Este repositório consome a API do `esnupi_back` (Flask + PostgreSQL). Para rodar o projeto completo, você precisa dos dois.

## Stack

| Camada | Tecnologia |
|---|---|
| Linguagem | TypeScript (modo `strict`) |
| Framework | React |
| Build e dev server | Vite |
| Estilo | Tailwind CSS v4 |
| Rotas | React Router |
| Dados do servidor | TanStack Query |
| Testes | Vitest + Testing Library |
| Qualidade | ESLint |

## Pré-requisitos

- **Node.js 20.19+ ou 22.12+** (versões recentes do Vite exigem isso). Confira com `node --version`.
- **Backend rodando** em `http://localhost:5000`. Veja o README do `esnupi_back`.
- Git

## Setup rápido

Os comandos são para **PowerShell** (Windows). No Linux/macOS funcionam iguais.

```powershell
# 1. Clonar e entrar na pasta
git clone <url-do-repo> esnupi_front
cd esnupi_front

# 2. Instalar as dependências
npm install

# 3. Rodar o frontend (com o backend já no ar em outro terminal)
npm run dev
```

Abra `http://localhost:5173`. Se a tela mostrar **"API: ok"** em verde, a stack inteira está conectada: React → Flask → PostgreSQL.

### Rotina de desenvolvimento

Você precisa de três coisas rodando:

| O quê | Onde | Comando |
|---|---|---|
| Banco (PostgreSQL) | `esnupi_back`, com o Docker Desktop aberto | `docker compose up -d` |
| API | `esnupi_back`, com o venv ativo | `flask run` |
| Frontend | `esnupi_front` | `npm run dev` |

## Scripts

| Comando | O que faz |
|---|---|
| `npm run dev` | Sobe o servidor de desenvolvimento com hot reload |
| `npm run build` | Verifica os tipos (`tsc -b`) e gera o build em `dist/` |
| `npm run preview` | Serve o build de produção localmente |
| `npm run lint` | Roda o ESLint |
| `npm test` | Roda os testes com o Vitest |
| `npx tsc -b` | Verifica os tipos sem gerar build |

> O `npm run dev` **não verifica tipos**, ele só transpila. Erros de tipo aparecem no editor, no `tsc` e no build. Veja o checklist antes de commitar.

## Estrutura do projeto

```
src/
├── api/          # client.ts e funções de chamada por domínio (pets.ts, vaccines.ts...)
├── components/   # Componentes reutilizáveis (botões, cards, modais, formulários)
├── pages/        # Uma página por rota (Login, Pets, PetDetail...)
├── hooks/        # Hooks próprios (useAuth, usePets...)
├── lib/          # Utilitários (formatadores de data, helpers)
├── types/        # Interfaces que espelham os models do backend
├── App.tsx       # Definição das rotas
├── main.tsx      # Ponto de entrada, com os providers
├── setupTests.ts # Configuração do Vitest
└── index.css     # Tailwind e tokens do tema
```

Regra de extensão: arquivo com JSX é `.tsx`, arquivo sem JSX é `.ts`.

## Integração com o backend

### Proxy em desenvolvimento

O `vite.config.ts` encaminha toda chamada que começa com `/api` para o Flask (`http://localhost:5000`). Por isso o código **sempre usa caminhos relativos** (`/api/pets`), nunca `http://localhost:5000/...`. Isso evita problemas de CORS em desenvolvimento e mantém o mesmo código em produção.

### Cliente de API

Toda chamada ao backend passa pelo cliente em `src/api/client.ts`. Não use `fetch` direto nos componentes.

```ts
import { api } from './client'
import type { Pet } from '../types'

export const listPets = () => api<Pet[]>('/pets')
```

O cliente lança `ApiError` (com o campo `status`) quando a resposta não é 2xx.

### Dados do servidor com TanStack Query

Use `useQuery` para leitura e `useMutation` para escrita, em vez de `useEffect` com `fetch`:

```tsx
const { data: pets, isLoading, error } = useQuery({
  queryKey: ['pets'],
  queryFn: listPets, // data: Pet[] | undefined
})
```

Depois de uma mutation, invalide a query afetada (`queryClient.invalidateQueries({ queryKey: ['pets'] })`) para a tela atualizar.

### Tipos espelham o backend

As interfaces em `src/types/` devem acompanhar os models do `esnupi_back`. **Quando uma coluna mudar no backend, atualize o tipo aqui no mesmo ciclo de trabalho.**

Duas armadilhas conhecidas:

- **Datas** chegam como `string` ISO (`"2021-05-30"`), nunca como `Date`. Converta só na hora de exibir ou calcular.
- **Valores `Numeric` (como `weight_kg`)** chegam como **string** (`"12.50"`), porque o `jsonify` do Flask serializa `Decimal` assim. Use `Number(valor)` para calcular ou plotar.

## Estilo e tema

O tema fica em `src/index.css`, no bloco `@theme` do Tailwind v4 (não existe `tailwind.config.js`). Cada token gera classes automaticamente (`bg-primary`, `text-ink`, `border-secondary`, `bg-primary/10`...).

| Token | Hex | Uso |
|---|---|---|
| `primary` | `#1C31A6` | Botões principais, links |
| `primary-dark` | `#18358C` | Header, sidebar, estados ativos |
| `secondary` | `#1EB560` | Destaques, sucesso |
| `secondary-soft` | `#A5E1BF` | Badges, fundos de destaque |
| `surface` | `#C9E7F2` | Fundo da página, áreas suaves |
| `ink` | `#0B1640` | Texto principal |
| `secondary-dark` | `#137A3B` | Verde para texto e botões com texto branco |
| `danger` | `#C62828` | Erros e ações destrutivas |

## Convenções de código

- **TypeScript estrito.** Evite `any`; se não souber o tipo, use `unknown` e faça a verificação.
- **Componentes** em função, um por arquivo, nome em `PascalCase` (`PetCard.tsx`). Hooks começam com `use` (`usePets.ts`).
- **Props tipadas** com `interface` ou `type` no próprio arquivo do componente.
- **Dados do servidor** só com TanStack Query e o cliente de `src/api/`. Estado local da interface com `useState`.
- **Textos da interface** em português, em sentence case, com verbo claro nos botões: "Salvar pet", não "Enviar". A mesma ação mantém o mesmo nome em todo o fluxo.
- **Mensagens de erro** dizem o que houve e como corrigir, sem pedir desculpas ("Informe o nome do pet").
- **Variáveis de ambiente:** só as que começam com `VITE_` chegam ao navegador, e **tudo que vai ao navegador é público**. Nunca coloque senhas, chaves secretas ou tokens de serviço em variáveis `VITE_`.
- **`.env` nunca é versionado.** O `.gitignore` já cobre `.env` e `.env.*`, exceto `.env.example`.
- Ao adicionar uma dependência, confira que o `package.json` e o `package-lock.json` foram atualizados e commite os dois.

### Adicionando uma página

1. Crie o componente em `src/pages/` (por exemplo `Pets.tsx`).
2. Registre a rota em `src/App.tsx`:

```tsx
import { Routes, Route } from 'react-router-dom'
import Pets from './pages/Pets'

export default function App() {
  return (
    <Routes>
      <Route path="/pets" element={<Pets />} />
    </Routes>
  )
}
```

3. Se a página consome a API, crie a função em `src/api/` e o tipo em `src/types/`.

## Checklist antes de commitar

```powershell
npx tsc -b       # sem erros de tipo
npm run lint     # sem erros de lint
npm test -- --run   # testes passando
git status       # nenhum .env ou arquivo sensível na lista
```

## Problemas comuns

| Sintoma | Causa e solução |
|---|---|
| "API: erro" na tela | Flask fora do ar ou Postgres parado. Teste `http://localhost:5000/api/health` direto no navegador. |
| Porta 5173 ocupada | Há outra instância do Vite aberta. Feche-a: o backend só libera CORS para a 5173, e em outra porta as chamadas podem falhar. |
| Classes do Tailwind não aplicam | Confira o `@import "tailwindcss"` no `index.css`, o plugin `@tailwindcss/vite` no `vite.config.ts` e o `import './index.css'` no `main.tsx`. Reinicie o `npm run dev`. |
| `Cannot find module 'vitest/config'` | Dependências de teste não instaladas. Rode `npm install`, ou, em projeto novo, `npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event`. |
| Erros de tipo que o editor não mostra | Reinicie o servidor do TypeScript: `Ctrl+Shift+P` → **TypeScript: Restart TS Server**. |
| `npm` não reconhecido | Node não instalado, ou terminal aberto antes da instalação. Reabra o VS Code. |
| Comandos falham no Git Bash do VS Code | Use o **PowerShell**. |
| Aviso de CRLF/LF no Git | `git config --global core.autocrlf true` |

## Status do projeto

- [x] Estrutura base (Vite, React, TypeScript, Tailwind)
- [x] Proxy para o backend e teste de conexão
- [x] Tema de cores
- [ ] React Router e TanStack Query configurados
- [ ] Autenticação (login e registro)
- [ ] Telas de pets (listagem, cadastro, detalhe)
- [ ] Telas dos registros (vacinas, medicamentos, consultas, banho/tosa, dieta, peso)
- [ ] Tela de próximos compromissos (lembretes)
- [ ] Testes dos componentes principais
- [ ] Deploy

## Contribuindo

1. Crie uma branch a partir da principal: `git checkout -b feat/nome-da-feature`.
2. Se a mudança depende de uma alteração na API, alinhe com o backend e atualize os tipos em `src/types/`.
3. Rode o checklist antes de abrir o pull request.

## Regras de nomenclatura de commits
Nomeie seu novo commit seguindo os padrões abaixo. Seu commit deve conter 2 partes:

1. Tipo de mudança/funcionalidade:

 * **build**: mudanças na estrutura/arquitetura do projeto (criação e exclusão de pastas e/ou exclusão de arquivos);
 * **docs**: apenas mudanças na documentação;
 * **feat**: nova funcionalidade (mais utilizado);
 * **fix**: correção de bugs;
 * **test**: adicionar ou corrigir testes;
 * **perf**: mudança de código para melhorar sua performance;
 * **refactor**: mudança de código que não adiciona uma funcionalidade e também não corrige um bug;
 * **style**: mudanças no código que não afetam seu significado (espaço em branco, formatação, ponto e vírgula, etc).

2. O que o código faz:
    Descreva de forma resumida e com palavras-chaves a funcionalidade do seu código.

**Exemplo de commit:** feat: user registration functionality
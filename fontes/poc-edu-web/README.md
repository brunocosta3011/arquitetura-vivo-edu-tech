# poc-edu-web

Front-end da PoC **IA + Educação Tech** (Angular 19). Telas de **Admin** (montar/atribuir trilha) e
**Colaborador** (trilha → concluir curso → quiz → resultado). Consome a `poc-edu-api`.

## Pré-requisitos
- Node 18+ e npm
- A **poc-edu-api** rodando em `http://localhost:9933` (ver `../poc-edu-api/README.md`)

## Rodar
```bash
npm install
npm start
```
- `npm start` sobe o `ng serve` já com o **proxy** (`/api` → `http://localhost:9933`).
- Acesse **http://localhost:4200**
- Login (mock): **admin@vivo.com** / **vivo123**

## Fluxo de demo
1. **Admin · Trilhas** — criar a "Trilha IA para Devs" (selecionar cursos: *Prompt*, *RAG*, *Agentes*),
   **Publicar** e **Atribuir por nível** (`INTERMEDIARIO`).
2. **Minhas Trilhas** — em *"Sou:"* escolher **Bruno Dev**, ver a trilha, ler o **texto** de um curso e
   **Marcar como concluído**.
3. **Fazer quiz** (curso *RAG*) → responder → **Enviar** → ver o **resultado** (% e aviso de reforço se < 70%).

## Estrutura
```
src/app/
  app-shell/             # layout (navbar "Vivo Tech Academy")
  core/auth/             # login mock + guard + interceptor
  core/api/              # ApiService + models (consome a poc-edu-api)
  features/auth/login/   # login (mock)
  features/admin/        # admin-trilhas (criar/publicar/atribuir)
  features/colaborador/  # minhas-trilhas, quiz
```

## Notas
- Autenticação é **mock** — suficiente para a PoC. O usuário "colaborador" das
  chamadas é escolhido no seletor *"Sou:"* da tela Minhas Trilhas.
- O **proxy** evita CORS em dev. Para produção há `Dockerfile.frontend` + `nginx.conf`.
- O conteúdo de cada curso é um **texto** (sem vídeo/player); o colaborador apenas informa se concluiu.

# poc-edu-api

Back-end da PoC **IA + Educacao Tech** (itens 5.2 e 5.4): trilhas de aprendizagem com
avaliacao por quiz, sobre a base do projeto **Nexus**, com camada de **RAG** (Spring AI: OpenAI + pgvector).

## Stack
Java 21 · Spring Boot 3.4.5 · Spring AI 1.0.0 (OpenAI + pgvector) · PostgreSQL + Flyway · Lombok.

## Pre-requisitos
- **JDK 21+** (esta maquina tem `C:\Program Files\Java\jdk-22`)
- **Maven 3.9+**
- **Docker** (para o PostgreSQL com pgvector)

## 1. Subir o PostgreSQL (pgvector)
```bash
docker compose -f ../infra-local/docker-compose.yml up -d
```
Cria `poc-edu-postgres` — db `poc_edu`, usuario/senha `poc/poc`, porta `5432`.

## 2. Variavel de ambiente
- `OPENAI_API_KEY` — necessaria apenas para os endpoints de **IA/RAG** (`/api/rag/*`).
  O dominio (trilhas, quiz, resultados) funciona **sem** a chave, e a aplicacao **sobe** sem ela.
```powershell
$env:OPENAI_API_KEY = "sk-..."   # opcional para o dominio; obrigatoria para o RAG
```

## 3. Rodar a aplicacao
```powershell
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-22'
mvn -f pom.xml spring-boot:run
```
A app sobe na porta **9933**. Na primeira subida o **Flyway** aplica:
`V1` (schema) · `V2` (usuarios + cursos) · `V3` (quiz de exemplo do curso RAG).

> **Nota (OneDrive):** compilar dentro de uma pasta sincronizada pode travar o `mvn clean`
> (lock de sincronizacao). Se ocorrer, apague o `target` manualmente
> (`Remove-Item -Recurse -Force target`) e rode sem `clean`. O ideal e ter os fontes **fora do OneDrive**.

## 4. Testar
Abra [`requests.http`](requests.http) (REST Client do VS Code/IntelliJ) e execute na ordem.

### Fluxo de demo do dominio (caminho feliz — nao precisa de chave)
1. **Admin** cria a trilha com os cursos 2 e 3 → `POST /api/trilhas`
2. **Publica** → `POST /api/trilhas/1/publicar`
3. **Atribui** ao nivel INTERMEDIARIO → `POST /api/trilhas/1/atribuir`
4. **Colaborador** Bruno (id 2) ve a trilha → `GET /api/usuarios/2/trilhas`
5. Obtem o quiz do curso 3 → `GET /api/cursos/3/quiz`
6. Submete as respostas → `POST /api/quiz/1/submeter` (calcula %, sinaliza **reforco** se < 70%)
7. Ve os resultados → `GET /api/usuarios/2/resultados`

### RAG (requer `OPENAI_API_KEY`)
```bash
curl -X POST http://localhost:9933/api/rag/ingest          # ingere o conteudo seed (uma vez)
curl -X POST http://localhost:9933/api/rag/ask -H "Content-Type: application/json" \
  -d "{\"question\":\"O que e RAG e como difere de fine-tuning?\"}"
```

## Endpoints
| Metodo | Caminho | Descricao |
|---|---|---|
| GET  | `/api/cursos?nivel=` | Lista cursos (filtro opcional por nivel) |
| GET  | `/api/usuarios?nivel=` | Lista usuarios |
| POST | `/api/trilhas` | Cria trilha (rascunho) com cursos |
| GET  | `/api/trilhas` · `/api/trilhas/{id}` | Lista / detalha trilha |
| POST | `/api/trilhas/{id}/publicar` | Publica a trilha |
| POST | `/api/trilhas/{id}/atribuir` | Atribui por `usuarioIds[]` ou por `nivel` |
| GET  | `/api/usuarios/{id}/trilhas` | Trilhas atribuidas ao colaborador |
| GET  | `/api/cursos/{cursoId}/quiz` | Quiz do curso (sem revelar a correta) |
| POST | `/api/cursos/{cursoId}/quiz` | Cria quiz (ponto de plugagem da geracao por IA) |
| POST | `/api/quiz/{quizId}/submeter` | Corrige, calcula %, persiste e sinaliza reforco |
| GET  | `/api/usuarios/{id}/resultados` | Resultados do colaborador |
| POST | `/api/rag/ingest` | (RAG) Ingere o conteudo seed → embeddings/pgvector |
| POST | `/api/rag/ask` | (RAG) Pergunta aterrada no conteudo |

## Dados de seed
- **Usuarios:** Admin (`admin@vivo.com`, ADMIN), Bruno (INTERMEDIARIO), Carla (INICIANTE), Diego (AVANCADO).
- **Cursos:** 1 Fundamentos (INICIANTE) · 2 Prompt Engineering (INTER) · 3 RAG na pratica (INTER) · 4 Arquitetura de Agentes (AVANCADO).
- **Quiz:** 1 quiz no curso 3 (RAG), com 3 perguntas.

## Modelos de IA
- Chat: `gpt-4o-mini` · Embeddings: `text-embedding-3-small` (1536 dimensoes).

## Estrutura
```
src/main/java/br/com/nexus/edu
  domain/       # entidades JPA + enums
  repository/   # Spring Data JPA
  service/      # CatalogoService, TrilhaService, QuizService
  api/          # controllers REST + dto/ + ApiExceptionHandler
  rag/          # IngestionService, RagService, RagController (Spring AI)
src/main/resources
  db/migration/ # V1 schema, V2 seed, V3 seed_quiz
  seed/         # conteudo-base para o RAG
  application.yml
```

## Proximos passos
- **Integracao IA**: gerar quiz via LLM e sugerir trilha via RAG (no `RagService`), plugando nos endpoints existentes.
- **Front** Angular (`poc-edu-web`), reusando login/shell do Nexus.

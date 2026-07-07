# PoC IA + Educação Tech — Como rodar e testar

Guia único para subir a PoC (Postgres + back + front) e executar a demonstração.

## Componentes
| Pasta | O que é |
|---|---|
| `infra-local/` | Postgres + **pgvector** (Docker) |
| `poc-edu-api/` | Back **Java 21 / Spring Boot 3.4.5** — REST (trilhas, conclusão, quiz) + RAG (Spring AI) |
| `poc-edu-web/` | Front **Angular 19** — telas de Admin e Colaborador |

## Pré-requisitos
- **Docker** (Docker Desktop **ou** Docker Engine via WSL2/Ubuntu)
- **JDK 21+** (validado com JDK 22)
- **Maven 3.9+**
- **Node 18+** e npm
- *(Opcional)* `OPENAI_API_KEY` — apenas para os endpoints de IA (`/api/rag/*`)

---

## 1. Subir o banco (Postgres + pgvector)
```bash
docker compose -f infra-local/docker-compose.yml up -d
```
Cria o container `poc-edu-postgres` — db `poc_edu`, usuário/senha `poc/poc`, porta `5432`.

## 2. Subir o back (poc-edu-api)
```powershell
cd poc-edu-api
$env:JAVA_HOME = 'C:\Program Files\Java\jdk-22'   # qualquer JDK 21+
# (opcional, só para o RAG) $env:OPENAI_API_KEY = "sk-..."
mvn spring-boot:run
```
- Sobe em **http://localhost:9933**.
- Na primeira subida o **Flyway** cria o schema e o seed: 4 usuários, **15 cursos de IA (PT)**, e um quiz no curso *RAG*.

> **Nota (OneDrive):** se o `mvn clean` travar (lock de sincronização), apague o `target` manualmente
> (`Remove-Item -Recurse -Force target`) e rode sem `clean`. Ideal ter os fontes **fora do OneDrive**.

## 3. Subir o front (poc-edu-web)
```bash
cd poc-edu-web
npm install
npm start
```
- Sobe em **http://localhost:4200** (o `npm start` já usa o proxy `/api` → `:9933`).
- Login (mock): **admin@nexus.com** / **nexus123**

---

## 4. Roteiro de demonstração (fluxo completo)
1. **Login** → cai em *Minhas Trilhas*.
2. **Admin · Trilhas**:
   - Criar a trilha **"IA para Devs"** (nível `INTERMEDIARIO`, selecionar os cursos *Prompt*, *RAG*, *Agentes*);
   - **Publicar**;
   - **Atribuir por nível** (`INTERMEDIARIO`).
3. **Minhas Trilhas**:
   - Em *"Sou:"*, escolher **Bruno Dev**;
   - Ver a trilha, ler o **texto** de um curso e **Marcar como concluído**;
   - **Fazer quiz** (curso *RAG*) → responder → **Enviar** → ver o **resultado** (% e aviso de reforço se < 70%).
4. *(Opcional, requer `OPENAI_API_KEY`)* **RAG**: `POST /api/rag/ingest` e depois `POST /api/rag/ask`.

### Alternativa sem front
`poc-edu-api/requests.http` (REST Client do VS Code/IntelliJ) executa o mesmo fluxo via chamadas HTTP.

---

## Estado e pendências conhecidas
- **Codificado e compilando**: back (36 fontes, JDK 22) e front (`ng build` OK). Falta apenas o **runtime end-to-end** (este guia).
- **IA**: a *geração de quiz* e a *sugestão de trilha* por LLM têm o ponto de plugagem pronto no `RagService` — ativar quando houver `OPENAI_API_KEY`.
- **Conteúdo dos cursos**: textos adaptados do catálogo **Percipio** (sem vídeo/player; conclusão é só "sim/não"). Os seeds estão sem acentuação por segurança de encoding — refinar se desejado.
- Ambiente de validação do front (fora do OneDrive) em `C:\Users\bcostoli\poc-edu-web-build` pode ser removido.

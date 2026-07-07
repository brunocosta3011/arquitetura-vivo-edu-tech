# Contexto da PoC — Vivo Tech Academy (IA + Educação)
> Handoff para retomar o trabalho em um novo chat sem perder o racional.

## 1. Negócio / Origem
- Pré-venda **NTT DATA → Telefônica/Vivo**. RFP "Escritório de Arquitetura" (pasta `26-06-09 - Vivo PoC`).
- Objetivo: responder à **PoC (Anexo II da RFP)** dos itens **5.2 (P&D/Garagem)** e **5.4 (Educação Tech)**.
- Solução decidida: **plataforma de trilhas de aprendizagem com IA (RAG)**, recorte de **2 semanas**.

## 2. Produto / Decisões
- **Fluxo:** Admin monta e atribui trilha → Colaborador lê o curso (**texto simples, SEM vídeo/player**) e marca **"concluído" (sim/não, sem tracking de tempo/progresso)** → faz **quiz** → vê **resultado (% + reforço se < 70%)**.
- Foco no nível **Intermediário (Dev)**. Gamificação/personalização = mock. Teste A/B = desenhado, não executado.
- **Catálogo:** 15 cursos de IA **adaptados para PT** do relatório **Percipio** (`Percipio All Content Listing...xlsx`, 165k itens, quase só em inglês → adaptados manualmente). Trilha demo usa cursos [5,9,10]; quiz no curso 9 (RAG).
- **Reuso do projeto Nexus** (`C:\Users\bcostoli\Fontes\Nexus`, que já era uma PoC Vivo) como base técnica. ⚠️ **Toda referência visual "Nexus" foi removida** → identidade **"Vivo Tech Academy"**.

## 3. Stack e estrutura (em `fontes/`)
- `infra-local/` — docker-compose (Postgres + **pgvector**).
- `poc-edu-api/` — back **Java 21 + Spring Boot 3.4.5**, JPA + **Flyway**, **Spring AI 1.0.0** (OpenAI + pgvector). Pacote `br.com.nexus.edu` (interno, não-visual).
- `poc-edu-web/` — front **Angular 19** standalone (login mock, app-shell, 3 telas).
- Docs: `PLANO.md` (F1–F14), `COMO-RODAR.md`, `CONTEXTO.md` (este), READMEs, `poc-edu-api/requests.http`.

## 4. Estado atual — ✅ FUNCIONA
- Back compila (36 fontes). Front compila (`ng build` OK).
- **Teste funcional OK rodando de verdade** (Rancher Desktop): Postgres(**5433**) + back(**9933**) + front(**4200**).
- Fluxo validado ponta a ponta: criar/publicar/atribuir trilha → concluir curso → quiz (2/3 = 66,67%, reforço=true).
- Endpoints: `/api/cursos`, `/api/usuarios`, `/api/trilhas` (criar/publicar/atribuir), `/api/usuarios/{id}/trilhas`, `/api/usuarios/{id}/cursos/{id}/concluir`, `/api/usuarios/{id}/conclusoes`, `/api/cursos/{id}/quiz`, `/api/quiz/{id}/submeter`, `/api/usuarios/{id}/resultados`, `/api/rag/ingest`, `/api/rag/ask`.

## 5. Ambiente e GOTCHAS (crítico para retomar)
- **JDK 22** para compilar/rodar: `$env:JAVA_HOME='C:\Program Files\Java\jdk-22'` (o default é jdk-17, não serve para release 21). Maven em `C:\develop\apache-maven-3.9.6`.
- **Docker via Rancher Desktop** (engine **dockerd/moby**; Kubernetes ativo).
- ⚠️ **PostgreSQL 15 nativo no Windows ocupa a 5432** → o container pgvector usa **5433** (`docker-compose.yml` + `application.yml`).
- ⚠️ **Spring AI OpenAI exige api-key não-vazia** só para instanciar o bean de embedding → subir o back com `$env:OPENAI_API_KEY='sk-noop-placeholder'` enquanto a IA real não está integrada.
- ⚠️ **OneDrive trava `mvn clean`** (lock de sync) → usar `Remove-Item -Recurse -Force target` + `mvn compile`/`spring-boot:run` (sem `clean`).
- **Front roda de `C:\Users\bcostoli\poc-edu-web-build`** (cópia fora do OneDrive, já com `node_modules`) — `npm start` (ng serve com proxy `/api`→9933).
- **Login mock:** `admin@vivo.com` / `vivo123`.

## 6. Como rodar (resumo)
```powershell
# 1) Postgres (5433)
docker compose -f "fontes/infra-local/docker-compose.yml" up -d
# 2) Back (9933)
$env:JAVA_HOME='C:\Program Files\Java\jdk-22'; $env:OPENAI_API_KEY='sk-noop-placeholder'
mvn -f "fontes/poc-edu-api/pom.xml" spring-boot:run
# 3) Front (4200)
npm --prefix "C:\Users\bcostoli\poc-edu-web-build" start
```

## 7. Pendências / próximos passos
- **Integrar LLM free do Hugging Face** (o pedido em aberto): chat via **endpoint OpenAI-compatible do HF** (`https://router.huggingface.co` + token HF, reusando o starter OpenAI, model ex. `meta-llama/Llama-3.1-8B-Instruct`); **embeddings LOCAIS** via `spring-ai-transformers` (ONNX, ex. `intfloat/multilingual-e5-small`). ⚠️ a dimensão muda de 1536 → recriar a tabela `vector_store` (ajustar `dimensions` no `application.yml`).
- **Criar trilha via RAG (NÃO implementado):** falta (a) indexar os cursos no vetor, (b) endpoint `POST /api/trilhas/sugerir {objetivo,nivel}` (busca semântica + LLM), (c) botão "Sugerir com IA" no front. Hoje a criação de trilha é **manual** (seleção de cursos).
- **Gerar quiz via LLM** (ponto de plugagem pronto no `RagService`).
- **Polish:** acentuação dos seeds (deixados sem acento por encoding), pequenos ajustes visuais.

## 8. Proposta comercial (contexto RFP)
- `Escritorio de Arquitetura NTT DATA Proposta Técnica v1.pdf` cobre as 5 frentes e 17 serviços, mas com **não-conformidades de forma**: é um deck PowerPoint (a RFP exige Word/Excel), não traz a resposta **ponto-a-ponto/planilha** exigida, e **mistura conteúdo comercial+jurídico** dentro da proposta técnica.

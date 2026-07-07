# Plano de Implementação — PoC IA + Educação Tech (itens 5.2 e 5.4)

> Reaproveita o projeto **Nexus** (`C:\Users\bcostoli\Fontes\Nexus`), que já é uma PoC Vivo,
> para entregar em **2 semanas** uma aplicação de trilhas de aprendizagem com IA (RAG).

## 1. Visão
Construir, sobre a base técnica do Nexus, um **assistente de trilha** que usa **RAG** sobre os
conteúdos das formações para: montar a trilha (admin), e acompanhar o colaborador — tirar dúvidas,
resumir, gerar quiz, avaliar e recomendar reforço. Foco no caminho feliz, nível **Intermediário (Dev)**.

## 2. Stack-alvo (herdada do Nexus + o que é novo)

| Camada | Reaproveita do Nexus | Novo na PoC |
|---|---|---|
| Back base | Java 21, Spring Boot 3.3.3, arquitetura hexagonal, Postgres + Flyway, MapStruct, Lombok, OpenAPI/Swagger | — |
| IA / RAG | — | **Spring AI** (chat + embeddings) + **pgvector** (vector store) |
| Front | Angular 19 standalone, `app-shell`, **auth (login mock + guard + interceptor)**, shared components, SCSS | Features novas (builder de trilha, trilha do colaborador, assistente/chat, quiz, resultados) |
| Auth | Login mock + guard + interceptor (já prontos) | Mantém mock (suficiente p/ PoC) |
| Infra | docker-compose, Dockerfile, GitHub Actions, Sonar/JaCoCo | Trocar Postgres pela imagem **pgvector**; **remover** Kafka/Kong/Zipkin (fora do escopo) |
| Persistência | Postgres + Flyway, padrão entity/repository/DTO/mapper | Tabelas novas (formação, trilha, curso, perfil, usuário, atribuição, quiz, resultado) |

## 3. Estrutura da pasta `fontes/`
```
fontes/
  poc-edu-api/     # back Spring Boot (base nexus-change-api; domínio GMUD removido)
  poc-edu-web/     # front Angular (base nexus-web-main; features novas)
  infra-local/     # docker-compose: postgres+pgvector + app
  docs/            # documentação (este plano, modelo de dados, API, roteiro de demo)
```
Pacote base do back sugerido: `br.com.nexus.edu` (refactor mínimo a partir de `br.com.nexus.change`).

## 4. Mapeamento Funcionalidades (F1–F14) → Implementação

| F | Funcionalidade | Onde | Reuso/Novo |
|---|---|---|---|
| F1 | Ingestão/indexação dos conteúdos | back: serviço de ingestão (Spring AI: leitura + chunking + embeddings → pgvector) | Novo |
| F2 | Busca semântica aterrada | back: `VectorStore.similaritySearch` | Novo |
| F3 | Admin descreve objetivo + nível | front: tela *builder*; back: endpoint | Novo (front reusa shell) |
| F4 | IA sugere a trilha | back: RAG (retrieval + prompt) → lista de cursos | Novo |
| F5 | Revisar e publicar a trilha | front: seleção; back: persiste Trilha/ItemTrilha | Novo (reusa JPA/Flyway) |
| F6 | Perfil + acessar a trilha | front: seletor de perfil (reusa auth/role) + lista | Reuso auth |
| F7 | Estudar o conteúdo | front: visualização do curso | Novo simples |
| F8 | Chat de dúvidas (mentor) | back: RAG QA; front: chat | Novo |
| F9 | Resumo sob demanda | back: summarize (LLM); front: botão | Novo |
| F10 | Quiz gerado pela IA | back: geração estruturada (JSON); front: tela quiz | Novo |
| F11 | Correção automática + % | back: serviço de avaliação | Novo |
| F12 | Armazenar resultados | back: entidade Resultado + repository + Flyway | Novo (reusa padrão) |
| F13 | Recomendação de reforço | back: regra (% < limiar) + LLM | Novo |
| F14 | Painel de resultados | front: dashboard; back: endpoints de consulta | Novo |

## 5. O que removemos do Nexus (fora do escopo da PoC)
- **Kafka / event-driven**, **Kong (gateway)**, **Zipkin (tracing)** — desnecessários para a PoC.
- Domínio **GMUD / Deploy / Catalog** (substituído pelo domínio educacional).
- `nexus-deploy-api` inteiro (segundo microserviço).

## 6. Cronograma (2 semanas / caminho feliz)
**Semana 1 — base + RAG + montar trilha**
- Scaffold da `fontes` a partir do Nexus (limpar GMUD, manter auth/shell/esteira).
- Postgres com pgvector + Spring AI configurado.
- F1–F2 (ingestão + busca), F3–F5 (montar/publicar trilha), telas base (login reuso, shell, builder).

**Semana 2 — experiência do colaborador + avaliação + demo**
- F8–F9 (chat de dúvidas + resumo), F10–F11 (quiz + correção), F13 (reforço), F14 (resultados).
- Integração, roteiro de demo, ajustes finais.

## 7. Decisões e dependências
- **D1 (crítica) — Provedor de LLM + embeddings**: Azure OpenAI / OpenAI / Anthropic / local (Ollama).
  Define dependências do `pom.xml` (Spring AI) e credenciais. **Bloqueante para o RAG.**
- **D2 — pgvector**: usar imagem `pgvector/pgvector` no docker-compose.
- **D3 — Auth**: manter mock do Nexus (suficiente p/ PoC).
- **D4 — Conteúdos das formações**: onde estão e em que formato (PDF, DOCX, Markdown)? É a fonte do RAG.

## 8. Riscos
- Provedor/credenciais de LLM indisponíveis a tempo (mitigar: usar sandbox NTT / chave própria).
- Volume/qualidade dos conteúdos para o RAG (mitigar: começar com um conjunto pequeno e curado).
- Escopo: segurar o caminho feliz (1 trilha, nível Dev, poucos cursos).

## 9. Próximos passos
1. Definir **D1 (provedor de LLM)** e **D4 (conteúdos)**.
2. Executar o **scaffold** da `fontes` (copiar e limpar a base do Nexus, plugar Spring AI + pgvector).
3. Implementar por blocos conforme o cronograma.

# Fundamentos de IA Generativa e RAG para Desenvolvedores

## O que são LLMs
Large Language Models (LLMs) são modelos treinados em grandes volumes de texto que
predizem o próximo token a partir de um contexto. Eles geram texto, código e respostas,
mas têm duas limitações importantes: conhecimento congelado na data de treino e tendência
a "alucinar" (inventar respostas plausíveis porém incorretas).

## O que é RAG (Retrieval-Augmented Generation)
RAG é uma técnica que conecta o LLM a uma base de conhecimento externa. Em vez de confiar
apenas no que o modelo "memorizou", o sistema primeiro RECUPERA os trechos mais relevantes
de uma base e os injeta no prompt como contexto. Assim, a resposta fica "aterrada" em
conteúdo confiável e atualizado, reduzindo alucinações.

O fluxo típico de RAG tem duas fases:
1. Ingestão: os documentos são divididos em pedaços (chunks), transformados em vetores
   (embeddings) e gravados em um banco vetorial.
2. Consulta: a pergunta do usuário também vira um vetor; o banco retorna os chunks mais
   semelhantes; esses chunks entram no prompt; o LLM gera a resposta final.

## O que são embeddings
Embeddings são representações numéricas (vetores) de um texto, em que textos com significado
parecido ficam próximos no espaço vetorial. A busca por similaridade compara o vetor da
pergunta com os vetores dos conteúdos para encontrar os trechos mais relevantes.

## RAG x Fine-tuning
RAG e fine-tuning resolvem problemas diferentes. RAG é indicado quando o conhecimento muda
com frequência ou precisa ser rastreável: você atualiza a base, não o modelo. Fine-tuning
é indicado para ensinar um estilo, formato ou tarefa específica ao modelo. Em muitos casos
práticos, RAG é mais barato, mais rápido de atualizar e mais fácil de auditar do que treinar
um modelo. As duas técnicas também podem ser combinadas.

## Banco vetorial e pgvector
Um banco vetorial armazena embeddings e faz busca por similaridade de forma eficiente.
O pgvector é uma extensão do PostgreSQL que adiciona um tipo de dado de vetor e índices
(como HNSW) para busca aproximada de vizinhos mais próximos. Permite usar o PostgreSQL que
a equipe já conhece como base do RAG, sem introduzir um banco novo.

## Boas práticas de prompt em RAG
- Instrua o modelo a responder SOMENTE com base no contexto recuperado.
- Peça que ele admita quando a resposta não está no contexto, em vez de inventar.
- Ajuste o tamanho do chunk e a quantidade de trechos recuperados (top-k) conforme a base.
- Mantenha a temperatura baixa para respostas mais objetivas e consistentes.

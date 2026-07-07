-- Quiz de exemplo para o curso "RAG na Pratica" (id 9), para a demo ter
-- conteudo avaliavel sem depender de IA nem de criacao manual via API.

insert into quiz (id, curso_id) values (1, 9);

insert into pergunta (id, quiz_id, enunciado) values
 (1, 1, 'O que o componente de retrieval faz em uma arquitetura RAG?'),
 (2, 1, 'Qual banco/extensao esta PoC usa para armazenar e buscar embeddings?'),
 (3, 1, 'Qual a principal vantagem do RAG frente a usar somente o modelo de linguagem?');

insert into alternativa (id, pergunta_id, texto, correta) values
 (1, 1, 'Busca trechos relevantes em uma base de conhecimento antes de gerar a resposta', true),
 (2, 1, 'Treina o modelo de linguagem do zero a cada pergunta', false),
 (3, 1, 'Compila o codigo-fonte da aplicacao', false),
 (4, 2, 'PostgreSQL com a extensao pgvector', true),
 (5, 2, 'Um arquivo CSV em disco', false),
 (6, 2, 'Apenas memoria RAM volatil', false),
 (7, 3, 'Respostas aterradas em conteudo atualizado, reduzindo alucinacao', true),
 (8, 3, 'Elimina a necessidade de qualquer modelo de linguagem', false),
 (9, 3, 'Garante que a resposta nunca muda', false);

-- Ajusta as sequences para nao colidir com insercoes futuras via API
select setval('quiz_id_seq',        (select max(id) from quiz));
select setval('pergunta_id_seq',    (select max(id) from pergunta));
select setval('alternativa_id_seq', (select max(id) from alternativa));

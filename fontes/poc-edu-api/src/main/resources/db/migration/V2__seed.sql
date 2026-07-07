-- Dados de exemplo para a demo (caminho feliz).
-- Cursos de IA adaptados para PT-BR a partir do catalogo Skillsoft Percipio
-- (o campo codigo_conteudo guarda o ID de referencia no Percipio).

insert into usuario (nome, email, nivel, role) values
 ('Admin Vivo',         'admin@vivo.com',  'INTERMEDIARIO', 'ADMIN'),
 ('Bruno Dev',          'bruno@vivo.com',  'INTERMEDIARIO', 'COLABORADOR'),
 ('Carla Sustentacao',  'carla@vivo.com',  'INICIANTE',     'COLABORADOR'),
 ('Diego Arquiteto',    'diego@vivo.com',  'AVANCADO',      'COLABORADOR');

insert into curso (id, titulo, descricao, nivel, tipo, habilidades, duracao_horas, codigo_conteudo, fonte_ref) values
 (1,  'Fundamentos de IA Generativa e LLMs', 'Conceitos essenciais de IA generativa e modelos de linguagem (LLMs): o que sao, como funcionam e onde aplicar no dia a dia da TI.', 'INICIANTE', 'Course', 'IA Generativa, LLM, Fundamentos', 1.5, 'it_fundia_pt', 'percipio'),
 (2,  'Introducao a Redes Neurais', 'Como redes neurais aprendem: neuronios, camadas e treinamento, explicado de forma intuitiva.', 'INICIANTE', 'Course', 'Redes Neurais, Deep Learning', 2.0, 'it_intronn_pt', 'percipio'),
 (3,  'Aprendizado Supervisionado, Nao Supervisionado e Profundo', 'Diferencas entre os principais tipos de aprendizado de maquina e quando usar cada um.', 'INICIANTE', 'Course', 'Machine Learning, Tipos de Aprendizado', 1.5, 'it_sdpyai_pt', 'percipio'),
 (4,  'Primeiros Passos com NLP', 'Processamento de Linguagem Natural: tarefas, modelos e aplicacoes praticas em texto.', 'INTERMEDIARIO', 'Course', 'NLP, Processamento de Texto', 1.0, 'it_nlpintro_pt', 'percipio'),
 (5,  'Introducao a Prompt Engineering', 'Como escrever instrucoes eficazes para LLMs e obter respostas melhores e mais consistentes.', 'INTERMEDIARIO', 'Course', 'Prompt Engineering', 1.0, 'it_promptintro_pt', 'percipio'),
 (6,  'Tecnicas Avancadas de Prompt Engineering', 'Padroes de prompting (few-shot, chain-of-thought) e boas praticas para casos reais.', 'INTERMEDIARIO', 'Course', 'Prompt Engineering, NLP', 1.9, 'it_peprindj_pt', 'percipio'),
 (7,  'IA Generativa com Azure OpenAI', 'Uso do Azure OpenAI Service para gerar texto, imagem e audio em aplicacoes.', 'INTERMEDIARIO', 'Course', 'IA Generativa, Azure OpenAI', 1.5, 'it_aiazopadj_pt', 'percipio'),
 (8,  'Planejando um Projeto de IA Generativa', 'Como planejar um projeto de IA generativa: escopo, riscos e mitigacoes.', 'INTERMEDIARIO', 'Course', 'Planejamento, IA Generativa', 1.0, 'it_planiagen_pt', 'percipio'),
 (9,  'RAG na Pratica: LLMs Aumentados por Recuperacao', 'Retrieval Augmented Generation: combine busca semantica e LLMs para respostas aterradas e atualizadas.', 'INTERMEDIARIO', 'Course', 'RAG, LLM, Busca Semantica', 1.9, 'it_ragaugllm_pt', 'percipio'),
 (10, 'Introducao a Agentes de IA', 'O que sao agentes de IA e como orquestram ferramentas para resolver tarefas com LLMs.', 'INTERMEDIARIO', 'Course', 'Agentes de IA, LangChain', 2.0, 'it_introagents_pt', 'percipio'),
 (11, 'Modelos de Atencao e Transformers para NLP', 'Mecanismos de atencao e a arquitetura Transformer, base dos LLMs modernos.', 'AVANCADO', 'Course', 'Transformers, NLP, Deep Learning', 2.3, 'it_nlpdeldj_pt', 'percipio'),
 (12, 'Aprendizado por Reforco: Principios', 'Fundamentos de Reinforcement Learning: agentes, recompensas e politicas.', 'AVANCADO', 'Course', 'Reinforcement Learning', 1.2, 'it_mlarlndj_pt', 'percipio'),
 (13, 'MLOps: Operacoes de Machine Learning', 'Ciclo de vida de modelos em producao: versionamento, deploy, monitoramento e governanca.', 'AVANCADO', 'Course', 'MLOps, DevOps, Machine Learning', 1.0, 'it_clawsaif_pt', 'percipio'),
 (14, 'Explicabilidade de Modelos com SHAP', 'Como interpretar previsoes de modelos de ML usando SHAP para transparencia e confianca.', 'AVANCADO', 'Course', 'Explicabilidade, SHAP', 1.0, 'it_introshap_pt', 'percipio'),
 (15, 'Estrategia de Dados para IA/ML', 'Modelo de maturidade analitica e como estruturar dados para suportar iniciativas de IA/ML.', 'INTERMEDIARIO', 'Course', 'Estrategia de Dados, Analytics', 0.7, 'it_aidaisdj_pt', 'percipio');

select setval('curso_id_seq', (select max(id) from curso));

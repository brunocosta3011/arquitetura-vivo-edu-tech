-- Dominio educacional da PoC (trilha -> perfil -> curso -> quiz -> resultado)
-- A tabela vector_store (RAG) e criada pelo Spring AI pgvector (initialize-schema).

create table usuario (
    id      bigserial primary key,
    nome    varchar(150) not null,
    email   varchar(180) not null unique,
    nivel   varchar(20)  not null,
    role    varchar(20)  not null default 'COLABORADOR'
);

create table curso (
    id              bigserial primary key,
    titulo          varchar(200) not null,
    descricao       text,
    nivel           varchar(20)  not null,
    tipo            varchar(40),
    habilidades     text,
    duracao_horas   numeric(6,2),
    codigo_conteudo varchar(80),
    fonte_ref       varchar(300)
);

create table trilha (
    id        bigserial primary key,
    titulo    varchar(200) not null,
    objetivo  text,
    nivel     varchar(20)  not null,
    status    varchar(20)  not null default 'RASCUNHO',
    criado_em timestamp    not null default now()
);

create table trilha_curso (
    trilha_id bigint not null references trilha(id) on delete cascade,
    curso_id  bigint not null references curso(id),
    ordem     int    not null,
    primary key (trilha_id, ordem)
);

create table atribuicao (
    id           bigserial primary key,
    trilha_id    bigint not null references trilha(id),
    usuario_id   bigint not null references usuario(id),
    status       varchar(20) not null default 'ATRIBUIDA',
    atribuido_em timestamp   not null default now(),
    unique (trilha_id, usuario_id)
);

create table conclusao_curso (
    id           bigserial primary key,
    usuario_id   bigint  not null references usuario(id),
    curso_id     bigint  not null references curso(id),
    concluido    boolean not null default false,
    concluido_em timestamp,
    unique (usuario_id, curso_id)
);

create table quiz (
    id        bigserial primary key,
    curso_id  bigint not null references curso(id),
    criado_em timestamp not null default now()
);

create table pergunta (
    id         bigserial primary key,
    quiz_id    bigint not null references quiz(id) on delete cascade,
    enunciado  text   not null
);

create table alternativa (
    id          bigserial primary key,
    pergunta_id bigint  not null references pergunta(id) on delete cascade,
    texto       text    not null,
    correta     boolean not null default false
);

create table resultado (
    id           bigserial primary key,
    usuario_id   bigint not null references usuario(id),
    quiz_id      bigint not null references quiz(id),
    acertos      int    not null,
    total        int    not null,
    percentual   numeric(5,2) not null,
    realizado_em timestamp    not null default now()
);

create index idx_curso_nivel        on curso(nivel);
create index idx_atribuicao_usuario on atribuicao(usuario_id);
create index idx_conclusao_usuario  on conclusao_curso(usuario_id);
create index idx_resultado_usuario  on resultado(usuario_id);

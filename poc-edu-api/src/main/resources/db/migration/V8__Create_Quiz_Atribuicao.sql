CREATE TABLE quiz_atribuicao (
    id BIGSERIAL PRIMARY KEY,
    quiz_id BIGINT NOT NULL,
    usuario_id BIGINT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'ATRIBUIDA',
    atribuido_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_quiz_atribuicao_quiz FOREIGN KEY (quiz_id) REFERENCES quiz (id),
    CONSTRAINT fk_quiz_atribuicao_usuario FOREIGN KEY (usuario_id) REFERENCES usuario (id)
);

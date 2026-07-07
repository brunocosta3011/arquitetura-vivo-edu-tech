CREATE TABLE carga_dados_job (
    id UUID PRIMARY KEY,
    status VARCHAR(50) NOT NULL,
    mensagem_erro TEXT,
    total_linhas INT DEFAULT 0,
    linhas_processadas INT DEFAULT 0,
    criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    atualizado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

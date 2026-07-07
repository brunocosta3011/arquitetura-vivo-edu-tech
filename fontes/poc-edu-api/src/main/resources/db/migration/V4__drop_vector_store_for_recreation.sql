-- Limpa a tabela vector_store antiga para forçar a recriação pelo Spring AI com as novas dimensões (384)
DROP TABLE IF EXISTS vector_store CASCADE;

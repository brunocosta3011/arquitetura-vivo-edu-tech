package br.com.nexus.edu.api.dto;

import java.time.LocalDateTime;

public interface ConclusaoDtos {

    record ConcluirRequest(boolean concluido) {}

    record ConclusaoDTO(
            Long usuarioId,
            Long cursoId,
            String cursoTitulo,
            boolean concluido,
            LocalDateTime concluidoEm
    ) {}
}

package br.com.nexus.edu.api.dto;

import br.com.nexus.edu.api.dto.CatalogoDtos.CursoDTO;
import br.com.nexus.edu.domain.NivelPerfil;
import br.com.nexus.edu.domain.StatusTrilha;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.util.List;

public interface TrilhaDtos {

    record CriarTrilhaRequest(
            @NotBlank String titulo,
            String objetivo,
            @NotNull NivelPerfil nivel,
            List<Long> cursoIds
    ) {}

    record TrilhaDTO(
            Long id,
            String titulo,
            String objetivo,
            NivelPerfil nivel,
            StatusTrilha status,
            List<CursoDTO> cursos
    ) {}

    record AtribuirRequest(List<Long> usuarioIds, NivelPerfil nivel) {}

    record AtribuicaoDTO(
            Long id,
            Long trilhaId,
            String trilhaTitulo,
            Long usuarioId,
            String usuarioNome,
            String status
    ) {}
}

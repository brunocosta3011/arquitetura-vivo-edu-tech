package br.com.nexus.edu.api.dto;

import br.com.nexus.edu.domain.NivelPerfil;

public interface CatalogoDtos {

    record CursoDTO(Long id, String titulo, String descricao, NivelPerfil nivel, String fonteRef) {}

    record UsuarioDTO(Long id, String nome, String email, NivelPerfil nivel, String role) {}

    record CriarUsuarioRequest(String nome, String email, NivelPerfil nivel, String role) {}
}

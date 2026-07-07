package br.com.nexus.edu.repository;

import br.com.nexus.edu.domain.NivelPerfil;
import br.com.nexus.edu.domain.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {
    List<Usuario> findByNivel(NivelPerfil nivel);
}

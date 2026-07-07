package br.com.nexus.edu.repository;

import br.com.nexus.edu.domain.Curso;
import br.com.nexus.edu.domain.NivelPerfil;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CursoRepository extends JpaRepository<Curso, Long> {
    List<Curso> findByNivel(NivelPerfil nivel);
}

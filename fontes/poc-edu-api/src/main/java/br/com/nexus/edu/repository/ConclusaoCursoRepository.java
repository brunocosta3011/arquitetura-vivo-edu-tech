package br.com.nexus.edu.repository;

import br.com.nexus.edu.domain.ConclusaoCurso;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ConclusaoCursoRepository extends JpaRepository<ConclusaoCurso, Long> {

    List<ConclusaoCurso> findByUsuarioId(Long usuarioId);

    Optional<ConclusaoCurso> findByUsuarioIdAndCursoId(Long usuarioId, Long cursoId);
}

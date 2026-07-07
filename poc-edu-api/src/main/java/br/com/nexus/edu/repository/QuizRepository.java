package br.com.nexus.edu.repository;

import br.com.nexus.edu.domain.Quiz;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface QuizRepository extends JpaRepository<Quiz, Long> {
    Optional<Quiz> findFirstByCursoId(Long cursoId);
}

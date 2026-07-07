package br.com.nexus.edu.repository;

import br.com.nexus.edu.domain.QuizAtribuicao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuizAtribuicaoRepository extends JpaRepository<QuizAtribuicao, Long> {
    List<QuizAtribuicao> findByUsuarioId(Long usuarioId);
    List<QuizAtribuicao> findByQuizId(Long quizId);
}

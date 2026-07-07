package br.com.nexus.edu.repository;

import br.com.nexus.edu.domain.Atribuicao;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AtribuicaoRepository extends JpaRepository<Atribuicao, Long> {
    List<Atribuicao> findByUsuarioId(Long usuarioId);
    List<Atribuicao> findByTrilhaId(Long trilhaId);

    boolean existsByTrilhaIdAndUsuarioId(Long trilhaId, Long usuarioId);
}

package br.com.nexus.edu.repository;

import br.com.nexus.edu.domain.StatusTrilha;
import br.com.nexus.edu.domain.Trilha;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface TrilhaRepository extends JpaRepository<Trilha, Long> {
    List<Trilha> findByStatus(StatusTrilha status);
}

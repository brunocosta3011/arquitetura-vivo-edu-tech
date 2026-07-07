package br.com.nexus.edu.repository;

import br.com.nexus.edu.domain.CargaDadosJob;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface CargaDadosJobRepository extends JpaRepository<CargaDadosJob, UUID> {
}

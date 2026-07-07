package br.com.nexus.edu.repository;

import br.com.nexus.edu.domain.Resultado;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ResultadoRepository extends JpaRepository<Resultado, Long> {
    List<Resultado> findByUsuarioId(Long usuarioId);
}

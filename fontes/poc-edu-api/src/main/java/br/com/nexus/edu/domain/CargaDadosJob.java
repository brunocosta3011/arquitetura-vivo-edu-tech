package br.com.nexus.edu.domain;

import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "carga_dados_job")
@Data
public class CargaDadosJob {

    @Id
    private UUID id;

    @Enumerated(EnumType.STRING)
    private JobStatus status;

    private String mensagemErro;

    private Integer totalLinhas = 0;

    private Integer linhasProcessadas = 0;

    private LocalDateTime criadoEm;

    private LocalDateTime atualizadoEm;

    public CargaDadosJob() {
        this.id = UUID.randomUUID();
        this.criadoEm = LocalDateTime.now();
        this.atualizadoEm = LocalDateTime.now();
        this.status = JobStatus.PROCESSING;
    }
}

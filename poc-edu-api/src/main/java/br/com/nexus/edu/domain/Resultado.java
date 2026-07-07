package br.com.nexus.edu.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "resultado")
@Getter
@Setter
public class Resultado {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @ManyToOne(optional = false)
    @JoinColumn(name = "quiz_id")
    private Quiz quiz;

    @Column(nullable = false)
    private int acertos;

    @Column(nullable = false)
    private int total;

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal percentual;

    @Column(name = "realizado_em", nullable = false)
    private LocalDateTime realizadoEm = LocalDateTime.now();
}

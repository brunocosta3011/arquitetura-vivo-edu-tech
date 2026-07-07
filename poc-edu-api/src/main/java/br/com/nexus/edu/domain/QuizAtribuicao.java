package br.com.nexus.edu.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "quiz_atribuicao")
@Getter
@Setter
public class QuizAtribuicao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "quiz_id")
    private Quiz quiz;

    @ManyToOne(optional = false)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatusAtribuicao status = StatusAtribuicao.ATRIBUIDA;

    @Column(name = "atribuido_em", nullable = false)
    private LocalDateTime atribuidoEm = LocalDateTime.now();
}

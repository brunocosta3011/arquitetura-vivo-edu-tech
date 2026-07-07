package br.com.nexus.edu.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;

@Entity
@Table(name = "atribuicao")
@Getter
@Setter
public class Atribuicao {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "trilha_id")
    private Trilha trilha;

    @ManyToOne(optional = false)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatusAtribuicao status = StatusAtribuicao.ATRIBUIDA;

    @Column(name = "atribuido_em", nullable = false)
    private LocalDateTime atribuidoEm = LocalDateTime.now();
}

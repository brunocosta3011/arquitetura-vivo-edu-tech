package br.com.nexus.edu.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "trilha")
@Getter
@Setter
public class Trilha {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String titulo;

    @Column(columnDefinition = "text")
    private String objetivo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private NivelPerfil nivel;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private StatusTrilha status = StatusTrilha.RASCUNHO;

    @Column(name = "criado_em", nullable = false)
    private LocalDateTime criadoEm = LocalDateTime.now();

    @ManyToMany
    @JoinTable(
            name = "trilha_curso",
            joinColumns = @JoinColumn(name = "trilha_id"),
            inverseJoinColumns = @JoinColumn(name = "curso_id")
    )
    @OrderColumn(name = "ordem")
    private List<Curso> cursos = new ArrayList<>();
}

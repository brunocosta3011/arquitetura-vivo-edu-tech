package br.com.nexus.edu.domain;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "curso")
@Getter
@Setter
public class Curso {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(columnDefinition = "text", nullable = false)
    private String titulo;

    /** Texto simples do conteudo (exibido ao colaborador). */
    @Column(columnDefinition = "text")
    private String descricao;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private NivelPerfil nivel;

    /** Metadados do catalogo Percipio (alimentam o RAG). */
    @Column(length = 40)
    private String tipo;

    @Column(columnDefinition = "text")
    private String habilidades;

    @Column(name = "duracao_horas", precision = 6, scale = 2)
    private BigDecimal duracaoHoras;

    @Column(name = "codigo_conteudo", length = 80)
    private String codigoConteudo;

    @Column(name = "fonte_ref", columnDefinition = "text")
    private String fonteRef;
}

package br.com.nexus.edu.api.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public interface QuizDtos {

    // --- entrada (admin / geracao) ---
    record AlternativaRequest(@NotBlank String texto, boolean correta) {}

    record PerguntaRequest(@NotBlank String enunciado, List<AlternativaRequest> alternativas) {}

    record CriarQuizRequest(List<PerguntaRequest> perguntas) {}

    // --- saida para o colaborador (sem revelar a correta) ---
    record AlternativaDTO(Long id, String texto) {}

    record PerguntaDTO(Long id, String enunciado, List<AlternativaDTO> alternativas) {}

    record QuizDTO(Long id, Long cursoId, String cursoTitulo, List<PerguntaDTO> perguntas) {}

    // --- atribuicao ---
    record AtribuirQuizRequest(List<Long> usuarioIds) {}

    record QuizAtribuicaoDTO(Long id, Long quizId, String cursoTitulo, LocalDateTime atribuidoEm) {}

    // --- submissao e resultado ---
    record RespostaItem(@NotNull Long perguntaId, @NotNull Long alternativaId) {}

    record SubmeterQuizRequest(@NotNull Long usuarioId, List<RespostaItem> respostas) {}

    record ResultadoDTO(
            Long id,
            Long usuarioId,
            Long quizId,
            String cursoTitulo,
            int acertos,
            int total,
            BigDecimal percentual,
            boolean reforcoRecomendado,
            LocalDateTime realizadoEm
    ) {}
}

package br.com.nexus.edu.service;

import br.com.nexus.edu.api.dto.QuizDtos.AlternativaDTO;
import br.com.nexus.edu.api.dto.QuizDtos.CriarQuizRequest;
import br.com.nexus.edu.api.dto.QuizDtos.PerguntaDTO;
import br.com.nexus.edu.api.dto.QuizDtos.QuizDTO;
import br.com.nexus.edu.api.dto.QuizDtos.ResultadoDTO;
import br.com.nexus.edu.api.dto.QuizDtos.SubmeterQuizRequest;
import br.com.nexus.edu.domain.Alternativa;
import br.com.nexus.edu.domain.Curso;
import br.com.nexus.edu.domain.Pergunta;
import br.com.nexus.edu.domain.Quiz;
import br.com.nexus.edu.domain.Resultado;
import br.com.nexus.edu.domain.Usuario;
import br.com.nexus.edu.repository.CursoRepository;
import br.com.nexus.edu.repository.QuizAtribuicaoRepository;
import br.com.nexus.edu.repository.QuizRepository;
import br.com.nexus.edu.repository.ResultadoRepository;
import br.com.nexus.edu.repository.UsuarioRepository;
import br.com.nexus.edu.domain.QuizAtribuicao;
import br.com.nexus.edu.api.dto.QuizDtos.AtribuirQuizRequest;
import br.com.nexus.edu.api.dto.QuizDtos.QuizAtribuicaoDTO;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class QuizService {

    private static final BigDecimal LIMIAR_REFORCO = new BigDecimal("70");

    private final QuizRepository quizRepository;
    private final CursoRepository cursoRepository;
    private final UsuarioRepository usuarioRepository;
    private final ResultadoRepository resultadoRepository;
    private final QuizAtribuicaoRepository quizAtribuicaoRepository;

    @Transactional(readOnly = true)
    public List<QuizDTO> obterTodos() {
        return quizRepository.findAll().stream().map(this::toQuizDTO).toList();
    }

    @Transactional
    public QuizDTO criarQuiz(Long cursoId, CriarQuizRequest req) {
        Curso curso = cursoRepository.findById(cursoId)
                .orElseThrow(() -> new NoSuchElementException("Curso nao encontrado: " + cursoId));
        var quiz = new Quiz();
        quiz.setCurso(curso);
        if (req.perguntas() != null) {
            for (var pr : req.perguntas()) {
                var pergunta = new Pergunta();
                pergunta.setQuiz(quiz);
                pergunta.setEnunciado(pr.enunciado());
                if (pr.alternativas() != null) {
                    for (var ar : pr.alternativas()) {
                        var alt = new Alternativa();
                        alt.setPergunta(pergunta);
                        alt.setTexto(ar.texto());
                        alt.setCorreta(ar.correta());
                        pergunta.getAlternativas().add(alt);
                    }
                }
                quiz.getPerguntas().add(pergunta);
            }
        }
        quizRepository.save(quiz);
        return toQuizDTO(quiz);
    }

    @Transactional(readOnly = true)
    public QuizDTO obterPorCurso(Long cursoId) {
        Quiz quiz = quizRepository.findFirstByCursoId(cursoId)
                .orElseThrow(() -> new NoSuchElementException("Quiz nao encontrado para o curso: " + cursoId));
        return toQuizDTO(quiz);
    }

    @Transactional
    public ResultadoDTO submeter(Long quizId, SubmeterQuizRequest req) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new NoSuchElementException("Quiz nao encontrado: " + quizId));
        Usuario usuario = usuarioRepository.findById(req.usuarioId())
                .orElseThrow(() -> new NoSuchElementException("Usuario nao encontrado: " + req.usuarioId()));

        Map<Long, Long> escolhas = new HashMap<>();
        if (req.respostas() != null) {
            req.respostas().forEach(r -> escolhas.put(r.perguntaId(), r.alternativaId()));
        }

        int total = quiz.getPerguntas().size();
        int acertos = 0;
        for (Pergunta pergunta : quiz.getPerguntas()) {
            Long alternativaEscolhida = escolhas.get(pergunta.getId());
            if (alternativaEscolhida == null) {
                continue;
            }
            boolean acertou = pergunta.getAlternativas().stream()
                    .anyMatch(a -> a.getId().equals(alternativaEscolhida) && a.isCorreta());
            if (acertou) {
                acertos++;
            }
        }

        BigDecimal percentual = (total == 0)
                ? BigDecimal.ZERO
                : BigDecimal.valueOf(acertos * 100.0 / total).setScale(2, RoundingMode.HALF_UP);

        var resultado = new Resultado();
        resultado.setUsuario(usuario);
        resultado.setQuiz(quiz);
        resultado.setAcertos(acertos);
        resultado.setTotal(total);
        resultado.setPercentual(percentual);
        resultadoRepository.save(resultado);

        boolean reforco = percentual.compareTo(LIMIAR_REFORCO) < 0;
        return new ResultadoDTO(resultado.getId(), usuario.getId(), quiz.getId(),
                quiz.getCurso().getTitulo(), acertos, total, percentual, reforco, resultado.getRealizadoEm());
    }

    @Transactional(readOnly = true)
    public List<ResultadoDTO> resultadosDoUsuario(Long usuarioId) {
        return resultadoRepository.findByUsuarioId(usuarioId).stream()
                .map(r -> new ResultadoDTO(
                        r.getId(), r.getUsuario().getId(), r.getQuiz().getId(),
                        r.getQuiz().getCurso().getTitulo(), r.getAcertos(), r.getTotal(),
                        r.getPercentual(), r.getPercentual().compareTo(LIMIAR_REFORCO) < 0, r.getRealizadoEm()))
                .toList();
    }

    @Transactional
    public List<QuizAtribuicaoDTO> atribuirQuiz(Long quizId, AtribuirQuizRequest req) {
        Quiz quiz = quizRepository.findById(quizId)
                .orElseThrow(() -> new NoSuchElementException("Quiz nao encontrado: " + quizId));
        
        List<QuizAtribuicao> atribuicoes = req.usuarioIds().stream().map(uid -> {
            Usuario u = usuarioRepository.findById(uid).orElseThrow();
            QuizAtribuicao qa = new QuizAtribuicao();
            qa.setQuiz(quiz);
            qa.setUsuario(u);
            return quizAtribuicaoRepository.save(qa);
        }).toList();

        return atribuicoes.stream().map(a -> new QuizAtribuicaoDTO(
                a.getId(), a.getQuiz().getId(), a.getQuiz().getCurso().getTitulo(), a.getAtribuidoEm()
        )).toList();
    }

    @Transactional(readOnly = true)
    public List<QuizAtribuicaoDTO> quizzesAtribuidos(Long usuarioId) {
        return quizAtribuicaoRepository.findByUsuarioId(usuarioId).stream()
                .map(a -> new QuizAtribuicaoDTO(
                        a.getId(), a.getQuiz().getId(), a.getQuiz().getCurso().getTitulo(), a.getAtribuidoEm()
                )).toList();
    }

    private QuizDTO toQuizDTO(Quiz quiz) {
        List<PerguntaDTO> perguntas = quiz.getPerguntas().stream()
                .map(p -> new PerguntaDTO(p.getId(), p.getEnunciado(),
                        p.getAlternativas().stream()
                                .map(a -> new AlternativaDTO(a.getId(), a.getTexto()))
                                .toList()))
                .toList();
        return new QuizDTO(quiz.getId(), quiz.getCurso().getId(), quiz.getCurso().getTitulo(), perguntas);
    }
}

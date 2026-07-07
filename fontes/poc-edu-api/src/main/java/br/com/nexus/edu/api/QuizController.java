package br.com.nexus.edu.api;

import br.com.nexus.edu.api.dto.QuizDtos.CriarQuizRequest;
import br.com.nexus.edu.api.dto.QuizDtos.QuizDTO;
import br.com.nexus.edu.api.dto.QuizDtos.ResultadoDTO;
import br.com.nexus.edu.api.dto.QuizDtos.SubmeterQuizRequest;
import br.com.nexus.edu.api.dto.QuizDtos.AtribuirQuizRequest;
import br.com.nexus.edu.api.dto.QuizDtos.QuizAtribuicaoDTO;
import br.com.nexus.edu.service.QuizService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import br.com.nexus.edu.repository.CursoRepository;
import br.com.nexus.edu.domain.Curso;
import br.com.nexus.edu.rag.AiQuizService;
import org.springframework.web.bind.annotation.RequestParam;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class QuizController {

    private final QuizService quizService;
    private final AiQuizService aiQuizService;
    private final CursoRepository cursoRepository;

    @GetMapping("/quizzes")
    public List<QuizDTO> listarTodos() {
        return quizService.obterTodos();
    }

    @GetMapping("/cursos/{cursoId}/quiz")
    public QuizDTO obter(@PathVariable Long cursoId) {
        return quizService.obterPorCurso(cursoId);
    }

    @PostMapping("/cursos/{cursoId}/quiz")
    public ResponseEntity<QuizDTO> criar(@PathVariable Long cursoId, @RequestBody CriarQuizRequest req) {
        return ResponseEntity.status(201).body(quizService.criarQuiz(cursoId, req));
    }

    @PostMapping("/cursos/{cursoId}/quiz/gerar")
    public ResponseEntity<CriarQuizRequest> gerarQuizDinamico(@PathVariable Long cursoId, @RequestParam(defaultValue = "4") int qtd) {
        Curso curso = cursoRepository.findById(cursoId).orElseThrow();
        String contexto = curso.getDescricao() + "\nHabilidades: " + curso.getHabilidades();
        return ResponseEntity.ok(aiQuizService.gerarQuiz(contexto, qtd));
    }

    @PostMapping("/quiz/{quizId}/submeter")
    public ResultadoDTO submeter(@PathVariable Long quizId, @RequestBody @Valid SubmeterQuizRequest req) {
        return quizService.submeter(quizId, req);
    }

    @GetMapping("/usuarios/{id}/resultados")
    public List<ResultadoDTO> resultados(@PathVariable Long id) {
        return quizService.resultadosDoUsuario(id);
    }

    @PostMapping("/quizzes/{quizId}/atribuir")
    public ResponseEntity<List<QuizAtribuicaoDTO>> atribuir(@PathVariable Long quizId, @RequestBody AtribuirQuizRequest req) {
        return ResponseEntity.ok(quizService.atribuirQuiz(quizId, req));
    }

    @GetMapping("/usuarios/{id}/quizzes-atribuidos")
    public List<QuizAtribuicaoDTO> quizzesAtribuidos(@PathVariable Long id) {
        return quizService.quizzesAtribuidos(id);
    }
}

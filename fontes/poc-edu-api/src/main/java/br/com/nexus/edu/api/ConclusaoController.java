package br.com.nexus.edu.api;

import br.com.nexus.edu.api.dto.ConclusaoDtos.ConcluirRequest;
import br.com.nexus.edu.api.dto.ConclusaoDtos.ConclusaoDTO;
import br.com.nexus.edu.service.ConclusaoService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/usuarios/{usuarioId}")
@RequiredArgsConstructor
public class ConclusaoController {

    private final ConclusaoService conclusaoService;

    @PostMapping("/cursos/{cursoId}/concluir")
    public ConclusaoDTO concluir(@PathVariable Long usuarioId,
                                 @PathVariable Long cursoId,
                                 @RequestBody ConcluirRequest req) {
        return conclusaoService.marcar(usuarioId, cursoId, req.concluido());
    }

    @GetMapping("/conclusoes")
    public List<ConclusaoDTO> conclusoes(@PathVariable Long usuarioId) {
        return conclusaoService.listar(usuarioId);
    }
}

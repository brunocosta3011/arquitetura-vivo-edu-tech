package br.com.nexus.edu.api;

import br.com.nexus.edu.api.dto.TrilhaDtos.AtribuicaoDTO;
import br.com.nexus.edu.api.dto.TrilhaDtos.AtribuirRequest;
import br.com.nexus.edu.api.dto.TrilhaDtos.CriarTrilhaRequest;
import br.com.nexus.edu.api.dto.TrilhaDtos.TrilhaDTO;
import br.com.nexus.edu.service.TrilhaService;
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

@RestController
@RequestMapping("/api/trilhas")
@RequiredArgsConstructor
public class TrilhaController {

    private final TrilhaService trilhaService;

    @PostMapping
    public ResponseEntity<TrilhaDTO> criar(@RequestBody @Valid CriarTrilhaRequest req) {
        return ResponseEntity.status(201).body(trilhaService.criar(req));
    }

    @GetMapping
    public List<TrilhaDTO> listar() {
        return trilhaService.listar();
    }

    @GetMapping("/{id}")
    public TrilhaDTO buscar(@PathVariable Long id) {
        return trilhaService.buscar(id);
    }

    @PostMapping("/{id}/publicar")
    public TrilhaDTO publicar(@PathVariable Long id) {
        return trilhaService.publicar(id);
    }

    @PostMapping("/{id}/atribuir")
    public List<AtribuicaoDTO> atribuir(@PathVariable Long id, @RequestBody AtribuirRequest req) {
        return trilhaService.atribuir(id, req);
    }

    @GetMapping("/{id}/atribuicoes")
    public List<AtribuicaoDTO> listarAtribuicoes(@PathVariable Long id) {
        return trilhaService.listarAtribuicoes(id);
    }
}

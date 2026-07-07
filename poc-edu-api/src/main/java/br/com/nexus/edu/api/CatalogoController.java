package br.com.nexus.edu.api;

import br.com.nexus.edu.api.dto.CatalogoDtos.CursoDTO;
import br.com.nexus.edu.api.dto.CatalogoDtos.UsuarioDTO;
import br.com.nexus.edu.api.dto.CatalogoDtos.CriarUsuarioRequest;
import br.com.nexus.edu.api.dto.TrilhaDtos.TrilhaDTO;
import br.com.nexus.edu.domain.NivelPerfil;
import br.com.nexus.edu.service.CatalogoService;
import br.com.nexus.edu.service.TrilhaService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class CatalogoController {

    private final CatalogoService catalogoService;
    private final TrilhaService trilhaService;

    @GetMapping("/cursos")
    public List<CursoDTO> cursos(@RequestParam(required = false) NivelPerfil nivel) {
        return catalogoService.listarCursos(nivel);
    }

    @GetMapping("/usuarios")
    public List<UsuarioDTO> usuarios(@RequestParam(required = false) NivelPerfil nivel) {
        return catalogoService.listarUsuarios(nivel);
    }

    @PostMapping("/usuarios")
    public UsuarioDTO criarUsuario(@RequestBody CriarUsuarioRequest req) {
        return catalogoService.criarUsuario(req);
    }

    @GetMapping("/usuarios/{id}/trilhas")
    public List<TrilhaDTO> trilhasDoColaborador(@PathVariable Long id) {
        return trilhaService.trilhasDoColaborador(id);
    }
}

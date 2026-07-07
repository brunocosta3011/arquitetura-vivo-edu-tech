package br.com.nexus.edu.service;

import br.com.nexus.edu.api.dto.CatalogoDtos.CursoDTO;
import br.com.nexus.edu.api.dto.CatalogoDtos.UsuarioDTO;
import br.com.nexus.edu.api.dto.CatalogoDtos.CriarUsuarioRequest;
import br.com.nexus.edu.domain.Usuario;
import br.com.nexus.edu.domain.NivelPerfil;
import br.com.nexus.edu.repository.CursoRepository;
import br.com.nexus.edu.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class CatalogoService {

    private final CursoRepository cursoRepository;
    private final UsuarioRepository usuarioRepository;

    @Transactional(readOnly = true)
    public List<CursoDTO> listarCursos(NivelPerfil nivel) {
        var cursos = (nivel == null) ? cursoRepository.findAll() : cursoRepository.findByNivel(nivel);
        return cursos.stream()
                .map(c -> new CursoDTO(c.getId(), c.getTitulo(), c.getDescricao(), c.getNivel(), c.getFonteRef()))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<UsuarioDTO> listarUsuarios(NivelPerfil nivel) {
        var usuarios = (nivel == null) ? usuarioRepository.findAll() : usuarioRepository.findByNivel(nivel);
        return usuarios.stream()
                .map(u -> new UsuarioDTO(u.getId(), u.getNome(), u.getEmail(), u.getNivel(), u.getRole()))
                .toList();
    }

    @Transactional
    public UsuarioDTO criarUsuario(CriarUsuarioRequest req) {
        Usuario u = new Usuario();
        u.setNome(req.nome());
        u.setEmail(req.email());
        u.setNivel(req.nivel());
        u.setRole(req.role() == null || req.role().isEmpty() ? "USER" : req.role());
        
        usuarioRepository.save(u);
        
        return new UsuarioDTO(u.getId(), u.getNome(), u.getEmail(), u.getNivel(), u.getRole());
    }
}

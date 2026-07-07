package br.com.nexus.edu.service;

import br.com.nexus.edu.api.dto.CatalogoDtos.CursoDTO;
import br.com.nexus.edu.api.dto.TrilhaDtos.AtribuicaoDTO;
import br.com.nexus.edu.api.dto.TrilhaDtos.AtribuirRequest;
import br.com.nexus.edu.api.dto.TrilhaDtos.CriarTrilhaRequest;
import br.com.nexus.edu.api.dto.TrilhaDtos.TrilhaDTO;
import br.com.nexus.edu.domain.Atribuicao;
import br.com.nexus.edu.domain.Curso;
import br.com.nexus.edu.domain.StatusTrilha;
import br.com.nexus.edu.domain.Trilha;
import br.com.nexus.edu.domain.Usuario;
import br.com.nexus.edu.repository.AtribuicaoRepository;
import br.com.nexus.edu.repository.CursoRepository;
import br.com.nexus.edu.repository.TrilhaRepository;
import br.com.nexus.edu.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class TrilhaService {

    private final TrilhaRepository trilhaRepository;
    private final CursoRepository cursoRepository;
    private final UsuarioRepository usuarioRepository;
    private final AtribuicaoRepository atribuicaoRepository;

    @Transactional
    public TrilhaDTO criar(CriarTrilhaRequest req) {
        var trilha = new Trilha();
        trilha.setTitulo(req.titulo());
        trilha.setObjetivo(req.objetivo());
        trilha.setNivel(req.nivel());
        if (req.cursoIds() != null) {
            for (Long cursoId : req.cursoIds()) {
                Curso curso = cursoRepository.findById(cursoId)
                        .orElseThrow(() -> new NoSuchElementException("Curso nao encontrado: " + cursoId));
                trilha.getCursos().add(curso);
            }
        }
        trilhaRepository.save(trilha);
        return toDTO(trilha);
    }

    @Transactional
    public TrilhaDTO publicar(Long id) {
        Trilha trilha = trilhaRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Trilha nao encontrada: " + id));
        trilha.setStatus(StatusTrilha.PUBLICADA);
        return toDTO(trilha);
    }

    @Transactional(readOnly = true)
    public List<TrilhaDTO> listar() {
        return trilhaRepository.findAll().stream().map(this::toDTO).toList();
    }

    @Transactional(readOnly = true)
    public TrilhaDTO buscar(Long id) {
        Trilha trilha = trilhaRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Trilha nao encontrada: " + id));
        return toDTO(trilha);
    }

    @Transactional
    public List<AtribuicaoDTO> atribuir(Long trilhaId, AtribuirRequest req) {
        Trilha trilha = trilhaRepository.findById(trilhaId)
                .orElseThrow(() -> new NoSuchElementException("Trilha nao encontrada: " + trilhaId));

        List<Usuario> alvos;
        if (req.usuarioIds() != null && !req.usuarioIds().isEmpty()) {
            alvos = usuarioRepository.findAllById(req.usuarioIds());
        } else if (req.nivel() != null) {
            alvos = usuarioRepository.findByNivel(req.nivel());
        } else {
            throw new IllegalArgumentException("Informe usuarioIds ou nivel para a atribuicao.");
        }

        List<AtribuicaoDTO> criadas = new ArrayList<>();
        for (Usuario usuario : alvos) {
            if (atribuicaoRepository.existsByTrilhaIdAndUsuarioId(trilhaId, usuario.getId())) {
                continue;
            }
            var atribuicao = new Atribuicao();
            atribuicao.setTrilha(trilha);
            atribuicao.setUsuario(usuario);
            atribuicaoRepository.save(atribuicao);
            criadas.add(new AtribuicaoDTO(
                    atribuicao.getId(), trilha.getId(), trilha.getTitulo(),
                    usuario.getId(), usuario.getNome(), atribuicao.getStatus().name()));
        }
        return criadas;
    }

    @Transactional(readOnly = true)
    public List<AtribuicaoDTO> listarAtribuicoes(Long trilhaId) {
        return atribuicaoRepository.findByTrilhaId(trilhaId).stream()
                .map(a -> new AtribuicaoDTO(
                        a.getId(), a.getTrilha().getId(), a.getTrilha().getTitulo(),
                        a.getUsuario().getId(), a.getUsuario().getNome(), a.getStatus().name()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TrilhaDTO> trilhasDoColaborador(Long usuarioId) {
        return atribuicaoRepository.findByUsuarioId(usuarioId).stream()
                .map(a -> toDTO(a.getTrilha()))
                .toList();
    }

    private TrilhaDTO toDTO(Trilha trilha) {
        List<CursoDTO> cursos = trilha.getCursos().stream()
                .map(c -> new CursoDTO(c.getId(), c.getTitulo(), c.getDescricao(), c.getNivel(), c.getFonteRef()))
                .toList();
        return new TrilhaDTO(trilha.getId(), trilha.getTitulo(), trilha.getObjetivo(),
                trilha.getNivel(), trilha.getStatus(), cursos);
    }
}

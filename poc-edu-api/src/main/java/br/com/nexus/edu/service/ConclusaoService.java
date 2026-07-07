package br.com.nexus.edu.service;

import br.com.nexus.edu.api.dto.ConclusaoDtos.ConclusaoDTO;
import br.com.nexus.edu.domain.ConclusaoCurso;
import br.com.nexus.edu.repository.ConclusaoCursoRepository;
import br.com.nexus.edu.repository.CursoRepository;
import br.com.nexus.edu.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;

@Service
@RequiredArgsConstructor
public class ConclusaoService {

    private final ConclusaoCursoRepository conclusaoRepository;
    private final UsuarioRepository usuarioRepository;
    private final CursoRepository cursoRepository;

    @Transactional
    public ConclusaoDTO marcar(Long usuarioId, Long cursoId, boolean concluido) {
        ConclusaoCurso conclusao = conclusaoRepository.findByUsuarioIdAndCursoId(usuarioId, cursoId)
                .orElseGet(() -> {
                    var nova = new ConclusaoCurso();
                    nova.setUsuario(usuarioRepository.findById(usuarioId)
                            .orElseThrow(() -> new NoSuchElementException("Usuario nao encontrado: " + usuarioId)));
                    nova.setCurso(cursoRepository.findById(cursoId)
                            .orElseThrow(() -> new NoSuchElementException("Curso nao encontrado: " + cursoId)));
                    return nova;
                });
        conclusao.setConcluido(concluido);
        conclusao.setConcluidoEm(concluido ? LocalDateTime.now() : null);
        conclusaoRepository.save(conclusao);
        return toDTO(conclusao);
    }

    @Transactional(readOnly = true)
    public List<ConclusaoDTO> listar(Long usuarioId) {
        return conclusaoRepository.findByUsuarioId(usuarioId).stream().map(this::toDTO).toList();
    }

    private ConclusaoDTO toDTO(ConclusaoCurso c) {
        return new ConclusaoDTO(c.getUsuario().getId(), c.getCurso().getId(),
                c.getCurso().getTitulo(), c.isConcluido(), c.getConcluidoEm());
    }
}

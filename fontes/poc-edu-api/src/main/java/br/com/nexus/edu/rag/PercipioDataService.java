package br.com.nexus.edu.rag;

import br.com.nexus.edu.domain.CargaDadosJob;
import br.com.nexus.edu.domain.Curso;
import br.com.nexus.edu.domain.JobStatus;
import br.com.nexus.edu.domain.NivelPerfil;
import br.com.nexus.edu.repository.CargaDadosJobRepository;
import br.com.nexus.edu.repository.CursoRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.*;
import org.springframework.ai.document.Document;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

import java.io.File;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class PercipioDataService {

    private final CursoRepository cursoRepository;
    private final CargaDadosJobRepository cargaDadosJobRepository;
    private final VectorStore vectorStore;

    @Async
    public void processarPlanilhaAsync(UUID jobId, File file) {
        CargaDadosJob job = cargaDadosJobRepository.findById(jobId).orElse(null);
        if (job == null) {
            log.error("Job {} não encontrado", jobId);
            return;
        }

        job.setStatus(JobStatus.PROCESSING);
        job.setAtualizadoEm(LocalDateTime.now());
        cargaDadosJobRepository.save(job);

        try {
            org.apache.poi.util.IOUtils.setByteArrayMaxOverride(300000000); // 300MB
        } catch (Exception ignored) {}

        try (Workbook workbook = WorkbookFactory.create(file)) {
            Sheet sheet = workbook.getSheetAt(0);
            job.setTotalLinhas(sheet.getPhysicalNumberOfRows() - 1);
            cargaDadosJobRepository.save(job);

            List<Document> documentsToIngest = new ArrayList<>();
            int rowIndex = 0;
            int loaded = 0;

            for (Row row : sheet) {
                if (rowIndex++ == 0) continue; // Skip header

                Cell titleCell = row.getCell(0); // Assuming Title is column 0
                Cell typeCell = row.getCell(1); // Assuming Type is column 1
                Cell descCell = row.getCell(2); // Assuming Description is column 2
                
                if (titleCell == null || titleCell.getCellType() == CellType.BLANK) continue;
                
                String titulo = titleCell.getStringCellValue();
                String tipo = typeCell != null ? typeCell.getStringCellValue() : "Curso";
                String descricao = descCell != null ? descCell.getStringCellValue() : "Sem descrição";

                // Dummy logic to assign level
                NivelPerfil nivel = NivelPerfil.INICIANTE;
                if (titulo.toLowerCase().contains("avançado") || titulo.toLowerCase().contains("advanced")) {
                    nivel = NivelPerfil.AVANCADO;
                } else if (titulo.toLowerCase().contains("intermediário") || titulo.toLowerCase().contains("intermediate")) {
                    nivel = NivelPerfil.INTERMEDIARIO;
                }

                Curso curso = new Curso();
                curso.setTitulo(titulo);
                curso.setTipo(tipo);
                curso.setDescricao(descricao);
                curso.setNivel(nivel);
                curso.setDuracaoHoras(new BigDecimal("2.0")); // Mock
                curso.setFonteRef("Percipio");
                cursoRepository.save(curso);

                // Ingest for RAG
                String contentForRag = String.format("Curso: %s\nTipo: %s\nNível: %s\nDescrição: %s", 
                        titulo, tipo, nivel, descricao);
                
                Document doc = new Document("passage: " + contentForRag, Map.of("source", "percipio", "cursoId", curso.getId().toString()));
                documentsToIngest.add(doc);
                loaded++;

                // Otimização: atualizar progresso no banco a cada 10 linhas processadas (pois agora são só 50)
                if (loaded % 10 == 0) {
                    job.setLinhasProcessadas(loaded);
                    job.setAtualizadoEm(LocalDateTime.now());
                    cargaDadosJobRepository.save(job);
                }

                // LIMITAR PARA DEMONSTRAÇÃO (PoC)
                if (loaded >= 50) {
                    log.info("Parando importação em 50 linhas para fins de demonstração (PoC).");
                    job.setTotalLinhas(50); // Ajusta o total para a barra chegar em 100% rápido
                    break;
                }
            }
            
            job.setLinhasProcessadas(loaded);
            job.setAtualizadoEm(LocalDateTime.now());
            cargaDadosJobRepository.save(job);

            if (!documentsToIngest.isEmpty()) {
                log.info("Ingerindo {} documentos no VectorStore...", documentsToIngest.size());
                TokenTextSplitter splitter = new TokenTextSplitter();
                vectorStore.add(splitter.apply(documentsToIngest));
                log.info("Ingestão concluída.");
            }

            if (loaded == 0) {
                throw new RuntimeException("Nenhum curso processado da planilha. Verifique o formato.");
            }

            job.setStatus(JobStatus.COMPLETED);
            job.setAtualizadoEm(LocalDateTime.now());
            cargaDadosJobRepository.save(job);

        } catch (Exception e) {
            log.error("Erro ao carregar planilha do Percipio", e);
            job.setStatus(JobStatus.FAILED);
            job.setMensagemErro(e.getMessage());
            job.setAtualizadoEm(LocalDateTime.now());
            cargaDadosJobRepository.save(job);
        } finally {
            try {
                if (file.exists()) {
                    file.delete();
                }
            } catch (Exception e) {
                log.error("Erro ao deletar arquivo temporário", e);
            }
        }
    }
}

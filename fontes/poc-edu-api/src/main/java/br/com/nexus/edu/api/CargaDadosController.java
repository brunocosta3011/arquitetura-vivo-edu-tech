package br.com.nexus.edu.api;

import br.com.nexus.edu.domain.CargaDadosJob;
import br.com.nexus.edu.repository.CargaDadosJobRepository;
import br.com.nexus.edu.rag.PercipioDataService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/dados")
@RequiredArgsConstructor
public class CargaDadosController {

    private final PercipioDataService percipioDataService;
    private final CargaDadosJobRepository cargaDadosJobRepository;

    @PostMapping(value = "/upload", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadPlanilha(@RequestParam("file") MultipartFile file) {
        if (file.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("erro", "Arquivo vazio."));
        }
        
        try {
            // Cria um arquivo temporário no disco para o processamento assíncrono
            File tempFile = File.createTempFile("upload_percipio_", ".xlsx");
            file.transferTo(tempFile);

            // Cria o registro do Job
            CargaDadosJob job = new CargaDadosJob();
            cargaDadosJobRepository.save(job);

            // Inicia o processamento assíncrono
            percipioDataService.processarPlanilhaAsync(job.getId(), tempFile);

            // Retorna o jobId imediatamente (HTTP 202 Accepted)
            return ResponseEntity.status(HttpStatus.ACCEPTED).body(Map.of(
                    "mensagem", "Upload recebido. O processamento ocorrerá em segundo plano.",
                    "jobId", job.getId()
            ));
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body(Map.of("erro", "Falha ao iniciar processamento: " + e.getMessage()));
        }
    }

    @GetMapping("/upload/status/{jobId}")
    public ResponseEntity<?> consultarStatus(@PathVariable UUID jobId) {
        Optional<CargaDadosJob> jobOpt = cargaDadosJobRepository.findById(jobId);
        
        if (jobOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        return ResponseEntity.ok(jobOpt.get());
    }
}

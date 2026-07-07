package br.com.nexus.edu.rag;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;

/**
 * Endpoints da fatia vertical do RAG:
 *   POST /api/rag/ingest -> carrega o conteúdo seed no pgvector (rodar uma vez)
 *   POST /api/rag/ask    -> pergunta livre, respondida com base no conteúdo ingerido
 */
@RestController
@RequestMapping("/api/rag")
public class RagController {

    private final IngestionService ingestionService;
    private final RagService ragService;

    public RagController(IngestionService ingestionService, RagService ragService) {
        this.ingestionService = ingestionService;
        this.ragService = ragService;
    }

    @PostMapping("/ingest")
    public IngestResponse ingest() throws IOException {
        int chunks = ingestionService.ingestSeed();
        return new IngestResponse(chunks, "Conteúdo ingerido no pgvector.");
    }

    @PostMapping("/ask")
    public AskResponse ask(@RequestBody AskRequest request) {
        String chatId = request.chatId() != null ? request.chatId() : "default";
        String answer = ragService.ask(request.question(), chatId);
        return new AskResponse(request.question(), answer);
    }

    @PostMapping("/sugerir-trilha")
    public RagService.SugestaoTrilhaResult sugerirTrilha(@RequestBody SugerirCursosRequest request) {
        return ragService.sugerirCursosParaTrilha(request.query());
    }

    public record SugerirCursosRequest(String query) {}

    public record AskRequest(String question, String chatId) {}
    public record AskResponse(String question, String answer) {}
    public record IngestResponse(int chunks, String message) {}
}

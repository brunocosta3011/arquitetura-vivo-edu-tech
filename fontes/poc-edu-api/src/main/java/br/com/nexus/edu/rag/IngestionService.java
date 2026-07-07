package br.com.nexus.edu.rag;

import org.springframework.ai.document.Document;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * Lê o conteúdo de uma formação (seed), divide em chunks, gera embeddings
 * (modelo local ONNX) e grava no pgvector. Representa o F1/F2 do plano (ingestão + indexação).
 */
@Service
public class IngestionService {

    private final VectorStore vectorStore;

    @Value("classpath:seed/ia-generativa-rag.md")
    private Resource seedContent;

    public IngestionService(VectorStore vectorStore) {
        this.vectorStore = vectorStore;
    }

    public int ingestSeed() throws IOException {
        String text = seedContent.getContentAsString(StandardCharsets.UTF_8);
        Document document = new Document(text, Map.of("source", "ia-generativa-rag.md"));

        // O modelo E5 espera o prefixo "passage:"/"query:" para diferenciar texto indexado de pergunta.
        List<Document> chunks = new TokenTextSplitter().apply(List.of(document)).stream()
                .map(chunk -> new Document("passage: " + chunk.getText(), chunk.getMetadata()))
                .collect(Collectors.toList());
        vectorStore.add(chunks);
        return chunks.size();
    }
}

package br.com.nexus.edu.rag;

import org.springframework.ai.chat.client.ChatClient;

import org.springframework.ai.converter.BeanOutputConverter;
import br.com.nexus.edu.domain.Curso;
import br.com.nexus.edu.repository.CursoRepository;
import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

/**
 * Coração do RAG: busca o contexto relevante no pgvector (similaridade) e pede
 * ao modelo uma resposta aterrada APENAS nesse contexto. Utiliza ChatMemory para manter a conversa.
 */
@Service
public class RagService {

    private final ChatClient chatClient;
    private final VectorStore vectorStore;
    private final CursoRepository cursoRepository;

    public RagService(ChatClient.Builder chatClientBuilder, VectorStore vectorStore, CursoRepository cursoRepository) {
        this.vectorStore = vectorStore;
        this.cursoRepository = cursoRepository;
        this.chatClient = chatClientBuilder
                .defaultSystem("""
                        Você é o assistente de aprendizagem da Vivo Tech Academy, focado em ajudar desenvolvedores e engenheiros de software.
                        Seja sempre muito didático e amigável. Não utilize emojis na sua resposta, mantenha um tom profissional e clean.
                        Responda SOMENTE baseado no contexto fornecido nas mensagens. Se a resposta não estiver no contexto, diga gentilmente que o conteúdo procurado não faz parte da trilha atual.
                        """)
                .build();
    }

    public String ask(String question, String chatId) {
        String context = "";
        try {
            List<Document> docs = vectorStore.similaritySearch(
                    SearchRequest.builder().query("query: " + question).topK(4).build());
            context = docs.stream()
                    .map(Document::getText)
                    .collect(Collectors.joining("\n\n---\n\n"));
        } catch (Exception e) {
            System.err.println("Aviso: Falha na busca vetorial local. Usando fallback de contexto (ask): " + e.getMessage());
            context = "Não foi possível recuperar contexto específico, mas você pode responder com seus conhecimentos gerais.";
        }

        String prompt = """
                === CONTEXTO EXTRAÍDO DA BASE DE CONHECIMENTO ===
                %s

                === PERGUNTA DO USUÁRIO ===
                %s
                """.formatted(context, question);

        try {
            return chatClient.prompt()
                    .user(prompt)
                    .call()
                    .content();
        } catch (Exception e) {
            System.err.println("Erro ao chamar IA (ask): " + e.getMessage());
            return "Desculpe, estou com instabilidade na conexão com meu cérebro (API Key inválida/excedida). Mas posso sugerir que procure pelos cursos relacionados à sua dúvida na plataforma!";
        }
    }

    public record SugerirCursosOutput(String mensagem, List<Long> cursoIds) {}

    public SugestaoTrilhaResult sugerirCursosParaTrilha(String query) {
        String context = "";
        try {
            List<Document> docs = vectorStore.similaritySearch(
                    SearchRequest.builder().query("query: " + query).topK(10).build());
            context = docs.stream()
                    .map(d -> "ID: " + d.getMetadata().get("cursoId") + " | " + d.getText())
                    .collect(Collectors.joining("\n\n"));
        } catch (Exception e) {
            System.err.println("Aviso: Falha na busca vetorial local. Usando fallback de contexto (sugerir trilha): " + e.getMessage());
            List<Curso> todos = cursoRepository.findAll().stream().limit(10).collect(Collectors.toList());
            context = todos.stream()
                    .map(c -> "ID: " + c.getId() + " | Título: " + c.getTitulo() + " | Resumo: " + c.getDescricao())
                    .collect(Collectors.joining("\n\n"));
        }

        BeanOutputConverter<SugerirCursosOutput> converter = new BeanOutputConverter<>(SugerirCursosOutput.class);

        String prompt = """
                Você é um curador educacional e especialista pedagógico sênior da Vivo Tech Academy.
                O administrador está pedindo sugestões para montar uma trilha baseada no tema: "%s".
                
                Com base nos cursos abaixo, selecione os melhores cursos (geralmente de 3 a 5) para formar uma trilha sólida.
                Na sua "mensagem" de retorno (no JSON), aja como um especialista e direcionador:
                1. Dê uma visão geral de por que o tema da trilha é importante e como ele impacta o profissional.
                2. Faça um mini-resumo de um parágrafo justificando pedagogicamente por que as referências apresentadas foram selecionadas e como elas constroem o conhecimento esperado passo a passo.
                
                Cursos Disponíveis (Contexto RAG):
                %s
                
                Responda ESTRITAMENTE no formato JSON exigido.
                %s
                """.formatted(query, context, converter.getFormat());

        try {
            String jsonResponse = chatClient.prompt()
                    .user(prompt)
                    .call()
                    .content();

            SugerirCursosOutput output = converter.convert(jsonResponse);
            
            List<Curso> cursosRecomendados = new ArrayList<>();
            if (output != null && output.cursoIds() != null) {
                cursosRecomendados = cursoRepository.findAllById(output.cursoIds());
            }
            
            return new SugestaoTrilhaResult(output != null ? output.mensagem() : "Aqui estão algumas sugestões.", cursosRecomendados);
        } catch (Exception e) {
            System.err.println("Erro ao chamar IA OpenAI (sugerir trilha): " + e.getMessage());
            List<Curso> fallbackCursos = cursoRepository.findAll().stream().limit(3).collect(Collectors.toList());
            return new SugestaoTrilhaResult("A Inteligência Artificial falhou. Como fallback, recomendo estes cursos:", fallbackCursos);
        }
    }

    public record SugestaoTrilhaResult(String mensagem, List<Curso> cursosSugestao) {}
}

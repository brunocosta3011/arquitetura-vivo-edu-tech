package br.com.nexus.edu.rag;

import br.com.nexus.edu.api.dto.QuizDtos.CriarQuizRequest;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.converter.BeanOutputConverter;
import org.springframework.stereotype.Service;

@Service
public class AiQuizService {

    private final ChatClient chatClient;

    public AiQuizService(ChatClient.Builder chatClientBuilder) {
        this.chatClient = chatClientBuilder.build();
    }

    public CriarQuizRequest gerarQuiz(String contextoCurso, int quantidadePerguntas) {
        var converter = new BeanOutputConverter<>(CriarQuizRequest.class);
        
        String prompt = """
                Você é um designer instrucional expert da Vivo Tech Academy.
                Sua tarefa é gerar %d perguntas de múltipla escolha focadas no material abaixo.
                É OBRIGATÓRIO RETORNAR EXATAMENTE 4 ALTERNATIVAS por questão, com APENAS UMA alternativa correta.
                Sob nenhuma circunstância retorne menos ou mais de 4 alternativas.
                Certifique-se de ser técnico e direto.

                === MATERIAL ===
                %s
                
                %s
                """.formatted(quantidadePerguntas, contextoCurso, converter.getFormat());

        try {
            return chatClient.prompt()
                    .user(prompt)
                    .call()
                    .entity(converter);
        } catch (Exception e) {
            System.err.println("Erro ao chamar IA: " + e.getMessage());
            // Fallback mock
            return new CriarQuizRequest(java.util.List.of(
                new br.com.nexus.edu.api.dto.QuizDtos.PerguntaRequest("Qual o principal objetivo deste curso?",
                    java.util.List.of(
                        new br.com.nexus.edu.api.dto.QuizDtos.AlternativaRequest("Aprender os fundamentos da tecnologia abordada.", true),
                        new br.com.nexus.edu.api.dto.QuizDtos.AlternativaRequest("Entender sobre marketing digital.", false),
                        new br.com.nexus.edu.api.dto.QuizDtos.AlternativaRequest("Aprender culinária.", false),
                        new br.com.nexus.edu.api.dto.QuizDtos.AlternativaRequest("Nenhuma das anteriores.", false)
                    )
                ),
                new br.com.nexus.edu.api.dto.QuizDtos.PerguntaRequest("Como a habilidade desenvolvida será aplicada no dia a dia?",
                    java.util.List.of(
                        new br.com.nexus.edu.api.dto.QuizDtos.AlternativaRequest("Apenas em teoria, sem prática.", false),
                        new br.com.nexus.edu.api.dto.QuizDtos.AlternativaRequest("Melhorando a qualidade do código e da arquitetura do projeto.", true),
                        new br.com.nexus.edu.api.dto.QuizDtos.AlternativaRequest("Fazendo apresentações para clientes.", false),
                        new br.com.nexus.edu.api.dto.QuizDtos.AlternativaRequest("Ignorando as melhores práticas.", false)
                    )
                )
            ));
        }
    }
}

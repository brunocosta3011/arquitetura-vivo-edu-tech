import pandas as pd

temas = ["Java", "SRE", "DevOps", "AWS", "Azure", "C#", "Python", "GoLang", "Segurança para TI", "AI"]
niveis = ["Iniciante", "Intermediário", "Avançado"]

dados = []
for tema in temas:
    for nivel in niveis:
        for i in range(1, 6):
            titulo = f"Curso de {tema} - Nível {nivel} - Módulo {i}"
            tipo = "Video"
            desc = f"Bem-vindo ao Módulo {i} desta formação imersiva em {tema}, especialmente desenhada para o nível {nivel}.\nNeste curso, vamos explorar as melhores práticas e técnicas essenciais adotadas pelos principais profissionais do mercado de tecnologia.\nVocê terá acesso a exercícios práticos, estudos de caso detalhados e material complementar para solidificar todo o conhecimento necessário na sua jornada!"
            dados.append([titulo, tipo, desc])

df = pd.DataFrame(dados, columns=["TÍTULO DE CONTEÚDO", "TIPO DE RECURSO", "DESCRIÇÃO"])
output_path = "C:/Projetos Arquitetura/Vivo PoC Edu/Mock_Cursos_TI.xlsx"
df.to_excel(output_path, index=False)
print(f"Planilha gerada em: {output_path}")

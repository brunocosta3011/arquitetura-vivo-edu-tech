export type Nivel = 'INICIANTE' | 'INTERMEDIARIO' | 'AVANCADO';

export interface Curso {
  id: number;
  titulo: string;
  descricao: string;
  nivel: Nivel;
  tipo?: string;
  duracaoHoras?: number;
  fonteRef?: string;
  /** derivado no cliente cruzando com /conclusoes */
  concluido?: boolean;
}

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  nivel: Nivel;
  role: string;
}

export interface Trilha {
  id: number;
  titulo: string;
  objetivo: string;
  nivel: Nivel;
  status: string;
  cursos: Curso[];
}

export interface Atribuicao {
  id: number;
  trilhaId: number;
  trilhaTitulo: string;
  usuarioId: number;
  usuarioNome: string;
  status: string;
}

export interface Conclusao {
  usuarioId: number;
  cursoId: number;
  cursoTitulo: string;
  concluido: boolean;
  concluidoEm?: string;
}

export interface Alternativa { id: number; texto: string; }
export interface Pergunta { id: number; enunciado: string; alternativas: Alternativa[]; }
export interface Quiz { id: number; cursoId: number; cursoTitulo?: string; perguntas: Pergunta[]; }

export interface Resultado {
  id: number;
  usuarioId: number;
  quizId: number;
  cursoTitulo: string;
  acertos: number;
  total: number;
  percentual: number;
  reforcoRecomendado: boolean;
  realizadoEm: string;
}

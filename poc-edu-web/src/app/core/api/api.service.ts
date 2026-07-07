import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Atribuicao, Conclusao, Curso, Nivel, Quiz, Resultado, Trilha, Usuario } from './models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = environment.apiBase;

  // ---- catalogo ----
  cursos(nivel?: Nivel): Observable<Curso[]> {
    return this.http.get<Curso[]>(`${this.base}/cursos`, { params: nivel ? { nivel } : {} });
  }
  usuarios(nivel?: Nivel): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(`${this.base}/usuarios`, { params: nivel ? { nivel } : {} });
  }

  // ---- trilhas (admin) ----
  listarTrilhas(): Observable<Trilha[]> {
    return this.http.get<Trilha[]>(`${this.base}/trilhas`);
  }
  criarTrilha(body: { titulo: string; objetivo: string; nivel: Nivel; cursoIds: number[] }): Observable<Trilha> {
    return this.http.post<Trilha>(`${this.base}/trilhas`, body);
  }
  publicarTrilha(id: number): Observable<Trilha> {
    return this.http.post<Trilha>(`${this.base}/trilhas/${id}/publicar`, {});
  }
  atribuirTrilha(id: number, body: { usuarioIds?: number[]; nivel?: Nivel }): Observable<Atribuicao[]> {
    return this.http.post<Atribuicao[]>(`${this.base}/trilhas/${id}/atribuir`, body);
  }
  listarDevsDaTrilha(id: number): Observable<Atribuicao[]> {
    return this.http.get<Atribuicao[]>(`${this.base}/trilhas/${id}/atribuicoes`);
  }

  // ---- colaborador ----
  trilhasDoColaborador(usuarioId: number): Observable<Trilha[]> {
    return this.http.get<Trilha[]>(`${this.base}/usuarios/${usuarioId}/trilhas`);
  }
  conclusoes(usuarioId: number): Observable<Conclusao[]> {
    return this.http.get<Conclusao[]>(`${this.base}/usuarios/${usuarioId}/conclusoes`);
  }
  concluirCurso(usuarioId: number, cursoId: number, concluido: boolean): Observable<Conclusao> {
    return this.http.post<Conclusao>(`${this.base}/usuarios/${usuarioId}/cursos/${cursoId}/concluir`, { concluido });
  }

  // ---- quiz ----
  obterQuiz(cursoId: number): Observable<Quiz> {
    return this.http.get<Quiz>(`${this.base}/cursos/${cursoId}/quiz`);
  }
  gerarQuiz(cursoId: number, usuarioId: number) {
    return this.http.post<any>(`${this.base}/quiz/gerar`, { cursoId, usuarioId });
  }
  uploadPlanilha(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<{mensagem?: string, erro?: string, jobId?: string}>(`${this.base}/dados/upload`, formData);
  }
  getUploadStatus(jobId: string) {
    return this.http.get<{status: string, mensagemErro: string, totalLinhas: number, linhasProcessadas: number}>(`${this.base}/dados/upload/status/${jobId}`);
  }
  sugerirCursosParaTrilha(query: string) {
    return this.http.post<{mensagem: string, cursosSugestao: Curso[]}>(`${this.base}/rag/sugerir-trilha`, { query });
  }
  criarQuiz(cursoId: number, body: any): Observable<Quiz> {
    return this.http.post<Quiz>(`${this.base}/cursos/${cursoId}/quiz/gerar`, body);
  }
  submeterQuiz(quizId: number, body: { usuarioId: number; respostas: { perguntaId: number; alternativaId: number }[] }): Observable<Resultado> {
    return this.http.post<Resultado>(`${this.base}/quiz/${quizId}/submeter`, body);
  }
  resultados(usuarioId: number): Observable<Resultado[]> {
    return this.http.get<Resultado[]>(`${this.base}/usuarios/${usuarioId}/resultados`);
  }
  listarTodosQuizzes(): Observable<Quiz[]> {
    return this.http.get<Quiz[]>(`${this.base}/quizzes`);
  }
  atribuirQuiz(quizId: number, body: { usuarioIds: number[] }): Observable<any> {
    return this.http.post<any>(`${this.base}/quizzes/${quizId}/atribuir`, body);
  }
  quizzesAtribuidos(usuarioId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.base}/usuarios/${usuarioId}/quizzes-atribuidos`);
  }

  // ---- RAG ----
  askRag(body: { question: string, chatId: string }): Observable<{ answer: string }> {
    return this.http.post<{ answer: string }>(`${this.base}/rag/ask`, body);
  }
}

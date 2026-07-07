import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/login/login.component').then(m => m.LoginComponent),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./app-shell/app-shell.component').then(m => m.AppShellComponent),
    children: [
      {
        path: 'minhas-trilhas',
        loadComponent: () =>
          import('./features/colaborador/minhas-trilhas.component').then(m => m.MinhasTrilhasComponent),
      },
      {
        path: 'quiz/:cursoId',
        loadComponent: () =>
          import('./features/colaborador/quiz.component').then(m => m.QuizComponent),
      },
      {
        path: 'admin/usuarios',
        loadComponent: () =>
          import('./features/admin/gestao-usuarios.component').then(m => m.GestaoUsuariosComponent),
      },
      {
        path: 'admin/trilhas',
        loadComponent: () =>
          import('./features/admin/admin-trilhas.component').then(m => m.AdminTrilhasComponent),
      },
      {
        path: 'admin/carga',
        loadComponent: () =>
          import('./features/admin/admin-carga.component').then(m => m.AdminCargaComponent),
      },
      {
        path: 'admin/quizzes',
        loadComponent: () =>
          import('./features/admin/admin-quizzes.component').then(m => m.AdminQuizzesComponent),
      },
      { path: 'home', redirectTo: 'minhas-trilhas', pathMatch: 'full' },
      { path: '', redirectTo: 'minhas-trilhas', pathMatch: 'full' },
    ],
  },
  { path: '**', redirectTo: 'login' },
];

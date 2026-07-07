import { Component, inject, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { MatIconModule } from '@angular/material/icon';

interface LoginForm {
  email: ReturnType<typeof Validators.required> extends never ? never : string;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [MatIconModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss',
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  loginAs(profile: 'admin' | 'user1' | 'user2'): void {
    const success = this.authService.login(profile);
    if (success) {
      const user = this.authService.currentUser();
      if (user?.role === 'ADMIN') {
        this.router.navigate(['/admin/usuarios']);
      } else {
        this.router.navigate(['/minhas-trilhas']);
      }
    }
  }


}

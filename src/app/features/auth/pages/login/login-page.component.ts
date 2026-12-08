import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ApiRequestError } from '../../../../shared/models/api-request-error.model';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'auth-login-page',
  imports: [ReactiveFormsModule],
  templateUrl: './login-page.component.html',
  host: { '[style.display]': '"block"' },
})
export class LoginPageComponent {
  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);

  readonly loginForm = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  readonly isSubmitting = signal(false);
  readonly showPassword = signal(false);

  submit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    const { email, password } = this.loginForm.getRawValue();

    this.authService.login(email.trim(), password).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.toastService.success('Sesión iniciada', 'Ya puedes continuar con tus compras.');
        void this.router.navigateByUrl('/products');
      },
      error: (error: unknown) => {
        this.isSubmitting.set(false);
        this.notifyLoginError(error);
      },
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  private notifyLoginError(error: unknown): void {
    if (isApiRequestError(error)) {
      if (error.status === 401 || error.status === 400) {
        this.toastService.error('Credenciales no válidas', 'Revisa el correo y la contraseña e inténtalo de nuevo.');
        return;
      }

      if (error.status === 0) {
        this.toastService.error('Servidor no disponible', 'No pudimos conectar. Comprueba tu conexión e inténtalo de nuevo.');
        return;
      }

      this.toastService.error('No se pudo iniciar sesión', error.message || 'Inténtalo de nuevo.');
      return;
    }

    this.toastService.error('No se pudo iniciar sesión', 'Ocurrió un problema inesperado. Inténtalo de nuevo.');
  }
}

function isApiRequestError(error: unknown): error is ApiRequestError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'status' in error &&
    typeof error.status === 'number' &&
    'message' in error &&
    typeof error.message === 'string'
  );
}

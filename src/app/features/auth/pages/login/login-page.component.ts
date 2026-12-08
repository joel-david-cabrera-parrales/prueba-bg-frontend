import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ApiRequestError } from '../../../../shared/models/api-request-error.model';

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

  readonly loginForm = this.formBuilder.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  readonly isSubmitting = signal(false);
  readonly showPassword = signal(false);
  readonly errorMessage = signal('');

  submit(): void {
    this.errorMessage.set('');

    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isSubmitting.set(true);
    const { email, password } = this.loginForm.getRawValue();

    this.authService.login(email.trim(), password).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        void this.router.navigateByUrl('/products');
      },
      error: (error: unknown) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(this.resolveErrorMessage(error));
      },
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword.update((visible) => !visible);
  }

  private resolveErrorMessage(error: unknown): string {
    if (isApiRequestError(error)) {
      if (error.status === 401 || error.status === 400) {
        return 'El correo o la contraseña no son correctos. Revísalos e inténtalo de nuevo.';
      }

      if (error.status === 0) {
        return 'No pudimos conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo.';
      }

      return error.message || 'No pudimos iniciar sesión. Inténtalo de nuevo.';
    }

    return 'Ocurrió un problema al iniciar sesión. Inténtalo de nuevo.';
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

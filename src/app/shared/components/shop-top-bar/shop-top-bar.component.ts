import { Component, DestroyRef, ElementRef, HostListener, inject, input, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../../features/auth/services/auth.service';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-shared-shop-top-bar',
  imports: [RouterLink],
  templateUrl: './shop-top-bar.component.html',
  host: { '[style.display]': '"block"' },
})
export class ShopTopBarComponent {
  readonly cartCount = input(0);
  readonly accountMenuOpen = signal(false);
  readonly isLoggingOut = signal(false);

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly toastService = inject(ToastService);

  toggleAccountMenu(): void {
    this.accountMenuOpen.update((open) => !open);
  }

  closeAccountMenu(): void {
    this.accountMenuOpen.set(false);
  }

  logout(): void {
    if (this.isLoggingOut()) {
      return;
    }

    this.accountMenuOpen.set(false);
    this.isLoggingOut.set(true);

    this.authService
      .logout()
      .pipe(
        takeUntilDestroyed(this.destroyRef),
        finalize(() => this.isLoggingOut.set(false)),
      )
      .subscribe({
        next: () => {
          this.toastService.success('Sesión cerrada', 'Se revocaron las sesiones activas de la cuenta.');
          void this.router.navigateByUrl('/auth/login');
        },
        error: () => {
          this.toastService.warning(
            'Sesión cerrada en este dispositivo',
            'No se pudo confirmar la revocación en el servidor.',
          );
          void this.router.navigateByUrl('/auth/login');
        },
      });
  }

  @HostListener('document:click', ['$event'])
  closeAccountMenuOnOutsideClick(event: MouseEvent): void {
    if (!this.host.nativeElement.contains(event.target as Node)) {
      this.closeAccountMenu();
    }
  }

  @HostListener('document:keydown.escape')
  closeAccountMenuOnEscape(): void {
    this.closeAccountMenu();
  }
}

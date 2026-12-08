import { Component, inject } from '@angular/core';
import { ToastService } from '../../services/toast.service';

@Component({
  selector: 'app-shared-toast-viewport',
  templateUrl: './toast-viewport.component.html',
  host: { '[style.display]': '"contents"' },
})
export class ToastViewportComponent {
  private readonly toastService = inject(ToastService);
  readonly messages = this.toastService.messages;

  dismiss(id: number): void {
    this.toastService.dismiss(id);
  }
}

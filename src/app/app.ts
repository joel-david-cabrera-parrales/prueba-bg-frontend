import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastViewportComponent } from './shared/components/toast-viewport/toast-viewport.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastViewportComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('frontend-user-portal');
}

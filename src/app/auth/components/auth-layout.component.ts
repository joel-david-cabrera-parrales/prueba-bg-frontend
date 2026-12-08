import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-auth-layout',
  imports: [RouterLink, RouterOutlet],
  templateUrl: './auth-layout.component.html',
  host: { '[style.display]': '"block"' },
})
export class AuthLayoutComponent {
  readonly currentYear = new Date().getFullYear();
}

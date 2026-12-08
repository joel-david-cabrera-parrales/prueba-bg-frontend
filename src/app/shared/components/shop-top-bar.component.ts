import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-shared-shop-top-bar',
  imports: [RouterLink],
  templateUrl: './shop-top-bar.component.html',
  host: { '[style.display]': '"block"' },
})
export class ShopTopBarComponent {
  @Input() cartCount = 0;
}

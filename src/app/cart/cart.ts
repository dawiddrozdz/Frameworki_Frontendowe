import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Cart } from '../services/cart';

@Component({
  imports: [RouterLink],
  selector: 'app-cart',
  styleUrl: './cart.scss',
  templateUrl: './cart.html',
})
export class CartPage {
  readonly cartService = inject(Cart);

  updateQuantity(productName: string, value: string, input: HTMLInputElement): void {
    if (!this.cartService.setQuantity(productName, Number(value))) {
      input.value = String(
        this.cartService.cart()?.items.find(item => item.product.name === productName)?.quantity ?? 1,
      );
    }
  }
}

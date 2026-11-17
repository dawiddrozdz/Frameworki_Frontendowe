import { Component, inject, input, signal } from '@angular/core';
import type { Product, Restaurant } from '../Models/restaurant.model';
import { Cart } from '../services/cart';

@Component({
  selector: 'app-product-card',
  templateUrl: './product-card.html',
  styleUrl: './product-card.scss',
})
export class ProductCard {
  readonly product = input.required<Product>();
  readonly restaurant = input.required<Restaurant>();
  readonly cartMessage = signal('');
  readonly confirmReplace = signal(false);
  private readonly cart = inject(Cart);

  addToCart(): void {
    const result = this.cart.addProduct(this.restaurant(), this.product());
    this.confirmReplace.set(result === 'different-restaurant');
    this.cartMessage.set(
      result === 'added'
        ? 'Dodano produkt do koszyka.'
        : result === 'different-restaurant'
          ? 'Koszyk zawiera produkty z innej restauracji.'
          : 'Tego produktu nie można teraz dodać.',
    );
  }

  replaceCart(): void {
    if (this.cart.replaceWithProduct(this.restaurant(), this.product())) {
      this.cartMessage.set('Poprzednie zamówienie anulowano i dodano nowy produkt.');
    }
    this.confirmReplace.set(false);
  }

  cancelReplace(): void {
    this.confirmReplace.set(false);
    this.cartMessage.set('Nie zmieniono zawartości koszyka.');
  }
}

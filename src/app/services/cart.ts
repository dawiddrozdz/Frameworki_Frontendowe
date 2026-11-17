import { Service, computed, signal } from '@angular/core';
import type { Product, Restaurant } from '../Models/restaurant.model';

export type CartItem = {
  product: Product;
  quantity: number;
};

export type ShoppingCart = {
  restaurantId: number;
  restaurantName: string;
  deliveryFee: number;
  items: CartItem[];
};

@Service()
export class Cart {
  readonly cart = signal<ShoppingCart | null>(null);

  readonly subtotal = computed(() =>
    this.cart()?.items.reduce((sum, item) => sum + item.product.price * item.quantity, 0) ?? 0,
  );
  readonly deliveryFee = computed(() => this.cart()?.deliveryFee ?? 0);
  readonly total = computed(() => this.subtotal() + this.deliveryFee());
  readonly itemCount = computed(() =>
    this.cart()?.items.reduce((count, item) => count + item.quantity, 0) ?? 0,
  );

  addProduct(restaurant: Restaurant, product: Product): 'added' | 'different-restaurant' | 'unavailable' {
    if (!product.isAvailable) {
      return 'unavailable';
    }

    const currentCart = this.cart();
    if (currentCart && currentCart.restaurantId !== restaurant.id) {
      return 'different-restaurant';
    }

    this.cart.set(this.addToCart(currentCart, restaurant, product));
    return 'added';
  }

  replaceWithProduct(restaurant: Restaurant, product: Product): boolean {
    if (!product.isAvailable) {
      return false;
    }

    this.cart.set(this.addToCart(null, restaurant, product));
    return true;
  }

  setQuantity(productName: string, quantity: number): boolean {
    if (!Number.isInteger(quantity) || quantity < 1) {
      return false;
    }

    const currentCart = this.cart();
    if (!currentCart?.items.some(item => item.product.name === productName)) {
      return false;
    }

    this.cart.set({
      ...currentCart,
      items: currentCart.items.map(item =>
        item.product.name === productName ? { ...item, quantity } : item,
      ),
    });
    return true;
  }

  increment(productName: string): void {
    const item = this.cart()?.items.find(current => current.product.name === productName);
    if (item) {
      this.setQuantity(productName, item.quantity + 1);
    }
  }

  decrement(productName: string): void {
    const item = this.cart()?.items.find(current => current.product.name === productName);
    if (item && item.quantity > 1) {
      this.setQuantity(productName, item.quantity - 1);
    }
  }

  removeProduct(productName: string): void {
    const currentCart = this.cart();
    if (!currentCart) {
      return;
    }

    const items = currentCart.items.filter(item => item.product.name !== productName);
    this.cart.set(items.length > 0 ? { ...currentCart, items } : null);
  }

  clear(): void {
    this.cart.set(null);
  }

  private addToCart(
    currentCart: ShoppingCart | null,
    restaurant: Restaurant,
    product: Product,
  ): ShoppingCart {
    const existingItem = currentCart?.items.find(item => item.product.name === product.name);
    const items = existingItem
      ? currentCart?.items.map(item =>
        item.product.name === product.name
          ? { ...item, quantity: item.quantity + 1 }
          : item,
      ) ?? []
      : [...(currentCart?.items ?? []), { product, quantity: 1 }];

    return {
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      deliveryFee: restaurant.deliveryFee,
      items,
    };
  }
}

import { TestBed } from '@angular/core/testing';
import type { Product, Restaurant } from '../Models/restaurant.model';
import { Cart } from './cart';

const restaurant: Restaurant = {
  id: 1,
  name: 'Testowa',
  description: '',
  cuisine: 'polish',
  imageUrl: '',
  rating: 0,
  deliveryTimeMin: 20,
  deliveryTimeMax: 30,
  deliveryFee: 5,
  minimumOrderValue: 0,
  isActive: true,
  address: '',
};

const anotherRestaurant: Restaurant = { ...restaurant, id: 2, name: 'Druga', deliveryFee: 8 };

const product: Product = {
  name: 'Pizza',
  description: '',
  price: 20,
  imageUrl: '',
  isAvailable: true,
};

const anotherProduct: Product = { ...product, name: 'Zupa', price: 10 };

describe('Cart', () => {
  let cart: Cart;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    cart = TestBed.inject(Cart);
  });

  it('adds products, combines matching products and calculates totals', () => {
    expect(cart.addProduct(restaurant, product)).toBe('added');
    expect(cart.addProduct(restaurant, product)).toBe('added');
    expect(cart.addProduct(restaurant, anotherProduct)).toBe('added');

    expect(cart.cart()?.items).toHaveLength(2);
    expect(cart.itemCount()).toBe(3);
    expect(cart.subtotal()).toBe(50);
    expect(cart.deliveryFee()).toBe(5);
    expect(cart.total()).toBe(55);
  });

  it('does not mix restaurants unless replacing the current cart', () => {
    cart.addProduct(restaurant, product);

    expect(cart.addProduct(anotherRestaurant, anotherProduct)).toBe('different-restaurant');
    expect(cart.cart()?.restaurantId).toBe(restaurant.id);
    expect(cart.replaceWithProduct(anotherRestaurant, anotherProduct)).toBe(true);
    expect(cart.cart()?.restaurantId).toBe(anotherRestaurant.id);
    expect(cart.cart()?.items.map(item => item.product.name)).toEqual(['Zupa']);
  });

  it('validates quantities and removes the cart when the final item is removed', () => {
    cart.addProduct(restaurant, product);

    expect(cart.setQuantity('Pizza', 0)).toBe(false);
    expect(cart.setQuantity('Pizza', 2.5)).toBe(false);
    expect(cart.setQuantity('Pizza', 3)).toBe(true);
    expect(cart.cart()?.items[0].quantity).toBe(3);

    cart.decrement('Pizza');
    expect(cart.cart()?.items[0].quantity).toBe(2);
    cart.increment('Pizza');
    expect(cart.cart()?.items[0].quantity).toBe(3);

    cart.removeProduct('Pizza');
    expect(cart.cart()).toBeNull();
    expect(cart.total()).toBe(0);
  });

  it('does not add unavailable products', () => {
    expect(cart.addProduct(restaurant, { ...product, isAvailable: false })).toBe('unavailable');
    expect(cart.cart()).toBeNull();
  });
});

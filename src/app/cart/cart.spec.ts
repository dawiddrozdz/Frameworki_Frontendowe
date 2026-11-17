import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { Product, Restaurant } from '../Models/restaurant.model';
import { Cart } from '../services/cart';
import { CartPage } from './cart';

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

const product: Product = {
  name: 'Pizza',
  description: '',
  price: 20,
  imageUrl: '',
  isAvailable: true,
};

describe('CartPage', () => {
  let fixture: ComponentFixture<CartPage>;
  let cart: Cart;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CartPage],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(CartPage);
    cart = TestBed.inject(Cart);
  });

  it('shows an empty state and no checkout action when the cart is empty', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Koszyk jest pusty');
    expect(fixture.nativeElement.querySelector('.checkout-link')).toBeNull();
  });

  it('shows quantities and order totals for cart items', () => {
    cart.addProduct(restaurant, product);
    cart.increment('Pizza');
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Suma produktów');
    expect(text).toContain('40 zł');
    expect(text).toContain('Koszt dostawy');
    expect(text).toContain('Do zapłaty');
    expect(fixture.nativeElement.querySelector('.checkout-link')).toBeTruthy();
  });
});

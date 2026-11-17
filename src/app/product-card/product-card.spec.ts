import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { Product, Restaurant } from '../Models/restaurant.model';
import { Cart } from '../services/cart';
import { ProductCard } from './product-card';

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
  description: 'Ser i pomidor',
  price: 20,
  imageUrl: '',
  isAvailable: true,
};

describe('ProductCard', () => {
  let fixture: ComponentFixture<ProductCard>;
  let cart: Cart;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductCard],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductCard);
    fixture.componentRef.setInput('product', product);
    fixture.componentRef.setInput('restaurant', restaurant);
    cart = TestBed.inject(Cart);
    fixture.detectChanges();
  });

  it('adds an available product to the cart', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.add-to-cart');
    button.click();
    fixture.detectChanges();

    expect(cart.cart()?.items[0].product.name).toBe('Pizza');
    expect(fixture.nativeElement.textContent).toContain('Dodano produkt do koszyka.');
  });

  it('does not show an add button for an unavailable product', () => {
    fixture.componentRef.setInput('product', { ...product, isAvailable: false });
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.add-to-cart')).toBeNull();
    expect(fixture.nativeElement.textContent).toContain('Niedostępny');
  });
});

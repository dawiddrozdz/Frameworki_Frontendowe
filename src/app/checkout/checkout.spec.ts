import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { Product, Restaurant } from '../Models/restaurant.model';
import { Cart } from '../services/cart';
import { API_URL } from '../services/api-url';
import { Orders } from '../services/orders';
import { User } from '../services/user';
import { Checkout } from './checkout';

@Component({ selector: 'app-test-order', template: '' })
class TestOrder {}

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

describe('Checkout', () => {
  let fixture: ComponentFixture<Checkout>;
  let cart: Cart;
  let orders: Orders;
  let user: User;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Checkout],
      providers: [
        provideRouter([{ path: 'orders/:id', component: TestOrder }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Checkout);
    cart = TestBed.inject(Cart);
    orders = TestBed.inject(Orders);
    user = TestBed.inject(User);
    http = TestBed.inject(HttpTestingController);
    user.currentUser.set({
      id: 'customer-1',
      name: 'Ala Kowalska',
      email: 'ala@example.com',
      role: 'customer',
      deliveryAddress: {
        street: 'Kwiatowa',
        buildingNumber: '12',
        apartmentNumber: '',
        postalCode: '00-001',
        city: 'Warszawa',
      },
    });

    afterEach(() => http.verify());
    cart.addProduct(restaurant, product);
  });

  it('does not create an order for an invalid form', () => {
    fixture.detectChanges();
    fixture.componentInstance.model.set({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      address: {
        street: '',
        buildingNumber: '',
        apartmentNumber: '',
        postalCode: '',
        city: '',
      },
      paymentMethod: 'cash',
    });

    fixture.componentInstance.submit(new Event('submit'));

    expect(orders.orders()).toHaveLength(0);
    expect(cart.cart()).not.toBeNull();
  });

  it('creates an order and clears the cart for a valid form', async () => {
    fixture.detectChanges();
    fixture.componentInstance.model.set({
      firstName: 'Ala',
      lastName: 'Kowalska',
      email: 'ala@example.com',
      phone: '123456789',
      address: {
        street: 'Kwiatowa',
        buildingNumber: '12',
        apartmentNumber: '',
        postalCode: '00-001',
        city: 'Warszawa',
      },
      paymentMethod: 'cash',
    });

    fixture.componentInstance.submit(new Event('submit'));
    const request = http.expectOne(`${API_URL}/orders`);
    expect(request.request.method).toBe('POST');
    request.flush(request.request.body);
    await fixture.whenStable();

    expect(orders.orders()).toHaveLength(1);
    expect(orders.orders()[0].status).toBe('new');
    expect(orders.orders()[0].total).toBe(25);
    expect(cart.cart()).toBeNull();
  });
});

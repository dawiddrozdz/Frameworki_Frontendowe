import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { CheckoutData } from '../../Models/order.model';
import type { Product, Restaurant } from '../../Models/restaurant.model';
import { Cart } from '../../services/cart';
import { Orders } from '../../services/orders';
import { User } from '../../services/user';
import { AdminOrders } from './admin-orders';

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
const customer: CheckoutData = {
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
};

describe('AdminOrders', () => {
  let fixture: ComponentFixture<AdminOrders>;
  let orders: Orders;
  let cart: Cart;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminOrders],
      providers: [provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(AdminOrders);
    orders = TestBed.inject(Orders);
    cart = TestBed.inject(Cart);
    TestBed.inject(User).currentUser.set({
      id: 'admin-1',
      name: 'Admin',
      email: 'admin@example.com',
      role: 'admin',
    });

    cart.addProduct(restaurant, product);
    const order = orders.create('customer-1', cart.cart()!, customer);
    orders.updateStatus(order.id, 'preparing');
  });

  it('filters orders by status and renders matching details links', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Testowa');
    fixture.componentInstance.setStatusFilter('delivered');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Brak zamówień');

    fixture.componentInstance.setStatusFilter('preparing');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('W przygotowaniu');
    expect(fixture.nativeElement.querySelector('a').getAttribute('href')).toContain('/admin/orders/');
  });
});

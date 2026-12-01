import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { Order } from '../../Models/order.model';
import { API_URL } from '../../services/api-url';
import { User } from '../../services/user';
import { OrderList } from './order-list';

const order: Order = {
  id: 'order-1',
  customerId: 'customer-1',
  restaurantId: 1,
  restaurantName: 'Testowa',
  items: [],
  subtotal: 20,
  deliveryFee: 5,
  total: 25,
  customer: {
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
  },
  status: 'new',
  createdAt: '2026-01-01T10:00:00.000Z',
};

describe('OrderList', () => {
  let fixture: ComponentFixture<OrderList>;
  let user: User;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderList],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    user = TestBed.inject(User);
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(OrderList);
    http.expectOne(`${API_URL}/orders`).flush([order]);
  });

  afterEach(() => http.verify());

  it('shows only orders belonging to the signed-in customer', () => {
    user.currentUser.set({
      id: 'customer-1',
      name: 'Ala',
      email: 'ala@example.com',
      role: 'customer',
      deliveryAddress: order.customer.address,
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Testowa');
    expect(fixture.nativeElement.textContent).toContain('Nowe');

    user.currentUser.set({
      id: 'customer-2',
      name: 'Inny',
      email: 'other@example.com',
      role: 'customer',
      deliveryAddress: order.customer.address,
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nie masz jeszcze zamówień');
  });
});

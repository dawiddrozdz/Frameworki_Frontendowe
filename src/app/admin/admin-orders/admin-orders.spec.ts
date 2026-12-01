import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { Order } from '../../Models/order.model';
import { API_URL } from '../../services/api-url';
import { User } from '../../services/user';
import { AdminOrders } from './admin-orders';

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
  status: 'preparing',
  createdAt: '2026-01-01T10:00:00.000Z',
};

describe('AdminOrders', () => {
  let fixture: ComponentFixture<AdminOrders>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminOrders],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
    TestBed.inject(User).currentUser.set({
      id: 'admin-1',
      name: 'Admin',
      email: 'admin@example.com',
      role: 'admin',
    });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AdminOrders);
    http.expectOne(`${API_URL}/orders`).flush([order]);
  });

  afterEach(() => http.verify());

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

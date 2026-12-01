import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { Order } from '../../Models/order.model';
import { API_URL } from '../../services/api-url';
import { User } from '../../services/user';
import { OrderDetails } from './order-details';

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

describe('OrderDetails', () => {
  let fixture: ComponentFixture<OrderDetails>;
  let user: User;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderDetails],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();
    user = TestBed.inject(User);
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(OrderDetails);
    fixture.componentRef.setInput('id', order.id);
    fixture.detectChanges();
    http.expectOne(`${API_URL}/orders`).flush([order]);
  });

  afterEach(() => http.verify());

  it('lets the owning customer view order details and status', () => {
    user.currentUser.set({
      id: 'customer-1',
      name: 'Ala Kowalska',
      email: 'ala@example.com',
      role: 'customer',
      deliveryAddress: order.customer.address,
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Testowa');
    expect(fixture.nativeElement.textContent).toContain('Nowe');
    expect(fixture.nativeElement.querySelector('#order-status')).toBeNull();
  });

  it('lets admins change status and prevents other customers from viewing details', () => {
    user.currentUser.set({
      id: 'admin-1',
      name: 'Admin',
      email: 'admin@example.com',
      role: 'admin',
    });
    fixture.detectChanges();

    fixture.componentInstance.updateStatus('preparing');
    const request = http.expectOne(`${API_URL}/orders/${order.id}`);
    expect(request.request.method).toBe('PATCH');
    request.flush({ ...order, status: 'preparing' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('W przygotowaniu');

    user.currentUser.set({
      id: 'customer-2',
      name: 'Inny Klient',
      email: 'other@example.com',
      role: 'customer',
      deliveryAddress: order.customer.address,
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nie można wyświetlić zamówienia');
  });
});

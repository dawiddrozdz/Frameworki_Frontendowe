import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { CheckoutData, Order } from '../Models/order.model';
import type { Product, Restaurant } from '../Models/restaurant.model';
import { Cart } from './cart';
import { API_URL } from './api-url';
import { Orders } from './orders';
import { User } from './user';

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

describe('Orders', () => {
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('creates orders through the API and updates their status through the API', () => {
    const cart = TestBed.inject(Cart);
    const orders = TestBed.inject(Orders);
    const user = TestBed.inject(User);
    cart.addProduct(restaurant, product);

    let created: Order | undefined;
    orders.create('customer-1', cart.cart()!, customer).subscribe((order) => {
      created = order;
    });
    const createRequest = http.expectOne(`${API_URL}/orders`);
    expect(createRequest.request.method).toBe('POST');
    createRequest.flush(createRequest.request.body);

    expect(created).toBeDefined();
    expect(orders.getForCustomer('customer-1')).toEqual([created]);
    expect(orders.getForCustomer('customer-2')).toEqual([]);
    expect(created?.total).toBe(25);
    expect(orders.updateStatus(created!.id, 'preparing')).toBeNull();

    user.currentUser.set({ id: 'admin-1', name: 'Admin', email: 'admin@example.com', role: 'admin' });
    let updated: Order | undefined;
    orders.updateStatus(created!.id, 'preparing')?.subscribe((order) => {
      updated = order;
    });
    const updateRequest = http.expectOne(`${API_URL}/orders/${created!.id}`);
    expect(updateRequest.request.method).toBe('PATCH');
    updateRequest.flush({ ...created, status: 'preparing' });

    expect(updated?.status).toBe('preparing');
    expect(orders.getById(created!.id)?.status).toBe('preparing');
    expect(orders.updateStatus('missing', 'delivered')).toBeNull();
  });
});

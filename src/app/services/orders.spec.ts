import { TestBed } from '@angular/core/testing';
import type { CheckoutData } from '../Models/order.model';
import type { Product, Restaurant } from '../Models/restaurant.model';
import { Cart } from './cart';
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
  it('creates an order, scopes it to its customer, and updates its status', () => {
    TestBed.configureTestingModule({});
    const cart = TestBed.inject(Cart);
    const orders = TestBed.inject(Orders);
    const user = TestBed.inject(User);
    cart.addProduct(restaurant, product);

    const order = orders.create('customer-1', cart.cart()!, customer);

    expect(orders.getForCustomer('customer-1')).toEqual([order]);
    expect(orders.getForCustomer('customer-2')).toEqual([]);
    expect(order.total).toBe(25);
    expect(orders.updateStatus(order.id, 'preparing')).toBe(false);
    user.login({ email: 'admin@admin.pl', password: 'admin' });
    expect(orders.updateStatus(order.id, 'preparing')).toBe(true);
    expect(orders.getById(order.id)?.status).toBe('preparing');
    expect(orders.updateStatus('missing', 'delivered')).toBe(false);
  });
});

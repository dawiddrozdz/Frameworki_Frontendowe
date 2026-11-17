import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { CheckoutData } from '../../Models/order.model';
import type { Product, Restaurant } from '../../Models/restaurant.model';
import { Cart } from '../../services/cart';
import { Orders } from '../../services/orders';
import { User } from '../../services/user';
import { OrderList } from './order-list';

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

describe('OrderList', () => {
  let fixture: ComponentFixture<OrderList>;
  let orders: Orders;
  let cart: Cart;
  let user: User;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderList],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(OrderList);
    orders = TestBed.inject(Orders);
    cart = TestBed.inject(Cart);
    user = TestBed.inject(User);
    cart.addProduct(restaurant, product);
    orders.create('customer-1', cart.cart()!, customer);
  });

  it('shows only orders belonging to the signed-in customer', () => {
    user.currentUser.set({
      id: 'customer-1',
      name: 'Ala',
      email: 'ala@example.com',
      role: 'customer',
      deliveryAddress: customer.address,
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Testowa');
    expect(fixture.nativeElement.textContent).toContain('Nowe');

    user.currentUser.set({
      id: 'customer-2',
      name: 'Inny',
      email: 'other@example.com',
      role: 'customer',
      deliveryAddress: customer.address,
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nie masz jeszcze zamówień');
  });
});

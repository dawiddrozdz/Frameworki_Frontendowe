import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import type { CheckoutData } from '../../Models/order.model';
import type { Product, Restaurant } from '../../Models/restaurant.model';
import { Cart } from '../../services/cart';
import { Orders } from '../../services/orders';
import { User } from '../../services/user';
import { OrderDetails } from './order-details';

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

describe('OrderDetails', () => {
  let fixture: ComponentFixture<OrderDetails>;
  let user: User;
  let orders: Orders;
  let orderId: string;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrderDetails],
      providers: [provideRouter([])],
    }).compileComponents();
    user = TestBed.inject(User);
    orders = TestBed.inject(Orders);
    const cart = TestBed.inject(Cart);
    cart.addProduct(restaurant, product);
    orderId = orders.create('customer-1', cart.cart()!, customer).id;

    fixture = TestBed.createComponent(OrderDetails);
    fixture.componentRef.setInput('id', orderId);
  });

  it('lets the owning customer view order details and status', () => {
    user.currentUser.set({
      id: 'customer-1',
      name: 'Ala Kowalska',
      email: 'ala@example.com',
      role: 'customer',
      deliveryAddress: customer.address,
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
    fixture.detectChanges();
    expect(orders.getById(orderId)?.status).toBe('preparing');
    expect(fixture.nativeElement.textContent).toContain('W przygotowaniu');

    user.currentUser.set({
      id: 'customer-2',
      name: 'Inny Klient',
      email: 'other@example.com',
      role: 'customer',
      deliveryAddress: customer.address,
    });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Nie można wyświetlić zamówienia');
  });
});

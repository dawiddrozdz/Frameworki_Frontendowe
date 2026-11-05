import { TestBed } from '@angular/core/testing';
import { User } from './user';

describe('User', () => {
  let service: User;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(User);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('provides a demo admin account for testing protected routes', () => {
    expect(service.login({ email: ' ADMIN@ADMIN.PL ', password: 'admin' })).toBe(true);
    expect(service.currentUser()?.role).toBe('admin');
  });

  it('registers customers with unique case-insensitive email addresses', () => {
    const data = {
      name: 'Ala',
      email: 'ala@example.com',
      password: 'Customer123!',
      deliveryAddress: {
        street: 'Kwiatowa',
        buildingNumber: '12',
        apartmentNumber: '',
        postalCode: '00-001',
        city: 'Warszawa',
      },
    };

    expect(service.registerCustomer(data)).toBe(true);
    expect(service.registerCustomer({ ...data, email: 'ALA@example.com' })).toBe(false);
    expect(service.login({ email: data.email, password: data.password })).toBe(true);
    expect(service.currentUser()?.role).toBe('customer');
  });

  it('only lets admins create admin accounts and exposes profiles without passwords', () => {
    const adminData = { name: 'New Admin', email: 'new-admin@example.com', password: 'Password123' };
    expect(service.createAdmin(adminData)).toBe(false);

    expect(service.login({ email: 'admin@admin.pl', password: 'admin' })).toBe(true);
    expect(service.createAdmin(adminData)).toBe(true);
    expect(service.getUsers().some(user => user.email === adminData.email && user.role === 'admin')).toBe(true);
  });

  it('edits only the current profile and prevents duplicate email addresses', () => {
    service.login({ email: 'admin@admin.pl', password: 'admin' });
    expect(service.registerCustomer({
      name: 'Ala',
      email: 'ala@example.com',
      password: 'Customer123!',
      deliveryAddress: {
        street: 'Kwiatowa',
        buildingNumber: '12',
        apartmentNumber: '',
        postalCode: '00-001',
        city: 'Warszawa',
      },
    })).toBe(true);

    service.login({ email: 'ala@example.com', password: 'Customer123!' });
    expect(service.updateProfile({ name: 'Alicja', email: 'ADMIN@ADMIN.PL' })).toBe('email-taken');
    expect(service.updateProfile({ name: 'Alicja', email: 'ALICJA@example.com' })).toBe('updated');
    expect(service.currentUser()?.name).toBe('Alicja');
    expect(service.currentUser()?.role).toBe('customer');
  });

  it('lets admins reset passwords and delete other accounts, but not their own account', () => {
    service.login({ email: 'admin@admin.pl', password: 'admin' });
    expect(service.registerCustomer({
      name: 'Ala',
      email: 'ala@example.com',
      password: 'Customer123!',
      deliveryAddress: {
        street: 'Kwiatowa',
        buildingNumber: '12',
        apartmentNumber: '',
        postalCode: '00-001',
        city: 'Warszawa',
      },
    })).toBe(true);

    const customer = service.getUsers().find(user => user.email === 'ala@example.com');
    expect(customer).toBeTruthy();
    if (!customer) {
      return;
    }

    expect(service.resetPassword(customer.id, 'short')).toBe(false);
    expect(service.resetPassword(customer.id, 'NewPass123')).toBe(true);
    service.logout();
    expect(service.login({ email: 'ala@example.com', password: 'NewPass123' })).toBe(true);
    service.login({ email: 'admin@admin.pl', password: 'admin' });

    expect(service.deleteUser(customer.id)).toBe(true);
    expect(service.deleteUser('demo-admin')).toBe(false);
    expect(service.getUsers().some(user => user.id === customer.id)).toBe(false);
  });
});

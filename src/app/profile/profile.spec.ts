import { ComponentFixture, TestBed } from '@angular/core/testing';
import { User } from '../services/user';
import { Profile } from './profile';

describe('Profile', () => {
  let fixture: ComponentFixture<Profile>;
  let userService: User;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Profile],
    }).compileComponents();

    fixture = TestBed.createComponent(Profile);
    userService = TestBed.inject(User);
  });

  it('shows editable profile fields for a customer', () => {
    userService.currentUser.set({
      id: 'user-1',
      name: 'Ala',
      email: 'ala@example.com',
      role: 'customer',
      deliveryAddress: {
        street: 'Kwiatowa',
        buildingNumber: '12',
        apartmentNumber: '3',
        postalCode: '00-001',
        city: 'Warszawa',
      },
    });
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('Klient');
    expect(text).toContain('Adres dostawy');
    expect(fixture.nativeElement.querySelector('#profile-email')).toBeTruthy();
  });

  it('updates the signed-in user without changing their role', () => {
    userService.currentUser.set({
      id: 'user-1',
      name: 'Ala',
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
    fixture.detectChanges();
    fixture.componentInstance.profileModel.update(model => ({
      ...model,
      name: 'Alicja',
      email: 'ALICJA@example.com',
    }));

    fixture.componentInstance.saveProfile(new Event('submit'));

    expect(userService.currentUser()?.name).toBe('Alicja');
    expect(userService.currentUser()?.email).toBe('alicja@example.com');
    expect(userService.currentUser()?.role).toBe('customer');
    expect(fixture.componentInstance.message()).toContain('zapisane');
  });

  it('shows the administrator role without customer address fields', () => {
    userService.currentUser.set({
      id: 'admin-1',
      name: 'Admin',
      email: 'admin@example.com',
      role: 'admin',
    });
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Administrator');
    expect(fixture.nativeElement.querySelector('#profile-street')).toBeNull();
  });
});

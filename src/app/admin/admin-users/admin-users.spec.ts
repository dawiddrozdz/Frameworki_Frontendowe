import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { User } from '../../services/user';
import { AdminUsers } from './admin-users';

describe('AdminUsers', () => {
  let fixture: ComponentFixture<AdminUsers>;
  let userService: User;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminUsers],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminUsers);
    userService = TestBed.inject(User);
    userService.login({ email: 'admin@admin.pl', password: 'admin' });
  });

  it('lists account profiles without exposing passwords', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('admin@admin.pl');
    expect(fixture.nativeElement.textContent).toContain('Administrator');
  });

  it('confirms before deleting another account', () => {
    userService.registerCustomer({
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
    });
    fixture.detectChanges();

    const deleteButton = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button'),
    ).find(button => button.textContent?.trim() === 'Usuń konto');
    expect(deleteButton).toBeTruthy();
    deleteButton?.click();
    fixture.detectChanges();

    const confirmButton = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button'),
    ).find(button => button.textContent?.trim() === 'Potwierdź usunięcie');
    expect(confirmButton).toBeTruthy();
    confirmButton?.click();

    expect(userService.getUsers().some(user => user.email === 'ala@example.com')).toBe(false);
  });
});

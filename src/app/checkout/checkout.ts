import { CurrencyPipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { FormField, email, form, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import type { Address, UserProfile } from '../Models/users.model';
import type { CheckoutData } from '../Models/order.model';
import { Cart } from '../services/cart';
import { Orders } from '../services/orders';
import { User } from '../services/user';
import { ItemCountPipe } from '../pipes/item-count.pipe';

type CheckoutFormModel = CheckoutData;

function createCheckoutModel(user: UserProfile | null): CheckoutFormModel {
  const [firstName = '', ...lastName] = user?.name.trim().split(/\s+/) ?? [];
  const address: Address = user?.role === 'customer'
    ? { ...user.deliveryAddress }
    : { street: '', buildingNumber: '', apartmentNumber: '', postalCode: '', city: '' };

  return {
    firstName,
    lastName: lastName.join(' '),
    email: user?.email ?? '',
    phone: user?.phone ?? '',
    address,
    paymentMethod: 'cash',
  };
}

@Component({
  imports: [CurrencyPipe, FormField, ItemCountPipe, RouterLink],
  selector: 'app-checkout',
  styleUrl: './checkout.scss',
  templateUrl: './checkout.html',
})
export class Checkout {
  private readonly userService = inject(User);
  private readonly cartService = inject(Cart);
  private readonly ordersService = inject(Orders);
  private readonly router = inject(Router);

  readonly submitted = signal(false);
  readonly submitting = signal(false);
  readonly submitError = signal('');
  readonly model = signal(createCheckoutModel(this.userService.currentUser()));

  readonly checkoutForm = form(this.model, (schema) => {
    required(schema.firstName, { message: 'Podaj imię.' });
    required(schema.lastName, { message: 'Podaj nazwisko.' });
    required(schema.email, { message: 'Podaj adres e-mail.' });
    email(schema.email, { message: 'Podaj poprawny adres e-mail.' });
    required(schema.phone, { message: 'Podaj numer telefonu.' });
    required(schema.address.street, { message: 'Podaj ulicę.' });
    required(schema.address.buildingNumber, { message: 'Podaj numer budynku.' });
    required(schema.address.postalCode, { message: 'Podaj kod pocztowy.' });
    required(schema.address.city, { message: 'Podaj miasto.' });
    required(schema.paymentMethod, { message: 'Wybierz metodę płatności.' });
  });

  submit(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    this.submitError.set('');

    const user = this.userService.currentUser();
    const cart = this.cartService.cart();
    const model = this.model();
    const requiredFields = [
      model.firstName,
      model.lastName,
      model.email,
      model.phone,
      model.address.street,
      model.address.buildingNumber,
      model.address.postalCode,
      model.address.city,
      model.paymentMethod,
    ];
    if (!user || !cart || !this.checkoutForm().valid() || requiredFields.some(value => !value.trim())) {
      if (this.checkoutForm().valid() && requiredFields.some(value => !value.trim())) {
        this.submitError.set('Uzupełnij wszystkie wymagane pola.');
      }
      return;
    }

    const customer: CheckoutData = {
      ...model,
      firstName: model.firstName.trim(),
      lastName: model.lastName.trim(),
      email: model.email.trim(),
      phone: model.phone.trim(),
      address: {
        ...model.address,
        street: model.address.street.trim(),
        buildingNumber: model.address.buildingNumber.trim(),
        apartmentNumber: model.address.apartmentNumber.trim(),
        postalCode: model.address.postalCode.trim(),
        city: model.address.city.trim(),
      },
    };
    this.submitting.set(true);
    this.ordersService.create(user.id, cart, customer).subscribe({
      next: (order) => {
        this.cartService.clear();
        void this.router.navigate(['/orders', order.id]);
      },
      error: (error: unknown) => {
        console.error('Nie udało się wysłać zamówienia.', error);
        this.submitError.set('Nie udało się złożyć zamówienia. Spróbuj ponownie.');
        this.submitting.set(false);
      },
      complete: () => this.submitting.set(false),
    });
  }

  setPaymentMethod(value: string): void {
    if (value === 'cash' || value === 'card') {
      this.model.update(model => ({ ...model, paymentMethod: value }));
    }
  }
}

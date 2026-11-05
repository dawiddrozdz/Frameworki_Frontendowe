import { Component, inject, signal } from '@angular/core';
import { FormField, email, form, minLength, required } from '@angular/forms/signals';
import type { RegisterCustomerData } from '../../Models/users.model';
import { User } from '../../services/user';

@Component({
  imports: [FormField],
  selector: 'app-register',
  styleUrl: './register.scss',
  templateUrl: './register.html',
})
export class Register {
  private readonly userService = inject(User);

  readonly submitted = signal(false);
  readonly submissionMessage = signal('');

  readonly registerModel = signal<RegisterCustomerData>({
    name: '',
    email: '',
    password: '',
    deliveryAddress: {
      street: '',
      buildingNumber: '',
      apartmentNumber: '',
      postalCode: '',
      city: '',
    },
  });

  readonly registerForm = form(this.registerModel, (schema) => {
    required(schema.name, { message: 'Podaj imię i nazwisko.' });
    required(schema.email, { message: 'Podaj adres e-mail.' });
    email(schema.email, { message: 'Podaj poprawny adres e-mail.' });
    required(schema.password, { message: 'Podaj hasło.' });
    minLength(schema.password, 8, { message: 'Hasło musi mieć co najmniej 8 znaków.' });

    required(schema.deliveryAddress.street, { message: 'Podaj ulicę.' });
    required(schema.deliveryAddress.buildingNumber, { message: 'Podaj numer budynku.' });
    required(schema.deliveryAddress.postalCode, { message: 'Podaj kod pocztowy.' });
    required(schema.deliveryAddress.city, { message: 'Podaj miasto.' });
  });

  onSubmit(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    this.submissionMessage.set('');

    if (!this.registerForm().valid()) {
      return;
    }

    const registered = this.userService.registerCustomer(this.registerModel());

    if (!registered) {
      this.submissionMessage.set('Konto z tym adresem e-mail już istnieje.');
      return;
    }

    this.submissionMessage.set('Konto Customer zostało utworzone. Możesz się teraz zalogować.');
  }
}

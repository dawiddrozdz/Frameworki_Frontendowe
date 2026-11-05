import { Component, inject, linkedSignal, signal } from '@angular/core';
import { FormField, email, form, required } from '@angular/forms/signals';
import { RouterLink } from '@angular/router';
import { User } from '../services/user';
import type { Address, UpdateProfileData } from '../Models/users.model';

type ProfileFormModel = {
  name: string;
  email: string;
  phone: string;
  deliveryAddress: Address;
};

@Component({
  imports: [FormField, RouterLink],
  selector: 'app-profile',
  styleUrl: './profile.scss',
  templateUrl: './profile.html',
})
export class Profile {
  private readonly userService = inject(User);
  readonly currentUser = this.userService.currentUser;
  readonly submitted = signal(false);
  readonly message = signal('');
  readonly profileModel = linkedSignal<ProfileFormModel>(() => {
    const user = this.currentUser();
    return {
      name: user?.name ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      deliveryAddress: user?.role === 'customer'
        ? { ...user.deliveryAddress }
        : { street: '', buildingNumber: '', apartmentNumber: '', postalCode: '', city: '' },
    };
  });

  readonly profileForm = form(this.profileModel, (schema) => {
    required(schema.name, { message: 'Podaj imię i nazwisko.' });
    required(schema.email, { message: 'Podaj adres e-mail.' });
    email(schema.email, { message: 'Podaj poprawny adres e-mail.' });
  });

  saveProfile(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    this.message.set('');

    if (!this.profileForm().valid()) {
      return;
    }

    const user = this.currentUser();
    if (!user) {
      this.message.set('Zaloguj się ponownie, aby edytować profil.');
      return;
    }

    const model = this.profileModel();
    const data: UpdateProfileData = {
      name: model.name,
      email: model.email,
      phone: model.phone,
      ...(user.role === 'customer' ? { deliveryAddress: model.deliveryAddress } : {}),
    };
    const result = this.userService.updateProfile(data);

    if (result === 'updated') {
      this.submitted.set(false);
      this.message.set('Dane profilu zostały zapisane.');
    } else if (result === 'email-taken') {
      this.message.set('Konto z tym adresem e-mail już istnieje.');
    } else if (result === 'invalid-address') {
      this.message.set('Uzupełnij ulicę, numer budynku, kod pocztowy i miasto.');
    } else {
      this.message.set('Nie udało się zapisać profilu. Sprawdź dane i spróbuj ponownie.');
    }
  }
}

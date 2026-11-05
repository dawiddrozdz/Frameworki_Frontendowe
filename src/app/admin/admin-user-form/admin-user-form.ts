import { Component, inject, signal } from '@angular/core';
import { FormField, email, form, minLength, required } from '@angular/forms/signals';
import { Router, RouterLink } from '@angular/router';
import type { RegisterAdminData } from '../../Models/users.model';
import { User } from '../../services/user';

type AdminFormModel = Omit<RegisterAdminData, 'phone'> & { phone: string };

@Component({
  imports: [FormField, RouterLink],
  selector: 'app-admin-user-form',
  styleUrl: './admin-user-form.scss',
  templateUrl: './admin-user-form.html',
})
export class AdminUserForm {
  private readonly userService = inject(User);
  private readonly router = inject(Router);

  readonly submitted = signal(false);
  readonly errorMessage = signal('');
  readonly model = signal<AdminFormModel>({
    name: '',
    email: '',
    password: '',
    phone: '',
  });

  readonly adminForm = form(this.model, (schema) => {
    required(schema.name, { message: 'Podaj imię i nazwisko.' });
    required(schema.email, { message: 'Podaj adres e-mail.' });
    email(schema.email, { message: 'Podaj poprawny adres e-mail.' });
    required(schema.password, { message: 'Podaj hasło.' });
    minLength(schema.password, 8, { message: 'Hasło musi mieć co najmniej 8 znaków.' });
  });

  onSubmit(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    this.errorMessage.set('');

    if (!this.adminForm().valid()) {
      return;
    }

    const { phone, ...accountData } = this.model();
    if (!this.userService.createAdmin({ ...accountData, ...(phone.trim() ? { phone: phone.trim() } : {}) })) {
      this.errorMessage.set('Nie udało się utworzyć konta. Sprawdź uprawnienia i czy e-mail jest wolny.');
      return;
    }

    void this.router.navigateByUrl('/admin/users');
  }
}

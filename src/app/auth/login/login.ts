import { Component, inject, signal } from '@angular/core';
import { FormField, email, form, required } from '@angular/forms/signals';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import type { LoginCredentials } from '../../Models/users.model';
import { User } from '../../services/user';

@Component({
  imports: [FormField, RouterLink],
  selector: 'app-login',
  styleUrl: './login.scss',
  templateUrl: './login.html',
})
export class Login {
  private readonly userService = inject(User);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  readonly submitted = signal(false);
  readonly loginError = signal('');
  readonly loginModel = signal<LoginCredentials>({
    email: '',
    password: '',
  });

  readonly loginForm = form(this.loginModel, (schema) => {
    required(schema.email, { message: 'Podaj adres e-mail.' });
    email(schema.email, { message: 'Podaj poprawny adres e-mail.' });
    required(schema.password, { message: 'Podaj hasło.' });
  });

  onSubmit(event: Event): void {
    event.preventDefault();
    this.submitted.set(true);
    this.loginError.set('');

    if (!this.loginForm().valid()) {
      return;
    }

    if (!this.userService.login(this.loginModel())) {
      this.loginError.set('Nieprawidłowy adres e-mail lub hasło.');
      return;
    }

    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    const destination = returnUrl?.startsWith('/') && !returnUrl.startsWith('//')
      ? returnUrl
      : '/restaurants';
    void this.router.navigateByUrl(destination);
  }
}

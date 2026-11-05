import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { User } from '../../services/user';

@Component({
  imports: [RouterLink],
  selector: 'app-admin-users',
  styleUrl: './admin-users.scss',
  templateUrl: './admin-users.html',
})
export class AdminUsers {
  private readonly userService = inject(User);
  readonly users = computed(() => this.userService.getUsers());
  readonly currentUser = this.userService.currentUser;
  readonly resettingUserId = signal<string | null>(null);
  readonly deletingUserId = signal<string | null>(null);
  readonly newPassword = signal('');
  readonly message = signal('');

  startPasswordReset(id: string): void {
    this.message.set('');
    this.newPassword.set('');
    this.resettingUserId.set(id);
    this.deletingUserId.set(null);
  }

  resetPassword(event: Event, id: string): void {
    event.preventDefault();
    this.message.set('');

    if (this.newPassword().length < 8) {
      this.message.set('Nowe hasło musi mieć co najmniej 8 znaków.');
      return;
    }

    if (!this.userService.resetPassword(id, this.newPassword())) {
      this.message.set('Nie udało się zresetować hasła tego konta.');
      return;
    }

    this.resettingUserId.set(null);
    this.newPassword.set('');
    this.message.set('Hasło zostało zresetowane.');
  }

  confirmDelete(id: string): void {
    this.message.set('');
    this.deletingUserId.set(id);
    this.resettingUserId.set(null);
  }

  deleteUser(id: string): void {
    if (!this.userService.deleteUser(id)) {
      this.message.set('Nie udało się usunąć tego konta.');
      return;
    }

    this.deletingUserId.set(null);
    this.message.set('Konto zostało usunięte.');
  }
}

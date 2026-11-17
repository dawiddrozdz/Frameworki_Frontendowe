import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Cart } from '../services/cart';
import { User } from '../services/user';

@Component({
  imports: [RouterLink],
  selector: 'app-header',
  styleUrl: './header.scss',
  templateUrl: './header.html',
})
export class Header {
  private readonly userService = inject(User);
  private readonly router = inject(Router);
  readonly cartItemCount = inject(Cart).itemCount;
  readonly currentUser = this.userService.currentUser;

  logout(): void {
    this.userService.logout();
    void this.router.navigateByUrl('/login');
  }
}

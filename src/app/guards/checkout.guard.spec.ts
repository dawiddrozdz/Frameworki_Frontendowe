import { TestBed } from '@angular/core/testing';
import { Router, UrlTree, provideRouter } from '@angular/router';
import { Cart } from '../services/cart';
import { checkoutGuard } from './checkout.guard';

describe('checkoutGuard', () => {
  it('redirects to the cart when it is empty', () => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
    const router = TestBed.inject(Router);

    const result = TestBed.runInInjectionContext(() => checkoutGuard({} as never, {} as never));

    expect(result).toBeInstanceOf(UrlTree);
    if (result instanceof UrlTree) {
      expect(router.serializeUrl(result)).toBe('/cart');
    }
    expect(TestBed.inject(Cart).cart()).toBeNull();
  });
});

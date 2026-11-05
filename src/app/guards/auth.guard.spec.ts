import { TestBed } from '@angular/core/testing';
import {
  provideRouter,
  Router,
  UrlSegment,
  UrlTree,
  type ActivatedRouteSnapshot,
  type CanMatchFn,
  type Route,
  type RouterStateSnapshot,
} from '@angular/router';
import { authGuard } from './auth.guard';
import { adminGuard } from './admin.guard';
import { User } from '../services/user';

describe('route guards', () => {
  let userService: User;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideRouter([])],
    });
    userService = TestBed.inject(User);
    router = TestBed.inject(Router);
  });

  it('redirects signed-out visitors to login with a return URL', () => {
    const result = TestBed.runInInjectionContext(() =>
      authGuard({} as ActivatedRouteSnapshot, { url: '/profile' } as RouterStateSnapshot),
    );

    expect(result).toBeInstanceOf(UrlTree);
    if (result instanceof UrlTree) {
      expect(router.serializeUrl(result)).toContain('/login?returnUrl=%2Fprofile');
    }
  });

  it('blocks customers from admin routes', () => {
    userService.currentUser.set({
      id: 'customer-1',
      name: 'Customer',
      email: 'customer@example.com',
      role: 'customer',
      deliveryAddress: {
        street: 'Kwiatowa',
        buildingNumber: '12',
        apartmentNumber: '',
        postalCode: '00-001',
        city: 'Warszawa',
      },
    });

    const result = TestBed.runInInjectionContext(() =>
      adminGuard(
        {} as Route,
        [new UrlSegment('admin', {}), new UrlSegment('users', {})],
        {} as Parameters<CanMatchFn>[2],
      ),
    );

    expect(result).toBeInstanceOf(UrlTree);
    if (result instanceof UrlTree) {
      expect(router.serializeUrl(result)).toBe('/restaurants');
    }
  });

  it('allows admins through admin routes', () => {
    userService.currentUser.set({
      id: 'admin-1',
      name: 'Admin',
      email: 'admin@example.com',
      role: 'admin',
    });

    const result = TestBed.runInInjectionContext(() =>
      adminGuard(
        {} as Route,
        [new UrlSegment('admin', {}), new UrlSegment('users', {})],
        {} as Parameters<CanMatchFn>[2],
      ),
    );

    expect(result).toBe(true);
  });
});

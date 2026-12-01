import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import type { Restaurant } from '../Models/restaurant.model';
import { API_URL } from './api-url';
import { Restaurants } from './restaurants';

const restaurant: Restaurant = {
  id: 101,
  name: 'Zapisana restauracja',
  description: 'Opis',
  cuisine: 'polish',
  imageUrl: 'https://example.com/restaurant.jpg',
  rating: 4.5,
  deliveryTimeMin: 20,
  deliveryTimeMax: 30,
  deliveryFee: 5,
  minimumOrderValue: 25,
  isActive: true,
  address: 'ul. Testowa 1',
};

describe('Restaurants', () => {
  let service: Restaurants;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(Restaurants);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('loads restaurants from the API', () => {
    service.loadAll();
    const request = http.expectOne(`${API_URL}/restaurants`);
    expect(request.request.method).toBe('GET');
    request.flush([restaurant]);

    expect(service.getAll()).toEqual([restaurant]);
    expect(service.loading()).toBe(false);
    expect(service.error()).toBe(false);
  });

  it('loads menu categories and products from their API endpoints', () => {
    let loadedMenu: unknown;
    service.getMenuByRestaurantId(1).subscribe((menu) => {
      loadedMenu = menu;
    });

    http.expectOne(`${API_URL}/restaurants/1/menus`).flush([
      { id: 1, restaurantId: 1, restaurantName: restaurant.name },
    ]);
    http.expectOne(`${API_URL}/menus/1/categories`).flush([
      { id: 1, menuId: 1, name: 'Dania' },
    ]);
    http.expectOne(`${API_URL}/categories/1/products`).flush([
      {
        id: 1,
        categoryId: 1,
        name: 'Pierogi',
        description: 'Opis',
        price: 20,
        imageUrl: 'https://example.com/product.jpg',
        isAvailable: true,
      },
    ]);

    expect(loadedMenu).toEqual({
      categories: [{
        name: 'Dania',
        products: [{
          id: 1,
          categoryId: 1,
          name: 'Pierogi',
          description: 'Opis',
          price: 20,
          imageUrl: 'https://example.com/product.jpg',
          isAvailable: true,
        }],
      }],
    });
  });
});

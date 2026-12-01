import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { API_URL } from '../../services/api-url';
import { Restaurants } from '../../services/restaurants';
import { AdminRestaurants } from '../admin-restaurants/admin-restaurants';
import { AdminRestaurantForm } from './admin-restaurant-form';

describe('AdminRestaurantForm', () => {
  let component: AdminRestaurantForm;
  let fixture: ComponentFixture<AdminRestaurantForm>;
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminRestaurantForm],
      providers: [
        provideRouter([{ path: 'admin/restaurants', component: AdminRestaurants }]),
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AdminRestaurantForm);
    component = fixture.componentInstance;
    http = TestBed.inject(HttpTestingController);
    http.expectOne(`${API_URL}/restaurants`).flush([]);
  });

  afterEach(() => http.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('creates a restaurant with the entered form values', () => {
    const restaurantsService = TestBed.inject(Restaurants);
    const initialCount = restaurantsService.getAll().length;

    component.restaurantModel.set({
      name: 'Nowa restauracja',
      description: 'Opis nowej restauracji',
      cuisine: 'polish',
      imageUrl: 'https://example.com/restaurant.jpg',
      deliveryTimeMin: 20,
      deliveryTimeMax: 35,
      deliveryFee: 4.5,
      minimumOrderValue: 25,
      isActive: true,
      address: 'ul. Testowa 1',
    });

    component.onSubmit(new Event('submit'));
    const request = http.expectOne(`${API_URL}/restaurants`);
    expect(request.request.method).toBe('POST');
    request.flush({ ...request.request.body, id: 201 });

    expect(restaurantsService.getAll()).toHaveLength(initialCount + 1);
    expect(restaurantsService.getAll().at(-1)).toMatchObject({
      name: 'Nowa restauracja',
      rating: 0,
    });
  });

});

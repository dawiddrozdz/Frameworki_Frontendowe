import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import type { Restaurant } from '../Models/restaurant.model';
import { API_URL } from '../services/api-url';
import { RestaurantDetails } from './restaurant-details';

describe('RestaurantDetails', () => {
  let component: RestaurantDetails;
  let fixture: ComponentFixture<RestaurantDetails>;
  let http: HttpTestingController;

  const restaurant: Restaurant = {
    id: 1,
    name: 'Testowa',
    description: 'Opis',
    cuisine: 'polish',
    imageUrl: '',
    rating: 5,
    deliveryTimeMin: 20,
    deliveryTimeMax: 30,
    deliveryFee: 5,
    minimumOrderValue: 20,
    isActive: true,
    address: 'ul. Testowa 1',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RestaurantDetails],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    fixture = TestBed.createComponent(RestaurantDetails);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('id', '1');
    fixture.detectChanges();
    http = TestBed.inject(HttpTestingController);
    http.expectOne(`${API_URL}/restaurants/1`).flush(restaurant);
    http.expectOne(`${API_URL}/restaurants/1/menus`).flush([
      { id: 1, restaurantId: 1, restaurantName: restaurant.name },
    ]);
    http.expectOne(`${API_URL}/menus/1/categories`).flush([]);
  });

  afterEach(() => http.verify());

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

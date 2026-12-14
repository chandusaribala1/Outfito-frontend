import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CartService } from './cart.service';
import { API_URL } from '../config/api.config';

describe('CartService', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }),
  );
  afterEach(() => TestBed.inject(HttpTestingController).verify());
  it('add_postsToCart', () => {
    const service = TestBed.inject(CartService);
    service
      .add({ productId: 'm-shirt-01', size: 'M', quantity: 1 })
      .subscribe((item) => expect(item.id).toBe(4));
    const request = TestBed.inject(HttpTestingController).expectOne(`${API_URL}/cart`);
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ productId: 'm-shirt-01', size: 'M', quantity: 1 });
    request.flush({
      id: 4,
      productId: 'm-shirt-01',
      name: 'Shirt',
      brand: 'Brand',
      category: 'Men',
      image: '/images/shirt.jpg',
      price: 100,
      salePrice: 80,
      size: 'M',
      quantity: 1,
    });
  });
});

import { HttpErrorResponse, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { ProductService } from './product.service';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should read products from a HAL collection', () => {
    const products = [{ id: 7, name: 'Keyboard', price: 100, quantity: 2, description: 'Test product' }];
    let result: typeof products | undefined;

    service.findAll().subscribe(value => result = value);

    const request = httpMock.expectOne('http://localhost:8080/products');
    expect(request.request.method).toBe('GET');
    request.flush({
      _embedded: { products },
      _links: { self: { href: 'http://localhost:8080/products' } }
    });

    expect(result).toEqual(products);
  });

  it('should propagate an HTTP error to its subscriber', () => {
    let status: number | undefined;
    service.findAll().subscribe({
      next: () => fail('Expected an HTTP error'),
      error: (error: HttpErrorResponse) => status = error.status
    });

    const request = httpMock.expectOne('http://localhost:8080/products');
    request.flush({ message: 'Unavailable' }, { status: 503, statusText: 'Service Unavailable' });

    expect(status).toBe(503);
  });
});

import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProductComponent } from './product.component';

describe('ProductComponent', () => {
  let component: ProductComponent;
  let fixture: ComponentFixture<ProductComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(ProductComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => httpMock.verify());

  it('should create and show an empty state', () => {
    fixture.detectChanges();
    const request = httpMock.expectOne('http://localhost:8080/products');
    expect(request.request.method).toBe('GET');
    request.flush({ _embedded: { products: [] } });
    fixture.detectChanges();

    expect(component).toBeTruthy();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('no hay registros');
  });

  it('should render products loaded from HAL', () => {
    fixture.detectChanges();
    const request = httpMock.expectOne('http://localhost:8080/products');
    expect(request.request.method).toBe('GET');
    request.flush({
      _embedded: {
        products: [{ id: 7, name: 'Keyboard', price: 100, quantity: 2, description: 'Test product' }]
      },
      _links: { self: { href: 'http://localhost:8080/products' } }
    });
    fixture.detectChanges();

    const rows = (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr');
    expect(rows.length).toBe(1);
    expect(rows[0].textContent).toContain('Keyboard');
    expect(component.products[0].id).toBe(7);
  });
});

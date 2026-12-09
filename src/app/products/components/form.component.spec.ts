import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormComponent } from './form.component';
import { Product } from '../models/product';

describe('FormComponent', () => {
  let component: FormComponent;
  let fixture: ComponentFixture<FormComponent>;
  let host: HTMLElement;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormComponent]
    }).compileComponents();

    fixture = TestBed.createComponent(FormComponent);
    component = fixture.componentInstance;
    host = fixture.nativeElement as HTMLElement;
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  async function setField(name: string, value: string): Promise<void> {
    const input = host.querySelector(`[name="${name}"]`) as HTMLInputElement;
    expect(input).withContext(`Missing ${name} input`).not.toBeNull();
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('blur', { bubbles: true }));
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  }

  function submitButton(): HTMLButtonElement {
    return host.querySelector('button[type="submit"]') as HTMLButtonElement;
  }

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('shows required messages and disables submit for empty fields', async () => {
    for (const name of ['name', 'price', 'quantity', 'description']) {
      await setField(name, '');
    }

    const text = host.textContent ?? '';
    expect(text).toContain('Nombre es requerido!');
    expect(text).toContain('Precio es requerido!');
    expect(text).toContain('Stock es requerido!');
    expect(text).toContain('Descripcion es requerido!');
    expect(submitButton().disabled).toBeTrue();
  });

  it('shows the existing minimum errors and prevents invalid submission', async () => {
    const emit = spyOn(component.newProductEvent, 'emit');
    await setField('name', 'abc');
    await setField('price', '4');
    await setField('quantity', '4');
    await setField('description', 'Valid description');

    const text = host.textContent ?? '';
    expect(text).toContain('Nombre debe de tener al menos 5 caracteres!');
    expect(text).toContain('El precio debe ser mayor a 5!');
    expect(text).toContain('El Stock debe ser mayor a 5!');
    expect(submitButton().disabled).toBeTrue();
    host.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(emit).not.toHaveBeenCalled();
  });

  it('accepts the configured minimum values for name, price and quantity', async () => {
    await setField('name', 'Valid');
    await setField('price', '5');
    await setField('quantity', '5');
    await setField('description', 'Valid description');

    expect(submitButton().disabled).toBeFalse();
  });

  it('enables submit and emits the product when all fields are valid', async () => {
    let emittedAtSubmit: Product | undefined;
    component.newProductEvent.subscribe(value => {
      emittedAtSubmit = { ...(value as Product) };
    });
    await setField('name', 'Valid product');
    await setField('price', '10');
    await setField('quantity', '6');
    await setField('description', 'Valid description');

    expect(submitButton().disabled).toBeFalse();
    host.querySelector('form')!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(emittedAtSubmit).toEqual(jasmine.objectContaining({
      name: 'Valid product',
      price: 10,
      quantity: 6,
      description: 'Valid description'
    }));
  });
});

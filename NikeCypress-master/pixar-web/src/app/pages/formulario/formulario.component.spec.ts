import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule, FormBuilder } from '@angular/forms';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { ProductService } from '../../services/product.service';
import { FormularioComponent } from './formulario.component'; // Corregido: ruta relativa correcta
import { ActivatedRoute } from '@angular/router';

describe('FormularioComponent', () => {
  let component: FormularioComponent;
  let fixture: ComponentFixture<FormularioComponent>;
  let productService: ProductService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ReactiveFormsModule,
        HttpClientTestingModule,
        RouterTestingModule,
        FormularioComponent // Asumiendo que es un componente standalone
      ],
      providers: [
        FormBuilder,
        ProductService,
        {
          provide: ActivatedRoute,
          useValue: {
            params: of({})
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(FormularioComponent);
    component = fixture.componentInstance;
    productService = TestBed.inject(ProductService);
    
    fixture.detectChanges();
  });

  it('debería crearse correctamente', () => {
    expect(component).toBeTruthy();
  });

  it('el formulario debería ser inválido cuando está vacío', () => {
    expect(component.formulario.valid).toBeFalsy();
  });

  it('el campo nombre debería ser requerido', () => {
    const nombre = component.formulario.controls['name'];
    expect(nombre.valid).toBeFalsy();

    nombre.setValue('');
    expect(nombre.hasError('required')).toBeTruthy();
  });

  it('el campo precio debería ser requerido y mayor que 0', () => {
    const precio = component.formulario.controls['price'];

    precio.setValue('');
    expect(precio.hasError('required')).toBeTruthy();

    precio.setValue(0);
    expect(precio.hasError('min')).toBeTruthy();

    precio.setValue(100);
    expect(precio.valid).toBeTruthy();
  });

  it('debería llamar al servicio createProduct cuando el formulario es válido', () => {
    // Espiar el método createProduct del servicio
    spyOn(productService, 'createProduct').and.returnValue(
      of({ id: 1, name: 'Test', price: 100, description: 'Test desc', image: 'test.jpg' })
    );

    // Rellenar el formulario con datos válidos
    component.formulario.controls['serialNumber'].setValue('TEST001');
    component.formulario.controls['name'].setValue('Test Producto');
    component.formulario.controls['price'].setValue(100);
    component.formulario.controls['description'].setValue('Descripción de prueba');
    component.formulario.controls['category'].setValue('Running');
    component.formulario.controls['available'].setValue(true);

    // Verificar que el formulario es válido
    expect(component.formulario.valid).toBeTruthy();

    // Llamar al método onSubmit
    component.onSubmit();

    // Verificar que se llamó al servicio
    expect(productService.createProduct).toHaveBeenCalled();
  });
});
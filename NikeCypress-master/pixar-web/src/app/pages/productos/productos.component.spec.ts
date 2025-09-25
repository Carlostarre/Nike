import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';
import { ProductosComponent } from './productos.component';
import { ProductService } from '../../services/product.service';
import { SearchService } from '../../services/search.service';
import { CartService } from '../../services/cart.service';
import { AuthService } from '../../services/auth.service';
import { By } from '@angular/platform-browser';

// Definir la interfaz para el producto para evitar errores de tipo
interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  image: string;
  serialNumber: string;
  category: string;
  available: boolean;
}

describe('ProductosComponent', () => {
  let component: ProductosComponent;
  let fixture: ComponentFixture<ProductosComponent>;
  let productService: ProductService;
  let searchService: SearchService;
  let cartService: CartService;
  let authService: AuthService;

  // Datos de prueba
  const mockProductos: Product[] = [
    { 
      id: 1, 
      name: 'Nike Air Max', 
      price: 120, 
      description: 'Zapatillas deportivas', 
      image: 'airmax.jpg',
      serialNumber: 'NKE001',
      category: 'Running',
      available: true
    },
    { 
      id: 2, 
      name: 'Nike Zoom', 
      price: 150, 
      description: 'Zapatillas para correr', 
      image: 'zoom.jpg',
      serialNumber: 'NKE002',
      category: 'Running',
      available: true
    }
  ];

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        HttpClientTestingModule,
        RouterTestingModule,
        ProductosComponent // Asumiendo que es un componente standalone
      ],
      providers: [
        ProductService,
        SearchService,
        CartService,
        AuthService
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductosComponent);
    component = fixture.componentInstance;
    
    productService = TestBed.inject(ProductService);
    searchService = TestBed.inject(SearchService);
    cartService = TestBed.inject(CartService);
    authService = TestBed.inject(AuthService);

    // Mock del servicio para devolver productos de prueba
    spyOn(productService, 'getProducts').and.returnValue(of(mockProductos));
    spyOn(authService, 'isAdmin').and.returnValue(false);
    
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('debería cargar los productos al inicializar', () => {
    expect(productService.getProducts).toHaveBeenCalled();
    expect(component.productos.length).toBe(2);
    expect(component.productos).toEqual(mockProductos);
  });

  it('debería filtrar productos correctamente', () => {
    component.productos = mockProductos;
    searchService.setSearchQuery('Air');
    
    // Verificar que los productos se filtran correctamente
    expect(component.filteredProductos.length).toBe(1);
    expect(component.filteredProductos[0].name).toContain('Air');
  });

  it('debería añadir un producto al carrito', () => {
    spyOn(cartService, 'addToCart');
    spyOn(component, 'showNotification');
    
    component.addToCart(mockProductos[0]);
    
    expect(cartService.addToCart).toHaveBeenCalledWith(mockProductos[0]);
    expect(component.showNotification).toHaveBeenCalledWith('Producto añadido al carrito');
  });
});
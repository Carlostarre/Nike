import { TestBed } from "@angular/core/testing";
import { HttpClientTestingModule, HttpTestingController } from "@angular/common/http/testing";
import { ProductService } from "./product.service";
import { environment } from "../environments/environment"; // Corregido: ruta correcta al environment

describe("ProductService", () => {
  let service: ProductService;
  let httpMock: HttpTestingController;
  const apiUrl = environment.apiUrl;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductService],
    });

    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify(); // Verifica que no haya peticiones pendientes
  });

  it("debería crearse correctamente", () => {
    expect(service).toBeTruthy();
  });

  it("debería obtener todos los productos", () => {
    const mockProductos = [
      { id: 1, name: "Nike Air Max", price: 120, description: "Zapatillas deportivas", image: "airmax.jpg" },
      { id: 2, name: "Nike Zoom", price: 150, description: "Zapatillas para correr", image: "zoom.jpg" },
    ];

    service.getProducts().subscribe((productos) => {
      expect(productos.length).toBe(2);
      expect(productos).toEqual(mockProductos);
    });

    const req = httpMock.expectOne(`${apiUrl}/products`);
    expect(req.request.method).toBe("GET");
    req.flush(mockProductos);
  });

  it("debería obtener un producto por ID", () => {
    const mockProducto = {
      id: 1,
      name: "Nike Air Max",
      price: 120,
      description: "Zapatillas deportivas",
      image: "airmax.jpg",
    };
    const productoId = 1;

    service.getProductById(productoId).subscribe((producto) => {
      expect(producto).toEqual(mockProducto);
    });

    const req = httpMock.expectOne(`${apiUrl}/products/${productoId}`);
    expect(req.request.method).toBe("GET");
    req.flush(mockProducto);
  });

  it("debería crear un nuevo producto", () => {
    const nuevoProducto = new FormData();
    nuevoProducto.append('name', 'Nike React');
    nuevoProducto.append('price', '130');
    nuevoProducto.append('description', 'Zapatillas ligeras');
    
    const productoCreado = { 
      id: 3, 
      name: "Nike React", 
      price: 130, 
      description: "Zapatillas ligeras", 
      image: "react.jpg" 
    };

    service.createProduct(nuevoProducto).subscribe((producto) => {
      expect(producto).toEqual(productoCreado);
    });

    const req = httpMock.expectOne(`${apiUrl}/products`);
    expect(req.request.method).toBe("POST");
    req.flush(productoCreado);
  });

  it("debería actualizar un producto existente", () => {
    const productoId = 1;
    const formData = new FormData();
    formData.append('name', 'Nike Air Max Updated');
    formData.append('price', '125');
    formData.append('description', 'Zapatillas deportivas actualizadas');
    
    const productoActualizado = {
      id: 1,
      name: "Nike Air Max Updated",
      price: 125,
      description: "Zapatillas deportivas actualizadas",
      image: "airmax.jpg",
    };

    service.updateProduct(productoId, formData).subscribe((producto) => {
      expect(producto).toEqual(productoActualizado);
    });

    const req = httpMock.expectOne(`${apiUrl}/products/${productoId}`);
    expect(req.request.method).toBe("PUT");
    req.flush(productoActualizado);
  });

  it("debería eliminar un producto", () => {
    const productoId = 1;

    service.deleteProduct(productoId).subscribe((response) => {
      expect(response).toBeTruthy();
    });

    const req = httpMock.expectOne(`${apiUrl}/products/${productoId}`);
    expect(req.request.method).toBe("DELETE");
    req.flush({});
  });
});
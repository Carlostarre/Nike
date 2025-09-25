import { Component, OnInit } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { SearchService } from "../../services/search.service";
import { ProductService } from "../../services/product.service";
import { CartService } from "../../services/cart.service";
import { AuthService } from "../../services/auth.service";
import { Router } from "@angular/router";

@Component({
  selector: "app-productos",
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: "./productos.component.html",
  styleUrls: ["./productos.component.css"],
})
export class ProductosComponent implements OnInit {
  productos: any[] = [];
  filteredProductos: any[] = [];
  isLoading = true;
  error = "";
  isAdmin = false;
  notificationMessage: string | null = null; // Mensaje de notificación

  constructor(
    private searchService: SearchService,
    private productService: ProductService,
    private cartService: CartService,
    private authService: AuthService,
    private router: Router,
  ) {}

  ngOnInit() {
    // Verificar si el usuario es administrador
    this.isAdmin = this.authService.isAdmin();

    // Cargar productos desde la API
    this.loadProducts();

    // Suscribirse al servicio de búsqueda
    this.searchService.searchQuery$.subscribe((query) => {
      this.filteredProductos = this.productos.filter((producto) =>
        producto.name.toLowerCase().includes(query.toLowerCase()),
      );
    });
  }

  loadProducts(): void {
    this.isLoading = true;

    // Intentar cargar productos desde la API
    this.productService.getProducts().subscribe({
      next: (data) => {
        this.productos = data;
        this.filteredProductos = this.productos;
        this.isLoading = false;
      },
      error: (err) => {
        console.error("Error loading products from API:", err);

        // Si falla, cargar desde localStorage como fallback
        this.productos = this.getProductsFromLocalStorage();
        this.filteredProductos = this.productos;
        this.isLoading = false;
      },
    });
  }

  getProductsFromLocalStorage(): any[] {
    const products = localStorage.getItem("products");
    return products ? JSON.parse(products) : [];
  }

  addToCart(product: any): void {
    console.log('Añadiendo al carrito:', product);
    this.cartService.addToCart(product);
    this.showNotification('Producto añadido al carrito');
    setTimeout(() => {
      this.router.navigate(['/cart']);
    }, 500); // Esperar 500 ms antes de redirigir
  }

  showNotification(message: string): void {
    this.notificationMessage = message;
    setTimeout(() => {
      this.notificationMessage = null;
    }, 3000); // La notificación desaparecerá después de 3 segundos
  }

  editProduct(productId: number): void {
    if (this.isAdmin) {
      this.router.navigate(["/formulario", productId]);
    } else {
      alert("No tienes permisos para editar productos.");
    }
  }

  deleteProduct(productId: number): void {
    if (confirm("¿Estás seguro de que deseas eliminar este producto?")) {
      this.productService.deleteProduct(productId).subscribe({
        next: () => {
          this.loadProducts(); // Recargar productos después de eliminar
        },
        error: (err) => {
          console.error("Error deleting product:", err);
        },
      });
    }
  }

  getFullImageUrl(imagePath: string): string {
    const baseUrl = 'http://localhost:3000'; // Cambia esto por el dominio de tu servidor
    return `${baseUrl}/uploads/${imagePath.replace(/^\/uploads\//, '')}`;
  }
}
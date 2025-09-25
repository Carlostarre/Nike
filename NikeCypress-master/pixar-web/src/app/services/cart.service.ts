import { Injectable } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { BehaviorSubject, Observable } from "rxjs";
import { environment } from "../environments/environment";
import { AuthService } from "./auth.service";

interface CartItem {
  productId: number;
  name: string;
  price: number;
  image: string;
  quantity: number;
}

@Injectable({
  providedIn: "root",
})
export class CartService {
  private apiUrl = environment.apiUrl;
  private cartItems = new BehaviorSubject<CartItem[]>([]);
  public cartItems$ = this.cartItems.asObservable();

  constructor(private http: HttpClient, private authService: AuthService) {
    this.loadCartFromStorage();

    if (this.authService.isLoggedIn()) {
      this.getCartFromServer().subscribe({
        next: (items) => {
          this.cartItems.next(items);
          this.saveCartToStorage(items);
        },
        error: (error) => console.error("Error fetching cart:", error),
      });
    }
  }

  getCartFromServer(): Observable<CartItem[]> {
    return this.http.get<CartItem[]>(`${this.apiUrl}/cart`);
  }

  addToCart(product: any, quantity = 1): void {
    const currentItems = this.cartItems.value;
    const existingItemIndex = currentItems.findIndex((item) => item.productId === product.id);

    let updatedItems: CartItem[];

    if (existingItemIndex !== -1) {
      updatedItems = [...currentItems];
      updatedItems[existingItemIndex].quantity += quantity;
    } else {
      const newItem: CartItem = {
        productId: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        quantity: quantity,
      };
      updatedItems = [...currentItems, newItem];
    }

    this.cartItems.next(updatedItems);
    this.saveCartToStorage(updatedItems);

    if (this.authService.isLoggedIn()) {
      this.syncCartWithServer(updatedItems).subscribe();
    }
  }

  removeFromCart(productId: number): void {
    const updatedItems = this.cartItems.value.filter((item) => item.productId !== productId);
    this.cartItems.next(updatedItems);
    this.saveCartToStorage(updatedItems);

    if (this.authService.isLoggedIn()) {
      this.syncCartWithServer(updatedItems).subscribe();
    }
  }

  updateQuantity(productId: number, quantity: number): void {
    if (quantity <= 0) {
      this.removeFromCart(productId);
      return;
    }

    const updatedItems = this.cartItems.value.map((item) => {
      if (item.productId === productId) {
        return { ...item, quantity };
      }
      return item;
    });

    this.cartItems.next(updatedItems);
    this.saveCartToStorage(updatedItems);

    if (this.authService.isLoggedIn()) {
      this.syncCartWithServer(updatedItems).subscribe();
    }
  }

  clearCart(): void {
    this.cartItems.next([]);
    localStorage.removeItem("cart_items");

    if (this.authService.isLoggedIn()) {
      this.http.delete(`${this.apiUrl}/cart`).subscribe();
    }
  }

  getCartTotal(): number {
    return this.cartItems.value.reduce((total, item) => {
      return total + item.price * item.quantity;
    }, 0);
  }

  getCartCount(): number {
    return this.cartItems.value.reduce((count, item) => {
      return count + item.quantity;
    }, 0);
  }

  private syncCartWithServer(items: CartItem[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/cart/sync`, { items });
  }

  private saveCartToStorage(items: CartItem[]): void {
    localStorage.setItem("cart_items", JSON.stringify(items));
  }

  private loadCartFromStorage(): void {
    const storedCart = localStorage.getItem("cart_items");
    if (storedCart) {
      this.cartItems.next(JSON.parse(storedCart));
    }
  }
}
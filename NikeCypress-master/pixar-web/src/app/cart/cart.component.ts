import { Component, type OnInit } from "@angular/core"
import { CommonModule } from "@angular/common"
import { RouterLink } from "@angular/router"
import { CartService } from "../services/cart.service"
import { AuthService } from "../services/auth.service"
import { Router } from "@angular/router"

@Component({
  selector: "app-cart",
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: "./cart.component.html",
  styleUrls: ["./cart.component.css"],
})
export class CartComponent implements OnInit {
  cartItems: any[] = []
  cartTotal = 0

  constructor(
    private cartService: CartService,
    private authService: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.cartService.cartItems$.subscribe((items) => {
      this.cartItems = items
      this.cartTotal = this.cartService.getCartTotal()
    })
  }

  updateQuantity(productId: number, newQuantity: number): void {
    this.cartService.updateQuantity(productId, newQuantity)
  }

  removeItem(productId: number): void {
    this.cartService.removeFromCart(productId)
  }

  checkout(): void {
    if (!this.authService.isLoggedIn()) {
      this.router.navigate(["/login"], {
        queryParams: { returnUrl: "/checkout" },
      })
      return
    }

    this.router.navigate(["/checkout"])
  }
}


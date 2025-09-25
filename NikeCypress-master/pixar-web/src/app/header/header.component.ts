import { Component, type OnInit } from "@angular/core"
import { FormsModule } from "@angular/forms"
import { CommonModule } from "@angular/common"
import { RouterLink, RouterLinkActive } from "@angular/router"
import { SearchService } from "../services/search.service"
import { AuthService } from "../services/auth.service"
import { CartService } from "../services/cart.service"

@Component({
  selector: "app-header",
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  templateUrl: "./header.component.html",
  styleUrls: ["./header.component.css"],
})
export class HeaderComponent implements OnInit {
  searchText = ""
  isLoggedIn = false
  isAdmin = false
  cartCount = 0
  user: any = null

  constructor(
    private searchService: SearchService,
    private authService: AuthService,
    private cartService: CartService,
  ) {}

  ngOnInit(): void {
    // Suscribirse al estado de autenticación
    this.authService.currentUser$.subscribe((user) => {
      this.isLoggedIn = !!user
      this.isAdmin = user?.isAdmin || false
      this.user = user
    })

    // Suscribirse al carrito para mostrar la cantidad
    this.cartService.cartItems$.subscribe(() => {
      this.cartCount = this.cartService.getCartCount()
    })
  }

  onSearch(query: string) {
    this.searchService.setSearchQuery(query)
  }

  logout(): void {
    this.authService.logout()
  }
}


import { Component, type OnInit } from "@angular/core"
import { CommonModule } from "@angular/common"
import { FormBuilder, type FormGroup, Validators, ReactiveFormsModule } from "@angular/forms"
import { Router } from "@angular/router"
import { CartService } from "../services/cart.service"
import { OrderService } from "../services/order.service"

@Component({
  selector: "app-checkout",
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: "./checkout.component.html",
  styleUrls: ["./checkout.component.css"],
})
export class CheckoutComponent implements OnInit {
  checkoutForm: FormGroup
  cartItems: any[] = []
  cartTotal = 0
  isSubmitting = false

  constructor(
    private fb: FormBuilder,
    private cartService: CartService,
    private orderService: OrderService,
    private router: Router,
  ) {
    this.checkoutForm = this.fb.group({
      name: ["", Validators.required],
      email: ["", [Validators.required, Validators.email]],
      phone: ["", Validators.required],
      address: this.fb.group({
        street: ["", Validators.required],
        city: ["", Validators.required],
        state: ["", Validators.required],
        zipCode: ["", Validators.required],
        country: ["España", Validators.required],
      }),
      paymentMethod: ["card", Validators.required],
    })
  }

  ngOnInit(): void {
    this.cartService.cartItems$.subscribe((items) => {
      this.cartItems = items
      this.cartTotal = this.cartService.getCartTotal()

      if (this.cartItems.length === 0) {
        this.router.navigate(["/cart"])
      }
    })
  }

  onSubmit(): void {
    if (this.checkoutForm.valid && this.cartItems.length > 0) {
      this.isSubmitting = true

      const orderData = {
        items: this.cartItems,
        total: this.cartTotal,
        shippingAddress: this.checkoutForm.value.address,
      }

      this.orderService.createOrder(orderData).subscribe({
        next: (response) => {
          this.cartService.clearCart()
          this.router.navigate(["/orders"], {
            queryParams: { success: "true", orderId: response.id },
          })
        },
        error: (error) => {
          console.error("Error creating order:", error)
          this.isSubmitting = false
        },
      })
    }
  }
}


import { Component, type OnInit } from "@angular/core"
import { CommonModule } from "@angular/common"
import { RouterModule } from "@angular/router"
import { ProductService } from "../services/product.service"
import { OrderService } from "../services/order.service"
import { FormBuilder, FormGroup, Validators, FormsModule, ReactiveFormsModule } from "@angular/forms"
import { Router } from "@angular/router"

@Component({
  selector: "app-admin",
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule],
  templateUrl: "./admin.component.html",
  styleUrls: ["./admin.component.css"],
})
export class AdminComponent implements OnInit {
  activeTab = "dashboard"
  productCount = 0
  orderCount = 0
  recentOrders: any[] = []
  productForm: FormGroup
  isAddProductModalOpen = false
  newProduct: any = {}

  constructor(
    private productService: ProductService,
    private orderService: OrderService,
    private fb: FormBuilder,
    private router: Router,
  ) {
    this.productForm = this.fb.group({
      nombreProducto: ["", Validators.required],
      precioProducto: ["", Validators.required],
      descripcionProducto: ["", Validators.required],
      imagenProducto: ["", Validators.required],
      categoriaProducto: ["", Validators.required],
      stockProducto: ["", Validators.required],
    })
  }

  ngOnInit(): void {
    this.loadDashboardData()
  }

  setActiveTab(tab: string): void {
    this.activeTab = tab
  }

  private loadDashboardData(): void {
    this.productService.getProducts().subscribe((products) => {
      this.productCount = products.length
    })

    this.orderService.getOrders().subscribe((orders) => {
      this.orderCount = orders.length
      this.recentOrders = orders.slice(0, 5)
    })
  }

  navigateToFormulario(): void {
    this.router.navigate(["/formulario"])
  }

  addProduct(): void {
    console.log("Producto agregado:", this.newProduct)
  }
}


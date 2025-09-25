import { Component, type OnInit } from "@angular/core"
import { CommonModule } from "@angular/common"
import { RouterLink, ActivatedRoute } from "@angular/router";
import { OrderService } from "../services/order.service"

@Component({
  selector: "app-orders",
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: "./orders.component.html",
  styleUrls: ["./orders.component.css"],
})
export class OrdersComponent implements OnInit {
  orders: any[] = []
  isLoading = true
  error = ""
  successMessage = ""

  constructor(
    private orderService: OrderService,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    // Verificar si hay un mensaje de éxito en los parámetros de la URL
    this.route.queryParams.subscribe((params) => {
      if (params["success"] === "true") {
        this.successMessage = `¡Pedido realizado con éxito! Tu número de pedido es: ${params["orderId"]}`
      }
    })

    this.loadOrders()
  }

  loadOrders(): void {
    this.isLoading = true

    this.orderService.getUserOrders().subscribe({
      next: (data) => {
        this.orders = data
        this.isLoading = false
      },
      error: (err) => {
        this.error = "Error al cargar los pedidos"
        this.isLoading = false
        console.error("Error loading orders:", err)
      },
    })
  }

  getStatusClass(status: string): string {
    switch (status.toLowerCase()) {
      case "completed":
        return "status-completed"
      case "processing":
        return "status-processing"
      case "pending":
        return "status-pending"
      case "cancelled":
        return "status-cancelled"
      default:
        return ""
    }
  }
}


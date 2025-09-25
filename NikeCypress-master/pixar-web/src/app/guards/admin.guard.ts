import { CanActivateFn, Router } from "@angular/router"
import { AuthService } from "../services/auth.service"
import { inject } from "@angular/core"

export const AdminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService)
  const router = inject(Router)

  if (authService.isLoggedIn() && authService.isAdmin()) {
    return true
  }

  router.navigate(["/forbidden"])
  return false
}


import { CanActivateFn, Router } from "@angular/router"
import { AuthService } from "../services/auth.service"
import { inject } from "@angular/core"

export const AuthGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService)
  const router = inject(Router)

  if (authService.isLoggedIn()) {
    // Check if the route requires admin access
    if (route.data["requiresAdmin"] && !authService.isAdmin()) {
      router.navigate(["/forbidden"])
      return false
    }
    return true
  }

  // Redirect to login page with return url
  router.navigate(["/login"], { queryParams: { returnUrl: state.url } })
  return false
}


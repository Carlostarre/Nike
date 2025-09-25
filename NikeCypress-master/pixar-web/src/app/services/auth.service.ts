import { Injectable } from "@angular/core"
import { HttpClient } from "@angular/common/http"
import { BehaviorSubject, type Observable, tap } from "rxjs"
import { environment } from "../environments/environment"

interface AuthResponse {
  token: string
  user: {
    id: number
    name: string
    email: string
    isAdmin: boolean
  }
}

@Injectable({
  providedIn: "root",
})
export class AuthService {
  private apiUrl = environment.apiUrl
  private tokenKey = "auth_token"
  private userKey = "user_data"

  private currentUserSubject = new BehaviorSubject<any>(this.getUserFromStorage())
  public currentUser$ = this.currentUserSubject.asObservable()

  constructor(private http: HttpClient) {}

  login(email: string, password: string): Observable<any> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/login`, { email, password }).pipe(
      tap((response) => {
        this.setSession(response)
      }),
    )
  }

  register(name: string, email: string, password: string): Observable<any> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/register`, {
      name,
      email,
      password,
    })
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey)
    localStorage.removeItem(this.userKey)
    this.currentUserSubject.next(null)
  }

  isLoggedIn(): boolean {
    return !!this.getToken()
  }

  isAdmin(): boolean {
    const user = this.getUserFromStorage()
    return user ? user.isAdmin : false
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey)
  }

  private setSession(authResult: AuthResponse): void {
    localStorage.setItem(this.tokenKey, authResult.token)
    localStorage.setItem(this.userKey, JSON.stringify(authResult.user))
    this.currentUserSubject.next(authResult.user)
  }

  private getUserFromStorage(): any {
    const userData = localStorage.getItem(this.userKey)
    return userData ? JSON.parse(userData) : null
  }
}


import { Injectable } from "@angular/core"
import { HttpClient } from "@angular/common/http"
import type { Observable } from "rxjs"
import { environment } from "../environments/environment"

@Injectable({
  providedIn: "root",
})
export class ProductService {
  private apiUrl = environment.apiUrl

  constructor(private http: HttpClient) {}

  getProducts(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/products`)
  }

  getProductById(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/products/${id}`)
  }

  createProduct(productData: FormData): Observable<any> {
    const token = localStorage.getItem('token')
    const headers = { Authorization: `Bearer ${token}` }
    return this.http.post<any>(`${this.apiUrl}/products`, productData, { headers })
  }

  updateProduct(id: number, productData: FormData): Observable<any> {
    const token = localStorage.getItem('token')
    const headers = { Authorization: `Bearer ${token}` }
    return this.http.put<any>(`${this.apiUrl}/products/${id}`, productData, { headers })
  }

  deleteProduct(id: number): Observable<any> {
    const token = localStorage.getItem('token')
    const headers = { Authorization: `Bearer ${token}` }
    return this.http.delete<any>(`${this.apiUrl}/products/${id}`, { headers })
  }
}

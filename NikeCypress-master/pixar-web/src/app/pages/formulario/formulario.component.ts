import { Component, OnInit } from "@angular/core";
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from "@angular/forms";
import { CommonModule } from "@angular/common";
import { ProductService } from "../../services/product.service";
import { Router, ActivatedRoute } from "@angular/router";

@Component({
  selector: "app-formulario",
  templateUrl: "./formulario.component.html",
  styleUrls: ["./formulario.component.css"],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
})
export class FormularioComponent implements OnInit {
  formulario!: FormGroup;
  selectedImage: File | null = null;
  imagePreview: string | ArrayBuffer | null = null;
  isSubmitting = false;
  errorMessage = "";
  productId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.formulario = this.fb.group({
      serialNumber: ["", Validators.required],
      name: ["", [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
      price: [0, [Validators.required, Validators.min(0)]],
      description: ["", [Validators.required, Validators.maxLength(200)]],
      category: ["", Validators.required],
      available: [false],
    });

    this.route.params.subscribe(params => {
      if (params['id']) {
        this.productId = +params['id'];
        this.loadProduct(this.productId);
      }
    });
  }

  loadProduct(id: number) {
    this.productService.getProductById(id).subscribe({
      next: (product) => {
        this.formulario.patchValue(product);
        if (product.image) {
          this.imagePreview = this.getFullImageUrl(product.image);
        }
      },
      error: (error) => {
        console.error('Error loading product:', error);
        this.errorMessage = 'Error loading product';
      }
    });
  }

  onSubmit() {
    if (this.formulario.invalid) return;

    this.isSubmitting = true;
    this.errorMessage = "";

    const formData = new FormData();
    formData.append('serialNumber', this.formulario.get('serialNumber')?.value);
    formData.append('name', this.formulario.get('name')?.value);
    formData.append('price', this.formulario.get('price')?.value.toString());
    formData.append('description', this.formulario.get('description')?.value);
    formData.append('category', this.formulario.get('category')?.value);
    formData.append('stock', '10'); // valor por defecto
    formData.append('available', this.formulario.get('available')?.value ? 'true' : 'false');

    if (this.selectedImage) {
      formData.append('image', this.selectedImage);
    }

    // Log para depuración
    for (let pair of formData.entries()) {
      console.log(pair[0], pair[1]);
    }

    if (this.productId) {
      this.productService.updateProduct(this.productId, formData).subscribe({
        next: (response) => {
          console.log('Producto actualizado con éxito:', response);
          this.isSubmitting = false;
          alert('Producto actualizado correctamente');
          this.router.navigate(['/productos']);
        },
        error: (error) => {
          console.error('Error al actualizar producto:', error);
          this.isSubmitting = false;
          this.errorMessage = error.error?.message || 'Error al actualizar el producto';
        }
      });
    } else {
      this.productService.createProduct(formData).subscribe({
        next: (response) => {
          console.log('Producto agregado con éxito:', response);
          this.isSubmitting = false;
          alert('Producto agregado correctamente');
          this.router.navigate(['/productos']);
        },
        error: (error) => {
          console.error('Error al agregar producto:', error);
          this.isSubmitting = false;
          this.errorMessage = error.error?.message || 'Error al agregar el producto';
        }
      });
    }
  }

  onImageChange(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedImage = input.files[0];

      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview = reader.result;
      };
      reader.readAsDataURL(this.selectedImage);
    }
  }

  checkSerialNumber() {
    const serialNumber = this.formulario.get("serialNumber")?.value;
    const products = this.getProductsFromLocalStorage();
    const existingProduct = products.find((p) => p.serialNumber === serialNumber);

    if (existingProduct) {
      this.formulario.patchValue(existingProduct);
      this.imagePreview = existingProduct.image;
    }
  }

  getFullImageUrl(imagePath: string): string {
    const baseUrl = 'http://localhost:3000';
    return `${baseUrl}/uploads/${imagePath.replace(/^\/uploads\//, '')}`;
  }

  private getProductsFromLocalStorage(): any[] {
    const products = localStorage.getItem('products');
    return products ? JSON.parse(products) : [];
  }
}

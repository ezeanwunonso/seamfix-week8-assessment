import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, FormArray, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { StateService } from '../../services/state.service';
import { Product } from '../../models/product.models';

@Component({
  selector: 'app-product-form',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.scss'
})
export class ProductFormComponent implements OnInit {
  productForm!: FormGroup;
  successMessage: string = '';
  errorMessage: string = '';
  isSubmitting: boolean = false;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private stateService: StateService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  initializeForm(): void {
    this.productForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: ['', [Validators.required, Validators.minLength(10)]],
      price: ['', [Validators.required, Validators.min(50)]],
      category: ['', Validators.required],
      imageUrl: ['', [Validators.required, Validators.pattern(/^https?:\/\/.+/)]],
      inStock: [true],
      rating: [0, [Validators.min(0), Validators.max(5)]],
      properties: this.fb.array([this.createPropertyFormGroup()])
    });
  }

  createPropertyFormGroup(): FormGroup {
    return this.fb.group({
      color: ['', Validators.required],
      weight: ['', Validators.required]
    });
  }

  get properties(): FormArray {
    return this.productForm.get('properties') as FormArray;
  }

  addProperty(): void {
    this.properties.push(this.createPropertyFormGroup());
  }

  removeProperty(index: number): void {
    if (this.properties.length > 1) {
      this.properties.removeAt(index);
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.productForm.get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  isPropertyFieldInvalid(index: number, fieldName: string): boolean {
    const field = this.properties.at(index).get(fieldName);
    return !!(field && field.invalid && field.touched);
  }

  getFieldError(fieldName: string): string {
    const field = this.productForm.get(fieldName);
    if (field?.hasError('required')) return `${fieldName} is required`;
    if (field?.hasError('minlength')) {
      const minLength = field.errors?.['minlength'].requiredLength;
      return `${fieldName} must be at least ${minLength} characters`;
    }
    if (field?.hasError('min')) {
      const min = field.errors?.['min'].min;
      return `${fieldName} must be at least ${min}`;
    }
    if (field?.hasError('max')) {
      const max = field.errors?.['max'].max;
      return `${fieldName} cannot exceed ${max}`;
    }
    if (field?.hasError('pattern')) return `${fieldName} must be a valid URL`;
    return '';
  }

  onSubmit(): void {
    if (this.productForm.valid) {
      this.isSubmitting = true;
      this.errorMessage = '';
      this.successMessage = '';

      const formValue = this.productForm.value;
      
      const newProduct: Omit<Product, 'id'> = {
        name: formValue.name,
        description: formValue.description,
        price: formValue.price,
        category: formValue.category,
        imageUrl: formValue.imageUrl,
        inStock: formValue.inStock,
        rating: formValue.rating,
        properties: formValue.properties
      };

      this.productService.createProduct(newProduct as Product).subscribe({
        next: (response) => {
          this.isSubmitting = false;
          this.successMessage = 'Product created successfully!';
          
          this.stateService.addProduct(response);
          
          this.productForm.reset({
            inStock: true,
            rating: 0
          });
          
          while (this.properties.length > 1) {
            this.properties.removeAt(1);
          }
          this.properties.at(0).reset();

          setTimeout(() => {
            this.router.navigate(['/products']);
          }, 2000);
        },
        error: (err) => {
          this.isSubmitting = false;
          this.errorMessage = err;
          this.successMessage = '';
        }
      });
    } else {
      Object.keys(this.productForm.controls).forEach(key => {
        this.productForm.get(key)?.markAsTouched();
      });
      
      this.properties.controls.forEach(control => {
        Object.keys(control.value).forEach(key => {
          control.get(key)?.markAsTouched();
        });
      });
    }
  }

  onCancel(): void {
    this.router.navigate(['/products']);
  }
}
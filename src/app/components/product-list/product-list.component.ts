import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { StateService } from '../../services/state.service';
import { Product } from '../../models/product.models';
import { Subject, takeUntil, Observable } from 'rxjs';

@Component({
  selector: 'app-product-list',
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss'
})
export class ProductListComponent implements OnInit, OnDestroy {
  products$!: Observable<Product[]>;
  loading$!: Observable<boolean>;
  error$!: Observable<string | null>;
  
  filteredProducts: Product[] = [];
  searchTerm: string = '';
  private destroy$ = new Subject<void>();

  constructor(
    private productService: ProductService,
    public stateService: StateService
  ) {}

  ngOnInit(): void {
    this.products$ = this.stateService.getProducts();
    this.loading$ = this.stateService.getLoading();
    this.error$ = this.stateService.getError();

    this.loadProducts();

    this.products$.pipe(takeUntil(this.destroy$)).subscribe(products => {
      this.filteredProducts = products;
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProducts(): void {
    this.stateService.setLoading(true);
    this.stateService.setError(null);

    this.productService.getAllProducts()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.stateService.setProducts(data);
          this.stateService.setLoading(false);
        },
        error: (err) => {
          this.stateService.setError(err);
          this.stateService.setLoading(false);
        }
      });
  }

  onSearch(): void {
    this.products$.pipe(takeUntil(this.destroy$)).subscribe(products => {
      if (this.searchTerm === '') {
        this.filteredProducts = [...products];
      } else {
        this.filteredProducts = products.filter(product =>
          product.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
          product.description.toLowerCase().includes(this.searchTerm.toLowerCase())
        );
      }
    });
  }

  onProductSelect(product: Product, event: Event): void {
    event.stopPropagation();
    event.preventDefault();
    
    if (this.isSelected(product.id)) {
      this.stateService.removeFromCart(product.id);
    } else {
      this.stateService.addToCart(product.id);
    }
  }

  isSelected(productId: number): boolean {
    return this.stateService.isInCart(productId);
  }
}
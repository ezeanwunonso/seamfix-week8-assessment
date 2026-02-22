import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService } from '../services/product.service';
import { SearchService } from '../services/search.service.ts.service';
import { Product } from '../models/product.models';
import { Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-product-list',
  imports: [CommonModule, RouterLink],
  templateUrl: './products-card.component.html',
  styleUrl: './products-card.component.scss'
})
export class ProductListComponent implements OnInit, OnDestroy {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  searchTerm: string = '';
  loading: boolean = true;
  private destroy$ = new Subject<void>();

  constructor(
    public productService: ProductService,
    private searchService: SearchService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.subscribeToSearch();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadProducts(): void {
    this.productService.getAllProducts()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.products = data;
          this.filteredProducts = data;
          this.loading = false;
        },
        error: (err) => {
          console.error('Error fetching products:', err);
          this.loading = false;
        }
      });
  }

  subscribeToSearch(): void {
    this.searchService.searchTerm$
      .pipe(takeUntil(this.destroy$))
      .subscribe(term => {
        this.searchTerm = term;
        this.filterProducts(term);
      });
  }

  filterProducts(term: string): void {
    if (!term || term.trim() === '') {
      this.filteredProducts = [...this.products];
    } else {
      const searchLower = term.toLowerCase();
      this.filteredProducts = this.products.filter(product =>
        product.name.toLowerCase().includes(searchLower) ||
        product.description.toLowerCase().includes(searchLower)
      );
    }
  }

  onProductSelect(product: Product, event: Event): void {
    
    event.stopPropagation();
    event.preventDefault();
    
    if (this.isSelected(product.id)) {
      this.productService.removeFromCart(product.id);
    } else {
      this.productService.addToCart(product.id);
    }
  }

  isSelected(productId: number): boolean {
    return this.productService.isInCart(productId);
  }
}
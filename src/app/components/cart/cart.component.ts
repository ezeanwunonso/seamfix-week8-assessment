import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { StateService } from '../../services/state.service';
import { Product } from '../../models/product.models';
import { forkJoin, Subject, takeUntil, of, Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Component({
  selector: 'app-cart',
  imports: [CommonModule, RouterLink],
  templateUrl: './cart.component.html',
  styleUrl: './cart.component.scss'
})
export class CartComponent implements OnInit, OnDestroy {
  cartProducts: Product[] = [];
  loading$!: Observable<boolean>;
  error: string | null = null;
  private destroy$ = new Subject<void>();

  constructor(
    private productService: ProductService,
    private stateService: StateService
  ) {}

  ngOnInit(): void {
    this.loading$ = this.stateService.getLoading();
    this.loadCart();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadCart(): void {
    this.stateService.setLoading(true);
    this.error = null;
    
    const cartIds = this.stateService.getCurrentCart();

    if (cartIds.length === 0) {
      this.stateService.setLoading(false);
      return;
    }

    const requests = cartIds.map(id => 
      this.productService.getProductById(id).pipe(
        catchError(error => {
          console.warn(`Product ${id} not found, removing from cart`);
          this.stateService.removeFromCart(id);
          return of(null);
        })
      )
    );

    forkJoin(requests)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (products) => {
          this.cartProducts = products.filter(p => p !== null) as Product[];
          this.stateService.setLoading(false);
          
          if (this.cartProducts.length === 0) {
            console.log('All cart items were invalid and have been removed');
          }
        },
        error: (err) => {
          this.error = err;
          this.stateService.setLoading(false);
        }
      });
  }

  removeFromCart(productId: number): void {
    this.stateService.removeFromCart(productId);
    this.cartProducts = this.cartProducts.filter(p => p.id !== productId);
  }

  getTotalPrice(): number {
    return this.cartProducts.reduce((sum, product) => sum + product.price, 0);
  }
}
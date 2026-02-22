import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ProductService } from '../../services/product.service';
import { StateService } from '../../services/state.service';
import { Product } from '../../models/product.models';
import { Subject, takeUntil, Observable } from 'rxjs';

@Component({
  selector: 'app-product-detail',
  imports: [CommonModule, RouterLink],
  templateUrl: './product-detail.component.html',
  styleUrl: './product-detail.component.scss'
})
export class ProductDetailComponent implements OnInit, OnDestroy {
  product: Product | null = null;
  category: string = '';
  isInCart: boolean = false;
  loading$!: Observable<boolean>;
  error: string | null = null;
  private destroy$ = new Subject<void>();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private productService: ProductService,
    private stateService: StateService
  ) {}

  ngOnInit(): void {
    this.loading$ = this.stateService.getLoading();
    
    const idParam = this.route.snapshot.paramMap.get('id');
    
    if (!idParam) {
      this.router.navigate(['/not-found']);
      return;
    }

    const id = Number(idParam);

    this.route.queryParams
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        this.category = params['category'] || 'Unknown';
      });

    this.stateService.setLoading(true);
    this.error = null;

    this.productService.getProductById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.product = data;
          this.isInCart = this.stateService.isInCart(id);
          this.stateService.setLoading(false);
        },
        error: (err) => {
          this.error = err;
          this.stateService.setLoading(false);
          setTimeout(() => {
            this.router.navigate(['/not-found']);
          }, 2000);
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  addToCart(): void {
    if (this.product) {
      this.stateService.addToCart(this.product.id);
      this.isInCart = true;
    }
  }

  removeFromCart(): void {
    if (this.product) {
      this.stateService.removeFromCart(this.product.id);
      this.isInCart = false;
    }
  }

  goBack(): void {
    this.router.navigate(['/products']);
  }
}
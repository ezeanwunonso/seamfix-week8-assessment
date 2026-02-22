import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Product } from '../models/product.models';

export interface AppState {
  products: Product[];
  cart: number[];
  loading: boolean;
  error: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class StateService {
  private initialState: AppState = {
    products: [],
    cart: this.loadCartFromStorage(),
    loading: false,
    error: null
  };

  private state$ = new BehaviorSubject<AppState>(this.initialState);

  constructor() { }

  private loadCartFromStorage(): number[] {
    const cart = localStorage.getItem('cart');
    return cart ? JSON.parse(cart) : [];
  }

  private saveCartToStorage(cart: number[]): void {
    localStorage.setItem('cart', JSON.stringify(cart));
  }

  getState(): Observable<AppState> {
    return this.state$.asObservable();
  }

  getProducts(): Observable<Product[]> {
    return this.state$.pipe(map(state => state.products));
  }

  getCart(): Observable<number[]> {
    return this.state$.pipe(map(state => state.cart));
  }

  getLoading(): Observable<boolean> {
    return this.state$.pipe(map(state => state.loading));
  }

  getError(): Observable<string | null> {
    return this.state$.pipe(map(state => state.error));
  }

  getCartCount(): Observable<number> {
    return this.state$.pipe(map(state => state.cart.length));
  }

  setProducts(products: Product[]): void {
    this.state$.next({
      ...this.state$.value,
      products: [...products]
    });
  }

  addProduct(product: Product): void {
    this.state$.next({
      ...this.state$.value,
      products: [...this.state$.value.products, product]
    });
  }

  setLoading(loading: boolean): void {
    this.state$.next({
      ...this.state$.value,
      loading
    });
  }

  setError(error: string | null): void {
    this.state$.next({
      ...this.state$.value,
      error
    });
  }

  addToCart(productId: number): void {
    const currentCart = this.state$.value.cart;
    if (!currentCart.includes(productId)) {
      const newCart = [...currentCart, productId];
      this.state$.next({
        ...this.state$.value,
        cart: newCart
      });
      this.saveCartToStorage(newCart);
    }
  }

  removeFromCart(productId: number): void {
    const newCart = this.state$.value.cart.filter(id => id !== productId);
    this.state$.next({
      ...this.state$.value,
      cart: newCart
    });
    this.saveCartToStorage(newCart);
  }

  clearCart(): void {
    this.state$.next({
      ...this.state$.value,
      cart: []
    });
    localStorage.removeItem('cart');
  }

  isInCart(productId: number): boolean {
    return this.state$.value.cart.includes(productId);
  }

  getCurrentCart(): number[] {
    return this.state$.value.cart;
  }
}
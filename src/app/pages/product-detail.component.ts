import { Component, OnInit } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Product } from '../models';
import { StoreService } from '../store.service';

@Component({
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  template: `
    <a routerLink="/" class="btn btn-link px-0 mb-3">← Volver al catálogo</a>
    @if (loading) { <p class="py-5">Cargando producto...</p> }
    @else if (!product) {
      <div class="empty-state"><div>🔎</div><h3>Producto no encontrado</h3><p>El artículo solicitado no está disponible.</p><a routerLink="/" class="btn btn-primary">Ir al catálogo</a></div>
    } @else {
      <section class="product-detail panel">
        <div class="product-detail-photo">
          <img [src]="product.image" [alt]="product.name" (error)="imageFailed($event)">
          <span>{{ product.emoji }}</span>
        </div>
        <div class="product-detail-info">
          <span class="category-tag">{{ product.category }}</span>
          <h1>{{ product.name }}</h1>
          <p>{{ product.description }}</p>
          <div class="detail-price">{{ product.price | currency:'BOB':' Bs ':'1.2-2' }}</div>
          <p class="detail-stock" [class.low-stock]="product.stock <= 3">{{ product.stock }} unidades disponibles</p>
          <button class="btn btn-primary btn-lg" [disabled]="product.stock === 0" (click)="addToOrder()">Agregar a mi compra</button>
          @if (notice) { <div class="alert alert-success mt-3">{{ notice }}</div> }
        </div>
      </section>
    }
  `
})
export class ProductDetailComponent implements OnInit {
  product?: Product;
  loading = true;
  notice = '';
  constructor(private route: ActivatedRoute, private store: StoreService) {}
  async ngOnInit(): Promise<void> {
    await this.store.initialize();
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (Number.isInteger(id) && id > 0) this.product = await this.store.getProduct(id);
    this.loading = false;
  }
  imageFailed(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
    const fallback = img.nextElementSibling as HTMLElement | null;
    if (fallback) fallback.style.display = 'grid';
  }
  addToOrder(): void {
    if (!this.product || this.product.stock < 1) return;
    sessionStorage.setItem('tecnostore-selected-product', String(this.product.id));
    this.notice = 'Producto agregado. Continúa en Nueva compra para completar el pedido.';
  }
}

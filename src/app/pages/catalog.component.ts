import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ProductCardComponent } from '../components/product-card.component';
import { Product } from '../models';
import { StoreService } from '../store.service';
import { Router } from '@angular/router';

@Component({
  standalone: true,
  imports: [FormsModule, RouterLink, ProductCardComponent],
  template: `
    <section class="hero">
      <div><span class="eyebrow">TECNOLOGÍA PARA TU DÍA A DÍA</span><h1>Encuentra tu próximo<br><span>gran dispositivo.</span></h1><p>Explora equipos, accesorios y tecnología con precios en bolivianos.</p><a class="btn btn-light btn-lg" routerLink="/comprar" (click)="goBuy()">Realizar una compra <span>→</span></a></div>
      <div class="hero-art"><div class="hero-circle">⌁</div><div class="hero-device">💻</div><div class="floating-chip">⚡ Tecnología</div></div>
    </section>
    <section class="section-heading"><div><span class="eyebrow">NUESTRO CATÁLOGO</span><h2>Productos destacados</h2><p>Busca un artículo o filtra por categoría.</p></div><span class="count-pill">{{ filtered.length }} productos</span></section>
    <div class="filter-bar">
      <div class="search-box"><span>⌕</span><input class="form-control" [(ngModel)]="search" placeholder="Buscar producto..." aria-label="Buscar producto"></div>
      <select class="form-select category-select" [(ngModel)]="category" aria-label="Filtrar categoría">
        <option value="">Todas las categorías</option>
        @for (cat of categories; track cat) { <option [value]="cat">{{ cat }}</option> }
      </select>
    </div>
    @if (loading) { <div class="text-center py-5">Cargando catálogo...</div> }
    @else if (filtered.length === 0) { <div class="empty-state"><div>🔎</div><h3>No encontramos productos</h3><p>Prueba con otro nombre o categoría.</p></div> }
    @else {
      <div class="row g-4 product-grid">
        @for (product of filtered; track product.id) {
          <div class="col-12 col-sm-6 col-lg-3"><app-product-card [product]="product" (select)="addToOrder($event)" /></div>
        }
      </div>
    }
    @if (notice) { <div class="alert alert-success mt-4">{{ notice }}</div> }
  `
})
export class CatalogComponent implements OnInit {
  products: Product[] = [];
  search = '';
  category = '';
  loading = true;
  notice = '';
  categories: string[] = [];
  constructor(private store: StoreService, private router: Router) {}
  async ngOnInit(): Promise<void> {
    await this.store.initialize();
    this.products = await this.store.getProducts();
    this.categories = [...new Set(this.products.map(p => p.category))].sort();
    this.loading = false;
  }
  get filtered(): Product[] {
    const term = this.search.trim().toLowerCase();
    return this.products.filter(p => (!term || `${p.name} ${p.description}`.toLowerCase().includes(term)) && (!this.category || p.category === this.category));
  }
  addToOrder(product: Product): void {
    sessionStorage.setItem('tecnostore-selected-product', String(product.id));
    this.notice = `${product.name} seleccionado. Continúa en “Nueva compra” para completar el pedido.`;
    setTimeout(() => this.notice = '', 4500);
  }
  goBuy(): void { this.router.navigate(['/comprar']); }
}

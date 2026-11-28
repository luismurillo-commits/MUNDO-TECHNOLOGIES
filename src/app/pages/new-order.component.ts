import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { Router } from '@angular/router';
import { Product, OrderItem } from '../models';
import { StoreService } from '../store.service';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyPipe],
  template: `
    <section class="page-title"><span class="eyebrow">REGISTRO DE OPERACIÓN</span><h1>Nueva compra</h1><p>Completa tus datos y selecciona los artículos que deseas comprar.</p></section>
    @if (message) { <div class="alert alert-danger">{{ message }}</div> }
    <div class="row g-4">
      <div class="col-lg-7">
        <div class="panel">
          <h2 class="panel-title">1. Datos del cliente</h2>
          <form [formGroup]="form" (ngSubmit)="submit()">
            <div class="mb-3"><label class="form-label">Nombre completo *</label><input class="form-control" formControlName="customerName" placeholder="Ej. Juan Pérez">
              @if (form.controls.customerName.touched && form.controls.customerName.invalid) { <small class="field-error">Ingresa un nombre de al menos 3 caracteres.</small> }</div>
            <div class="mb-4"><label class="form-label">Correo electrónico *</label><input class="form-control" formControlName="customerEmail" placeholder="correo@ejemplo.com">
              @if (form.controls.customerEmail.touched && form.controls.customerEmail.invalid) { <small class="field-error">Ingresa un correo electrónico válido.</small> }</div>
            <h2 class="panel-title">2. Selecciona tus productos</h2>
            <div class="product-picker">
              @for (product of products; track product.id) {
                <div class="picker-row">
                  <div class="picker-image-wrap">
                    <img class="picker-image" [src]="product.image" [alt]="product.name" (error)="imageFailed($event)">
                    <span>{{ product.emoji }}</span>
                  </div>
                  <div class="picker-info"><strong>{{ product.name }}</strong><small>{{ product.price | currency:'BOB':' Bs ':'1.2-2' }} · Stock: {{ product.stock }}</small></div>
                  <input class="form-control quantity-input" type="number" min="0" [max]="product.stock" [value]="quantities[product.id] || 0" (input)="setQuantity(product.id, $any($event.target).value)" aria-label="Cantidad">
                </div>
              }
            </div>
            <button class="btn btn-primary btn-lg w-100 mt-4" type="submit">Registrar compra</button>
          </form>
        </div>
      </div>
      <div class="col-lg-5">
        <aside class="summary-panel">
          <span class="eyebrow">RESUMEN</span><h2>Tu pedido</h2>
          @if (selectedItems.length === 0) { <p class="muted">Aún no agregaste productos.</p> }
          @for (item of selectedItems; track item.productId) {
            <div class="summary-line"><span>{{ item.productName }} × {{ item.quantity }}</span><strong>{{ item.subtotal | currency:'BOB':' Bs ':'1.2-2' }}</strong></div>
          }
          <div class="summary-total"><span>Total</span><strong>{{ total | currency:'BOB':' Bs ':'1.2-2' }}</strong></div>
          <p class="summary-note">El inventario se actualizará al registrar la compra. Si cancelas el pedido, las unidades regresarán al stock.</p>
        </aside>
      </div>
    </div>
  `
})
export class NewOrderComponent implements OnInit {
  private fb = inject(FormBuilder);
  products: Product[] = [];
  quantities: Record<number, number> = {};
  message = '';
  form = this.fb.group({
    customerName: ['', [Validators.required, Validators.minLength(3)]],
    customerEmail: ['', [Validators.required, Validators.email]]
  });
  constructor(private store: StoreService, private router: Router) {}
  async ngOnInit(): Promise<void> {
    await this.store.initialize();
    this.products = await this.store.getProducts();
    const selected = Number(sessionStorage.getItem('tecnostore-selected-product'));
    if (selected) this.quantities[selected] = 1;
  }
  imageFailed(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
    const fallback = img.nextElementSibling as HTMLElement | null;
    if (fallback) fallback.style.display = 'grid';
  }

  setQuantity(id: number, value: string): void {
    const n = Math.max(0, Math.floor(Number(value) || 0));
    this.quantities[id] = n;
  }
  get selectedItems(): OrderItem[] {
    return this.products.filter(p => (this.quantities[p.id] || 0) > 0).map(p => {
      const quantity = this.quantities[p.id];
      return { productId: p.id, productName: p.name, quantity, unitPrice: p.price, subtotal: p.price * quantity, image: p.image };
    });
  }
  get total(): number { return this.selectedItems.reduce((sum, item) => sum + item.subtotal, 0); }
  async submit(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid) { this.message = 'Corrige los campos obligatorios antes de continuar.'; return; }
    if (this.selectedItems.length === 0) { this.message = 'Selecciona al menos un producto.'; return; }
    const current = await this.store.getProducts();
    for (const item of this.selectedItems) {
      const p = current.find(x => x.id === item.productId);
      if (!p || item.quantity > p.stock) { this.message = `Stock insuficiente para ${item.productName}. Disponible: ${p?.stock ?? 0}.`; return; }
    }
    for (const item of this.selectedItems) {
      const p = current.find(x => x.id === item.productId)!;
      p.stock -= item.quantity;
      await this.store.saveProduct(p);
    }
    const order = {
      customerName: this.form.value.customerName!,
      customerEmail: this.form.value.customerEmail!,
      createdAt: new Date().toISOString(),
      status: 'Confirmado' as const,
      items: this.selectedItems,
      total: this.total
    };
    const id = await this.store.saveOrder(order);
    sessionStorage.removeItem('tecnostore-selected-product');
    await this.router.navigate(['/pedidos', id]);
  }
}

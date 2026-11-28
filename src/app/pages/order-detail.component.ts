import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe, CurrencyPipe } from '@angular/common';
import { Order } from '../models';
import { StoreService } from '../store.service';

@Component({
  standalone: true,
  imports: [RouterLink, DatePipe, CurrencyPipe],
  template: `
    <section class="page-title"><span class="eyebrow">SEGUIMIENTO</span><h1>Detalle del pedido</h1><p>Información de la operación y actualización de su estado.</p></section>
    @if (loading) { <p class="py-5">Cargando pedido...</p> }
    @else if (!order) {
      <div class="empty-state"><div>⚠️</div><h3>Pedido no encontrado</h3><p>El identificador solicitado no existe o el pedido fue eliminado.</p><a routerLink="/historial" class="btn btn-primary">Volver al historial</a></div>
    } @else {
      <div class="detail-top"><div><span class="eyebrow">PEDIDO #{{ order.id }}</span><h2>{{ order.customerName }}</h2><p>{{ order.customerEmail }} · {{ order.createdAt | date:'dd/MM/yyyy, HH:mm' }}</p></div><span class="status-badge" [class.status-cancelled]="order.status === 'Cancelado'" [class.status-confirmed]="order.status === 'Confirmado'">{{ order.status }}</span></div>
      <div class="panel mt-4"><h3 class="panel-title">Artículos comprados</h3>
        @for (item of order.items; track item.productId) {
          <div class="detail-item"><div class="detail-product"><img [src]="item.image || '/assets/images/producto-generico.jpg'" [alt]="item.productName" (error)="imageFailed($event)"><span class="detail-image-fallback">▣</span><div><strong>{{ item.productName }}</strong><small>{{ item.quantity }} unidad(es) × {{ item.unitPrice | currency:'BOB':' Bs ':'1.2-2' }}</small></div></div><strong>{{ item.subtotal | currency:'BOB':' Bs ':'1.2-2' }}</strong></div>
        }
        <div class="summary-total"><span>Total del pedido</span><strong>{{ order.total | currency:'BOB':' Bs ':'1.2-2' }}</strong></div>
      </div>
      @if (order.status !== 'Cancelado') {
        <div class="action-panel mt-4"><div><strong>¿Deseas cancelar esta compra?</strong><p>La operación cambiará a Cancelado y las unidades volverán al inventario.</p></div><button class="btn btn-outline-danger" (click)="cancelOrder()" [disabled]="processing">Cancelar pedido</button></div>
      } @else { <div class="alert alert-secondary mt-4">Este pedido ya fue cancelado. El inventario fue restaurado.</div> }
      @if (message) { <div class="alert alert-success mt-3">{{ message }}</div> }
      <a routerLink="/historial" class="btn btn-link mt-3">← Volver al historial</a>
    }
  `
})
export class OrderDetailComponent implements OnInit {
  order?: Order;
  loading = true;
  processing = false;
  message = '';
  constructor(private route: ActivatedRoute, private store: StoreService) {}
  async ngOnInit(): Promise<void> {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (Number.isInteger(id) && id > 0) this.order = await this.store.getOrder(id);
    this.loading = false;
  }
  imageFailed(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
    const fallback = img.nextElementSibling as HTMLElement | null;
    if (fallback) fallback.style.display = 'grid';
  }
  async cancelOrder(): Promise<void> {
    if (!this.order || this.order.status === 'Cancelado' || this.processing) return;
    this.processing = true;
    for (const item of this.order.items) {
      const product = await this.store.getProduct(item.productId);
      if (product) { product.stock += item.quantity; await this.store.saveProduct(product); }
    }
    this.order.status = 'Cancelado';
    await this.store.updateOrder(this.order);
    this.message = 'Pedido cancelado correctamente. Las unidades fueron devueltas al inventario.';
    this.processing = false;
  }
}

import { Component, OnInit } from '@angular/core';
import { DatePipe, CurrencyPipe, TitleCasePipe, NgClass } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Order, OrderStatus } from '../models';
import { StoreService } from '../store.service';

@Component({
  standalone: true,
  imports: [DatePipe, CurrencyPipe, TitleCasePipe, NgClass, RouterLink, FormsModule],
  template: `
    <section class="page-title"><span class="eyebrow">TUS OPERACIONES</span><h1>Historial de compras</h1><p>Consulta tus pedidos registrados y revisa su estado.</p></section>
    <div class="filter-bar history-filter"><div><strong>{{ filtered.length }} pedidos</strong><small class="d-block muted">Registro almacenado en este navegador</small></div>
      <select class="form-select category-select" [(ngModel)]="statusFilter"><option value="">Todos los estados</option><option>Confirmado</option><option>Cancelado</option></select>
    </div>
    @if (filtered.length === 0) { <div class="empty-state"><div>🧾</div><h3>No hay compras para mostrar</h3><p>Cuando registres una compra aparecerá aquí.</p><a routerLink="/comprar" class="btn btn-primary">Crear compra</a></div> }
    @else {
      <div class="table-responsive panel">
        <table class="table align-middle"><thead><tr><th>Pedido</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Estado</th><th></th></tr></thead>
          <tbody>@for (order of filtered; track order.id) {
            <tr><td><strong>#{{ order.id }}</strong></td><td>{{ order.customerName | titlecase }}</td><td>{{ order.createdAt | date:'dd/MM/yyyy HH:mm' }}</td><td>{{ order.total | currency:'BOB':' Bs ':'1.2-2' }}</td>
              <td><span class="status-badge" [ngClass]="order.status === 'Cancelado' ? 'status-cancelled' : 'status-confirmed'">{{ order.status }}</span></td>
              <td><a class="btn btn-outline-primary btn-sm" [routerLink]="['/pedidos', order.id]">Ver detalle</a></td></tr>
          }</tbody>
        </table>
      </div>
    }
  `
})
export class OrderHistoryComponent implements OnInit {
  orders: Order[] = [];
  statusFilter = '';
  constructor(private store: StoreService) {}
  async ngOnInit(): Promise<void> { this.orders = (await this.store.getOrders()).sort((a,b) => b.id! - a.id!); }
  get filtered(): Order[] { return this.orders.filter(o => !this.statusFilter || o.status === this.statusFilter); }
}

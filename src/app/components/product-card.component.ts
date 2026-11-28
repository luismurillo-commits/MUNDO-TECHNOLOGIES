import { Component, input, output } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Product } from '../models';

@Component({
  selector: 'app-product-card',
  standalone: true,
  imports: [CurrencyPipe, RouterLink],
  template: `
    <article class="product-card h-100">
      <a class="product-image-link" [routerLink]="['/producto', product().id]" [attr.aria-label]="'Ver detalles de ' + product().name">
        <img class="product-image" [src]="product().image" [alt]="product().name" (error)="imageFailed($event)">
        <span class="image-fallback">{{ product().emoji }}</span>
      </a>
      <div class="product-body">
        <span class="category-tag">{{ product().category }}</span>
        <h3><a class="product-name-link" [routerLink]="['/producto', product().id]">{{ product().name }}</a></h3>
        <p>{{ product().description }}</p>
        <div class="product-bottom">
          <div><strong>{{ product().price | currency:'BOB':' Bs ':'1.2-2' }}</strong><small [class.low-stock]="product().stock <= 3">{{ product().stock }} disponibles</small></div>
          <button class="btn btn-primary btn-sm" [disabled]="product().stock === 0" (click)="select.emit(product())">Agregar</button>
        </div>
      </div>
    </article>
  `
})
export class ProductCardComponent {
  product = input.required<Product>();
  select = output<Product>();

  imageFailed(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
    const fallback = img.nextElementSibling as HTMLElement | null;
    if (fallback) fallback.style.display = 'grid';
  }
}

import { Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { StoreService } from './store.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="topbar">
      <div class="container nav-wrap">
        <a class="brand" routerLink="/">
  <span class="brand-icon">M</span> MUNDO TECHNOLOGIES </a>
        <nav class="nav-links">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}">Catálogo</a>
          <a routerLink="/comprar" routerLinkActive="active">Nueva compra</a>
          <a routerLink="/historial" routerLinkActive="active">Historial</a>
        </nav>
      </div>
    </header>
    <main class="container page-container">
      <router-outlet />
    </main>
    <footer class="footer"><div class="container">TecnoStore · Proyecto académico Angular · Datos guardados en este navegador</div></footer>
  `
})
export class AppComponent implements OnInit {
  constructor(private store: StoreService) {}
  async ngOnInit(): Promise<void> {
    try { await this.store.initialize(); }
    catch (error) { console.error('No fue posible iniciar IndexedDB', error); }
  }
}

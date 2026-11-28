import { Injectable } from '@angular/core';
import { Order, Product } from './models';

const DB_NAME = 'TecnoStoreDB';
const DB_VERSION = 1;

const INITIAL_PRODUCTS: Product[] = [
  { id: 1, name: 'Laptop Lenovo IdeaPad', category: 'Computadoras', description: 'Portátil para estudio y trabajo, 8 GB RAM y SSD.', price: 4250, stock: 6, emoji: '💻', image: '/assets/images/laptop-lenovo.jpg' },
  { id: 2, name: 'Mouse inalámbrico Logitech', category: 'Accesorios', description: 'Mouse óptico inalámbrico con conexión USB.', price: 145, stock: 18, emoji: '🖱️', image: '/assets/images/mouse-logitech.jpg' },
  { id: 3, name: 'Audífonos Bluetooth JBL', category: 'Audio', description: 'Audífonos inalámbricos con sonido estéreo.', price: 380, stock: 12, emoji: '🎧', image: '/assets/images/headphones-jbl.jpg' },
  { id: 4, name: 'Teclado mecánico RGB', category: 'Accesorios', description: 'Teclado compacto con iluminación RGB.', price: 520, stock: 9, emoji: '⌨️', image: '/assets/images/keyboard-rgb.jpg' },
  { id: 5, name: 'Monitor Samsung 24 pulgadas', category: 'Computadoras', description: 'Monitor Full HD para oficina y entretenimiento.', price: 1120, stock: 5, emoji: '🖥️', image: '/assets/images/monitor-samsung.jpg' },
  { id: 6, name: 'Smartphone Samsung Galaxy', category: 'Celulares', description: 'Teléfono inteligente con cámara de alta resolución.', price: 2890, stock: 7, emoji: '📱', image: '/assets/images/smartphone-samsung.jpg' },
  { id: 7, name: 'Memoria USB 64 GB', category: 'Almacenamiento', description: 'Unidad portátil USB para guardar archivos.', price: 75, stock: 25, emoji: '💾', image: '/assets/images/usb-64gb.jpg' },
  { id: 8, name: 'Disco SSD 1 TB', category: 'Almacenamiento', description: 'Almacenamiento sólido de alta velocidad.', price: 690, stock: 8, emoji: '🗄️', image: '/assets/images/ssd-1tb.jpg' }
];

@Injectable({ providedIn: 'root' })
export class StoreService {
  private dbPromise: Promise<IDBDatabase> | null = null;

  private openDb(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;
    this.dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('products')) db.createObjectStore('products', { keyPath: 'id' });
        if (!db.objectStoreNames.contains('orders')) db.createObjectStore('orders', { keyPath: 'id', autoIncrement: true });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    return this.dbPromise;
  }

  private async request<T>(storeName: string, mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest): Promise<T> {
    const db = await this.openDb();
    return new Promise<T>((resolve, reject) => {
      const tx = db.transaction(storeName, mode);
      const req = action(tx.objectStore(storeName));
      req.onsuccess = () => resolve(req.result as T);
      req.onerror = () => reject(req.error);
    });
  }

  async initialize(): Promise<void> {
    const existing = await this.getProducts();
    if (existing.length === 0) {
      const db = await this.openDb();
      await new Promise<void>((resolve, reject) => {
        const tx = db.transaction('products', 'readwrite');
        INITIAL_PRODUCTS.forEach(product => tx.objectStore('products').add(product));
        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error);
      });
    }
  }

  async getProducts(): Promise<Product[]> {
    const products = await this.request<Product[]>('products', 'readonly', store => store.getAll());
    return products.map(product => this.withImage(product));
  }

  async getProduct(id: number): Promise<Product | undefined> {
    const product = await this.request<Product | undefined>('products', 'readonly', store => store.get(id));
    return product ? this.withImage(product) : undefined;
  }

  private withImage(product: Product): Product {
    const imageById: Record<number, string> = {
      1: '/assets/images/laptop-lenovo.jpg',
      2: '/assets/images/mouse-logitech.jpg',
      3: '/assets/images/headphones-jbl.jpg',
      4: '/assets/images/keyboard-rgb.jpg',
      5: '/assets/images/monitor-samsung.jpg',
      6: '/assets/images/smartphone-samsung.jpg',
      7: '/assets/images/usb-64gb.jpg',
      8: '/assets/images/ssd-1tb.jpg'
    };
    return { ...product, image: product.image || imageById[product.id] || '/assets/images/producto-generico.jpg' };
  }

  saveProduct(product: Product): Promise<IDBValidKey> {
    return this.request<IDBValidKey>('products', 'readwrite', store => store.put(product));
  }

  getOrders(): Promise<Order[]> {
    return this.request<Order[]>('orders', 'readonly', store => store.getAll());
  }

  getOrder(id: number): Promise<Order | undefined> {
    return this.request<Order | undefined>('orders', 'readonly', store => store.get(id));
  }

  saveOrder(order: Order): Promise<IDBValidKey> {
    return this.request<IDBValidKey>('orders', 'readwrite', store => store.add(order));
  }

  updateOrder(order: Order): Promise<IDBValidKey> {
    return this.request<IDBValidKey>('orders', 'readwrite', store => store.put(order));
  }
}

export interface Product {
  id: number;
  name: string;
  category: string;
  description: string;
  price: number;
  stock: number;
  emoji: string;
  image: string;
}

export interface OrderItem {
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  image?: string;
}

export type OrderStatus = 'Pendiente' | 'Confirmado' | 'Cancelado';

export interface Order {
  id?: number;
  customerName: string;
  customerEmail: string;
  createdAt: string;
  status: OrderStatus;
  items: OrderItem[];
  total: number;
}

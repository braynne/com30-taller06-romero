export interface Producto {
  id: number;
  title: string;
  price: number;
  stock: number;
}

export interface RespuestaProductos {
  products: Producto[];
  total: number;
}

export type CampoOrden = 'price' | 'title' | 'stock';
export type SentidoOrden = 'asc' | 'desc';

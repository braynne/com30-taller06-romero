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

export interface ProductoNuevo {
	title: string;
	price: number;
	stock: number;
	category: string;
}

export interface RespuestaEliminacion {
	id: number;
	isDeleted: boolean;
}

export type CampoOrden = "price" | "title" | "stock";
export type SentidoOrden = "asc" | "desc";

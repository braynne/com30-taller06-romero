import { HttpErrorResponse, httpResource } from "@angular/common/http";
import { computed, Injectable } from "@angular/core";

export const URL_INVENTARIO = "https://dummyjson.com/auth/products";

export interface ProductoInventario {
	id: number;
	title: string;
	price: number;
	stock: number;
}

export interface RespuestaInventario {
	products: ProductoInventario[];
	total: number;
	skip: number;
	limit: number;
}

@Injectable()
export class InventarioService {
	/** El interceptor agrega el token a esta petición porque empieza por /auth/. */
	readonly listado = httpResource<RespuestaInventario>(() => ({
		url: `${URL_INVENTARIO}/category/groceries`,
		params: { limit: 0, select: "title,price,stock" },
		// El inventario es privado: no debe servirse desde la caché del navegador.
		cache: "no-store",
	}));

	readonly productos = computed(() =>
		this.listado.hasValue() ? this.listado.value().products : [],
	);

	readonly total = computed(() => (this.listado.hasValue() ? this.listado.value().total : 0));

	/** Condición estricta: stock 10 no entra. */
	readonly reponer = computed(() => this.productos().filter((producto) => producto.stock < 10));

	readonly mensajeError = computed(() => {
		const error = this.listado.error();
		if (!error) {
			return "";
		}
		if (error instanceof HttpErrorResponse) {
			if (error.status === 0) {
				return "Sin conexión: no se pudo contactar con la API. Revise su red e inténtelo de nuevo.";
			}
			return `Error ${error.status}: no se pudo cargar el inventario.`;
		}
		return error.message;
	});
}

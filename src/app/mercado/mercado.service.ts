import { HttpClient, HttpErrorResponse, httpResource } from "@angular/common/http";
import { computed, inject, Injectable, signal } from "@angular/core";
import { catchError, Observable, tap, throwError } from "rxjs";
import {
	CampoOrden,
	Producto,
	ProductoNuevo,
	RespuestaEliminacion,
	RespuestaProductos,
	SentidoOrden,
} from "./producto";

export const URL_BASE = "https://dummyjson.com/products";

/** Convierte los errores HTTP en mensajes legibles para el usuario. */
function mensajeDe(error: HttpErrorResponse): string {
	if (error.status === 0) {
		return "Sin conexión: no se pudo contactar con la API. Revise su red e inténtelo de nuevo.";
	}
	if (error.status === 404) {
		const cuerpo = error.error;
		const detalle =
			cuerpo !== null &&
			typeof cuerpo === "object" &&
			"message" in cuerpo &&
			typeof cuerpo.message === "string"
				? cuerpo.message
				: "Recurso no encontrado";
		return `No encontrado (404): ${detalle}`;
	}
	if (error.status >= 500) {
		return `Error del servidor (${error.status}). Inténtelo de nuevo más tarde.`;
	}
	return `Error ${error.status}: no se pudo completar la petición.`;
}

@Injectable({ providedIn: "root" })
export class MercadoService {
	private readonly http = inject(HttpClient);

	/** Estado de la búsqueda y del orden; httpResource reacciona a estos signals. */
	readonly q = signal("");
	readonly campoOrden = signal<CampoOrden | "">("");
	readonly sentido = signal<SentidoOrden>("asc");
	readonly limite = signal(0);

	/** Listado reactivo: usa /search cuando hay texto y /category/groceries si no. */
	readonly listado = httpResource<RespuestaProductos>(() => {
		const q = this.q().trim();
		if (q) {
			return {
				url: `${URL_BASE}/search`,
				params: { q, limit: this.limite() },
			};
		}

		const params: Record<string, string | number> = {
			limit: this.limite(),
			select: "title,price,stock",
		};
		const campo = this.campoOrden();
		if (campo) {
			params["sortBy"] = campo;
			params["order"] = this.sentido();
		}
		return { url: `${URL_BASE}/category/groceries`, params };
	});

	readonly productos = computed(() =>
		this.listado.hasValue() ? this.listado.value().products : [],
	);

	readonly total = computed(() => (this.listado.hasValue() ? this.listado.value().total : 0));

	/** La condición es estricta: stock 10 no entra. */
	readonly reponer = computed(() => this.productos().filter((producto) => producto.stock < 10));

	/** Mensaje legible del error del listado, incluido el status 0 sin conexión. */
	readonly mensajeListado = computed(() => {
		const error = this.listado.error();
		if (!error) {
			return "";
		}
		return error instanceof HttpErrorResponse ? mensajeDe(error) : error.message;
	});

	/** Detalle con get tipado. El error ya llega como mensaje legible. */
	porId(id: number): Observable<Producto> {
		return this.http
			.get<Producto>(`${URL_BASE}/${id}`)
			.pipe(
				catchError((error: HttpErrorResponse) =>
					throwError(() => new Error(mensajeDe(error))),
				),
			);
	}

	/** Alta: la API simula el guardado; el estado local se actualiza con su respuesta. */
	crear(producto: ProductoNuevo): Observable<Producto> {
		return this.http.post<Producto>(`${URL_BASE}/add`, producto).pipe(
			tap((creado) =>
				this.listado.update((respuesta) =>
					respuesta
						? {
								...respuesta,
								products: [creado, ...respuesta.products],
								total: respuesta.total + 1,
							}
						: respuesta,
				),
			),
			catchError((error: HttpErrorResponse) => throwError(() => new Error(mensajeDe(error)))),
		);
	}

	/** Cambio de precio o stock con PATCH; se refleja el registro devuelto. */
	cambiar(id: number, cambios: Partial<Pick<Producto, "price" | "stock">>): Observable<Producto> {
		return this.http.patch<Producto>(`${URL_BASE}/${id}`, cambios).pipe(
			tap((actualizado) =>
				this.listado.update((respuesta) =>
					respuesta
						? {
								...respuesta,
								products: respuesta.products.map((producto) =>
									producto.id === actualizado.id ? actualizado : producto,
								),
							}
						: respuesta,
				),
			),
			catchError((error: HttpErrorResponse) => throwError(() => new Error(mensajeDe(error)))),
		);
	}

	/** Eliminación con DELETE; se quita el producto del estado local. */
	eliminar(id: number): Observable<RespuestaEliminacion> {
		return this.http.delete<RespuestaEliminacion>(`${URL_BASE}/${id}`).pipe(
			tap(() =>
				this.listado.update((respuesta) =>
					respuesta
						? {
								...respuesta,
								products: respuesta.products.filter(
									(producto) => producto.id !== id,
								),
								total: Math.max(0, respuesta.total - 1),
							}
						: respuesta,
				),
			),
			catchError((error: HttpErrorResponse) => throwError(() => new Error(mensajeDe(error)))),
		);
	}
}

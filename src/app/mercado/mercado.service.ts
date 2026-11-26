import { HttpClient, HttpErrorResponse, httpResource } from '@angular/common/http';
import { computed, inject, Injectable, signal } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { CampoOrden, Producto, RespuestaProductos, SentidoOrden } from './producto';

export const URL_BASE = 'https://dummyjson.com/products';

/** Convierte los errores HTTP en mensajes legibles para el usuario. */
function mensajeDe(error: HttpErrorResponse): string {
  if (error.status === 0) {
    return 'Sin conexión: no se pudo contactar con la API. Revise su red e inténtelo de nuevo.';
  }
  if (error.status === 404) {
    const cuerpo = error.error;
    const detalle =
      cuerpo !== null &&
      typeof cuerpo === 'object' &&
      'message' in cuerpo &&
      typeof cuerpo.message === 'string'
        ? cuerpo.message
        : 'Recurso no encontrado';
    return `No encontrado (404): ${detalle}`;
  }
  if (error.status >= 500) {
    return `Error del servidor (${error.status}). Inténtelo de nuevo más tarde.`;
  }
  return `Error ${error.status}: no se pudo completar la petición.`;
}

@Injectable({ providedIn: 'root' })
export class MercadoService {
  private readonly http = inject(HttpClient);

  /** Estado de la búsqueda y del orden; httpResource reacciona a estos signals. */
  readonly q = signal('');
  readonly campoOrden = signal<CampoOrden | ''>('');
  readonly sentido = signal<SentidoOrden>('asc');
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
      select: 'title,price,stock',
    };
    const campo = this.campoOrden();
    if (campo) {
      params['sortBy'] = campo;
      params['order'] = this.sentido();
    }
    return { url: `${URL_BASE}/category/groceries`, params };
  });

  readonly productos = computed(() =>
    this.listado.hasValue() ? this.listado.value().products : [],
  );

  readonly total = computed(() => (this.listado.hasValue() ? this.listado.value().total : 0));

  /** La condición es estricta: stock 10 no entra. */
  readonly reponer = computed(() => this.productos().filter((producto) => producto.stock < 10));

  /** Detalle con get tipado. El error ya llega como mensaje legible. */
  porId(id: number): Observable<Producto> {
    return this.http
      .get<Producto>(`${URL_BASE}/${id}`)
      .pipe(
        catchError((error: HttpErrorResponse) => throwError(() => new Error(mensajeDe(error)))),
      );
  }
}

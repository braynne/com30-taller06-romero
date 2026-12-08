import { HttpClient, HttpErrorResponse } from "@angular/common/http";
import { computed, inject, Injectable, signal } from "@angular/core";
import { catchError, map, Observable, throwError } from "rxjs";

export const URL_AUTH = "https://dummyjson.com/auth";
const CLAVE_SESION = "com30.taller10.sesion";

export interface Usuario {
	id: number;
	username: string;
	email: string;
	firstName: string;
	lastName: string;
	image: string;
}

export interface RespuestaLogin extends Usuario {
	accessToken: string;
	refreshToken: string;
}

interface SesionGuardada {
	usuario: Usuario;
	token: string;
}

/** Extrae el mensaje que envía la API; sirve para el 400 del login y el 401. */
export function mensajeDelCuerpo(error: HttpErrorResponse): string {
	const cuerpo = error.error;
	if (
		cuerpo !== null &&
		typeof cuerpo === "object" &&
		"message" in cuerpo &&
		typeof cuerpo.message === "string"
	) {
		return cuerpo.message;
	}
	return "";
}

function mensajeDeLogin(error: HttpErrorResponse): string {
	const mensaje = mensajeDelCuerpo(error);
	if (error.status === 400) {
		return mensaje || "Credenciales inválidas.";
	}
	if (error.status === 0) {
		return "Sin conexión: no se pudo contactar con la API. Revise su red e inténtelo de nuevo.";
	}
	if (error.status >= 500) {
		return `Error del servidor (${error.status}). Inténtelo de nuevo más tarde.`;
	}
	return mensaje || `Error ${error.status}: no se pudo iniciar sesión.`;
}

@Injectable({ providedIn: "root" })
export class SesionService {
	private readonly http = inject(HttpClient);

	/** Signal privada: el resto del código solo lee los computed. */
	private readonly sesion = signal<SesionGuardada | null>(this.leerSesion());

	readonly usuario = computed(() => this.sesion()?.usuario ?? null);
	readonly token = computed(() => this.sesion()?.token ?? "");
	readonly estaAutenticado = computed(() => this.sesion() !== null);

	iniciar(usuario: string, clave: string, expiresInMins = 60): Observable<Usuario> {
		return this.http
			.post<RespuestaLogin>(`${URL_AUTH}/login`, {
				username: usuario,
				password: clave,
				expiresInMins,
			})
			.pipe(
				map((respuesta) => {
					const sesion: SesionGuardada = {
						usuario: {
							id: respuesta.id,
							username: respuesta.username,
							email: respuesta.email,
							firstName: respuesta.firstName,
							lastName: respuesta.lastName,
							image: respuesta.image,
						},
						token: respuesta.accessToken,
					};
					this.guardar(sesion);
					return sesion.usuario;
				}),
				catchError((error: HttpErrorResponse) =>
					throwError(() => new Error(mensajeDeLogin(error))),
				),
			);
	}

	cerrar(): void {
		this.sesion.set(null);
		try {
			localStorage.removeItem(CLAVE_SESION);
		} catch {
			// Si el navegador bloquea localStorage, la signal ya quedó limpia.
		}
	}

	private guardar(sesion: SesionGuardada): void {
		this.sesion.set(sesion);
		try {
			localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
		} catch {
			// La sesión sigue activa en memoria aunque no se pueda persistir.
		}
	}

	private leerSesion(): SesionGuardada | null {
		try {
			const guardado = localStorage.getItem(CLAVE_SESION);
			if (!guardado) {
				return null;
			}
			const valor: unknown = JSON.parse(guardado);
			if (
				valor !== null &&
				typeof valor === "object" &&
				"usuario" in valor &&
				"token" in valor &&
				typeof valor.token === "string" &&
				valor.usuario !== null &&
				typeof valor.usuario === "object"
			) {
				return valor as SesionGuardada;
			}
		} catch {
			return null;
		}
		return null;
	}
}

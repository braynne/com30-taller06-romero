import { HttpErrorResponse, HttpInterceptorFn } from "@angular/common/http";
import { inject } from "@angular/core";
import { Router } from "@angular/router";
import { catchError, throwError } from "rxjs";
import { mensajeDelCuerpo, SesionService } from "./sesion.service";

/**
 * Agrega el token solo a las rutas /auth/ que no son el login.
 * Un 401 en una ruta protegida cierra la sesión y vuelve al ingreso con el mensaje.
 */
export const authInterceptor: HttpInterceptorFn = (peticion, siguiente) => {
	const sesion = inject(SesionService);
	const router = inject(Router);

	const esAuth = peticion.url.includes("/auth/");
	const esLogin = peticion.url.includes("/auth/login");
	const protegida = esAuth && !esLogin;

	const conToken =
		protegida && sesion.token()
			? peticion.clone({ setHeaders: { Authorization: `Bearer ${sesion.token()}` } })
			: peticion;

	return siguiente(conToken).pipe(
		catchError((error: unknown) => {
			if (error instanceof HttpErrorResponse && error.status === 401 && protegida) {
				sesion.cerrar();
				const mensaje = mensajeDelCuerpo(error) || "La sesión expiró. Ingrese de nuevo.";
				void router.navigate(["/taller10/ingreso"], { queryParams: { mensaje } });
			}
			return throwError(() => error);
		}),
	);
};

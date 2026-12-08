import { Component, inject, signal } from "@angular/core";
import { FormBuilder, ReactiveFormsModule, Validators } from "@angular/forms";
import { ActivatedRoute, Router } from "@angular/router";
import { SesionService } from "../sesion.service";

@Component({
	selector: "app-taller10-ingreso",
	imports: [ReactiveFormsModule],
	styleUrl: "./ingreso.css",
	templateUrl: "./ingreso.html",
})
export class Ingreso {
	private readonly sesion = inject(SesionService);
	private readonly router = inject(Router);
	private readonly ruta = inject(ActivatedRoute);
	private readonly fb = inject(FormBuilder);

	protected readonly formulario = this.fb.nonNullable.group({
		username: ["", Validators.required],
		password: ["", [Validators.required, Validators.minLength(6)]],
	});

	protected readonly enviando = signal(false);
	protected readonly sesionCorta = signal(false);
	protected readonly mensajeError = signal("");

	constructor() {
		const mensaje = this.ruta.snapshot.queryParamMap.get("mensaje");
		if (mensaje) {
			this.mensajeError.set(mensaje);
		}
	}

	protected alternarSesionCorta(evento: Event): void {
		this.sesionCorta.set((evento.target as HTMLInputElement).checked);
	}

	protected entrar(): void {
		if (this.formulario.invalid || this.enviando()) {
			this.formulario.markAllAsTouched();
			return;
		}

		this.mensajeError.set("");
		this.enviando.set(true);
		const { username, password } = this.formulario.getRawValue();

		this.sesion.iniciar(username, password, this.sesionCorta() ? 1 : 60).subscribe({
			next: () => {
				this.enviando.set(false);
				void this.router.navigateByUrl(this.destino());
			},
			error: (error: unknown) => {
				this.enviando.set(false);
				this.mensajeError.set(
					error instanceof Error ? error.message : "Error inesperado al iniciar sesión.",
				);
			},
		});
	}

	/** Solo acepta rutas internas de /taller10 para evitar redirecciones externas. */
	private destino(): string {
		const volver = this.ruta.snapshot.queryParamMap.get("volver");
		return volver?.startsWith("/taller10/") ? volver : "/taller10/inventario";
	}
}

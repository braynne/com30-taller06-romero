import { Component, inject } from "@angular/core";
import { Router } from "@angular/router";
import { InventarioService } from "../inventario.service";
import { SesionService } from "../sesion.service";

@Component({
	selector: "app-taller10-inventario",
	providers: [InventarioService],
	styleUrl: "./inventario.css",
	templateUrl: "./inventario.html",
})
export class Inventario {
	protected readonly sesion = inject(SesionService);
	protected readonly inventario = inject(InventarioService);
	private readonly router = inject(Router);

	protected salir(): void {
		this.sesion.cerrar();
		void this.router.navigate(["/taller10/ingreso"]);
	}
}

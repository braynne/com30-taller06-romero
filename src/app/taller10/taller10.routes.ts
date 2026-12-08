import { Routes } from "@angular/router";
import { sesionGuard } from "./auth.guard";

export const TALLER10_ROUTES: Routes = [
	{ path: "", pathMatch: "full", redirectTo: "ingreso" },
	{
		path: "ingreso",
		title: "Taller 10 · Ingreso",
		loadComponent: () => import("./ingreso/ingreso").then((m) => m.Ingreso),
	},
	{
		path: "inventario",
		title: "Taller 10 · Inventario",
		canActivate: [sesionGuard],
		loadComponent: () => import("./inventario/inventario").then((m) => m.Inventario),
	},
];

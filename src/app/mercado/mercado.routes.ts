import { Routes } from '@angular/router';
import { MercadoDetalle } from './mercado-detalle/mercado-detalle';
import { MercadoLista } from './mercado-lista/mercado-lista';

export const MERCADO_ROUTES: Routes = [
  { path: '', title: 'Mercado · Listado', component: MercadoLista },
  { path: ':id', title: 'Mercado · Detalle', component: MercadoDetalle },
];

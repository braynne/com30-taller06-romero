import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map, switchMap } from 'rxjs';
import { MercadoService } from '../mercado.service';
import { Producto } from '../producto';

@Component({
  selector: 'app-mercado-detalle',
  imports: [RouterLink],
  styleUrl: './mercado-detalle.css',
  templateUrl: './mercado-detalle.html',
})
export class MercadoDetalle {
  private readonly servicio = inject(MercadoService);
  private readonly ruta = inject(ActivatedRoute);

  protected readonly cargando = signal(true);
  protected readonly mensajeError = signal('');
  protected readonly producto = signal<Producto | null>(null);

  constructor() {
    this.ruta.paramMap
      .pipe(
        map((parametros) => Number(parametros.get('id'))),
        switchMap((id) => {
          this.cargando.set(true);
          this.mensajeError.set('');
          return this.servicio.porId(id);
        }),
      )
      .subscribe({
        next: (producto) => {
          this.producto.set(producto);
          this.cargando.set(false);
        },
        error: (error: unknown) => {
          this.mensajeError.set(error instanceof Error ? error.message : 'Error inesperado.');
          this.cargando.set(false);
        },
      });
  }
}

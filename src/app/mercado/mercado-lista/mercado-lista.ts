import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MercadoService } from '../mercado.service';
import { CampoOrden, SentidoOrden } from '../producto';

@Component({
  selector: 'app-mercado-lista',
  imports: [RouterLink],
  styleUrl: './mercado-lista.css',
  templateUrl: './mercado-lista.html',
})
export class MercadoLista {
  protected readonly servicio = inject(MercadoService);

  protected cambiarQ(evento: Event): void {
    this.servicio.q.set((evento.target as HTMLInputElement).value);
  }

  protected cambiarCampo(evento: Event): void {
    this.servicio.campoOrden.set((evento.target as HTMLSelectElement).value as CampoOrden | '');
  }

  protected cambiarSentido(evento: Event): void {
    this.servicio.sentido.set((evento.target as HTMLSelectElement).value as SentidoOrden);
  }

  protected cambiarLimite(evento: Event): void {
    this.servicio.limite.set(Number((evento.target as HTMLInputElement).value));
  }

  protected limpiar(): void {
    this.servicio.q.set('');
    this.servicio.campoOrden.set('');
    this.servicio.sentido.set('asc');
    this.servicio.limite.set(0);
  }
}

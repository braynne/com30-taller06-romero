import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MercadoService } from '../mercado.service';
import { CampoOrden, Producto, ProductoNuevo, SentidoOrden } from '../producto';

@Component({
	selector: 'app-mercado-lista',
	imports: [RouterLink],
	styleUrl: './mercado-lista.css',
	templateUrl: './mercado-lista.html',
})
export class MercadoLista {
	protected readonly servicio = inject(MercadoService);

	protected readonly ocupado = signal(false);
	protected readonly mensajeExito = signal('');
	protected readonly mensajeError = signal('');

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
		this.limpiarMensajes();
	}

	protected crear(titulo: string, precio: string, stock: string): void {
		const producto: ProductoNuevo = {
			title: titulo.trim(),
			price: Number(precio),
			stock: Number(stock),
			category: 'groceries',
		};

		if (
			producto.title.length === 0 ||
			!Number.isFinite(producto.price) ||
			!Number.isFinite(producto.stock)
		) {
			this.mensajeError.set('Complete título, precio y stock con valores numéricos.');
			return;
		}

		this.limpiarMensajes();
		this.ocupado.set(true);
		this.servicio.crear(producto).subscribe({
			next: (creado) => {
				this.mensajeExito.set(`Alta correcta: «${creado.title}» con id ${creado.id}.`);
				this.ocupado.set(false);
			},
			error: (error: unknown) => {
				this.mensajeError.set(error instanceof Error ? error.message : 'Error inesperado.');
				this.ocupado.set(false);
			},
		});
	}

	protected cambiarStock(producto: Producto, valor: string): void {
		const stock = Number(valor);
		if (!Number.isFinite(stock) || stock < 0) {
			this.mensajeError.set('El stock debe ser un número mayor o igual que cero.');
			return;
		}

		this.limpiarMensajes();
		this.ocupado.set(true);
		this.servicio.cambiar(producto.id, { stock }).subscribe({
			next: (actualizado) => {
				this.mensajeExito.set(
					`Cambio correcto: «${actualizado.title}» ahora tiene stock ${actualizado.stock}.`,
				);
				this.ocupado.set(false);
			},
			error: (error: unknown) => {
				this.mensajeError.set(error instanceof Error ? error.message : 'Error inesperado.');
				this.ocupado.set(false);
			},
		});
	}

	protected eliminar(producto: Producto): void {
		this.limpiarMensajes();
		this.ocupado.set(true);
		this.servicio.eliminar(producto.id).subscribe({
			next: (respuesta) => {
				this.mensajeExito.set(
					`Eliminación correcta: «${producto.title}» con id ${respuesta.id} e isDeleted ${respuesta.isDeleted}.`,
				);
				this.ocupado.set(false);
			},
			error: (error: unknown) => {
				this.mensajeError.set(error instanceof Error ? error.message : 'Error inesperado.');
				this.ocupado.set(false);
			},
		});
	}

	private limpiarMensajes(): void {
		this.mensajeExito.set('');
		this.mensajeError.set('');
	}
}

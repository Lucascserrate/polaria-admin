'use client';

import { LogIn, Pencil, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatusPill } from '@/components/status-pill';
import {
	ContextMenu,
	ContextMenuContent,
	ContextMenuItem,
	ContextMenuSeparator,
	ContextMenuTrigger,
} from '@/components/ui/context-menu';
import { formatDay } from '@/lib/date';
import { cn } from '@/lib/utils';
import { businessTypeLabel } from './business-types';
import OwnerContact from './OwnerContact';
import { tenantDisplayName } from './tenant-name';
import type {
	Tenant,
	TenantListItem,
	TenantSubscription,
} from '@/types/tenant.types';
import { subscriptionLabel, subscriptionState } from './subscription-state';

interface TenantTableProps {
	tenants: TenantListItem[];
	/** Abre el drawer con todo el negocio. */
	onOpen: (tenant: TenantListItem) => void;
	/** Va a la ficha, donde se edita. */
	onEdit: (tenant: TenantListItem) => void;
	onEnter: (tenant: TenantListItem) => void;
	/** Sin él no se ofrece eliminar: es sólo para `SUPER_ADMIN`. */
	onDelete?: (tenant: TenantListItem) => void;
	onAddClick: () => void;
}

const TenantStatusPill = ({ tenant }: { tenant: Tenant }) =>
	tenant.status === 'inactive' ? (
		<StatusPill tone="red">Deshabilitado</StatusPill>
	) : (
		<StatusPill tone="emerald">Activo</StatusPill>
	);

/**
 * Cómo paga el negocio, en el ancho de una etiqueta.
 *
 * Columna propia y no un valor más de la de al lado: son dos preguntas
 * distintas —si soporte tiene la cuenta habilitada, y si el negocio está
 * probando o ya paga— y fundirlas escondería una de las dos. Una cuenta
 * desactivada con la prueba corriendo es exactamente el caso que hay que poder
 * ver de un vistazo.
 */
const SubscriptionCell = ({
	subscription,
}: {
	subscription: TenantSubscription;
}) => (
	<StatusPill tone={subscriptionState(subscription.state).tone}>
		{subscriptionLabel(subscription)}
	</StatusPill>
);

/**
 * El listado de negocios.
 *
 * La fila entera abre el drawer con todo el negocio, así la tabla muestra sólo
 * lo que sirve para encontrarlo (el WhatsApp, por ejemplo, está ahí). Editar y
 * eliminar viven en el menú del click
 * derecho, como en Clientes. Es el gesto que el sistema operativo ya reservó
 * para "las acciones de esto", así que no hay que enseñarlo, y deja la fila
 * libre para su único trabajo: abrir. Una columna de botones competiría con ese
 * click en cada renglón y además obligaría a apuntarle a un icono de 16px.
 */
export function TenantTable({
	tenants,
	onOpen,
	onEdit,
	onEnter,
	onDelete,
	onAddClick,
}: TenantTableProps) {
	/*
	 * En touch el menú se abre con una pulsación larga y, al soltar, el navegador
	 * todavía dispara el click: sin esto la ficha se abriría por debajo del menú
	 * que se acaba de abrir. El `data-state` lo pone el propio trigger.
	 */
	const open = (
		event: React.MouseEvent<HTMLElement>,
		tenant: TenantListItem,
	) => {
		if (event.currentTarget.dataset.state === 'open') return;
		onOpen(tenant);
	};

	const actions = (tenant: TenantListItem) => (
		<ContextMenuContent>
			<ContextMenuItem onSelect={() => onEdit(tenant)}>
				<Pencil />
				Editar
			</ContextMenuItem>

			<ContextMenuItem onSelect={() => onEnter(tenant)}>
				<LogIn />
				Entrar al negocio
			</ContextMenuItem>

			{onDelete && (
				<>
					<ContextMenuSeparator />

					<ContextMenuItem
						variant="destructive"
						onSelect={() => onDelete(tenant)}
					>
						<Trash2 />
						Eliminar
					</ContextMenuItem>
				</>
			)}
		</ContextMenuContent>
	);

	if (tenants.length === 0) {
		return (
			<div className="rounded-2xl bg-raised py-12 text-center">
				<p className="mb-4 text-muted-foreground">
					No hay negocios registrados todavía
				</p>
				<Button onClick={onAddClick} className="gap-2 rounded-full font-bold">
					<Plus className="size-4" />
					Crear negocio
				</Button>
			</div>
		);
	}

	return (
		<>
			{/*
			 * Escritorio. Cada negocio es una tarjeta: las filas se separan con aire y
			 * el encabezado queda sobre el piso gris, como en Equipo del panel.
			 */}
			<table className="hidden w-full border-separate border-spacing-y-2 text-sm md:table">
				<thead className="text-left text-[11px] tracking-[0.08em] text-muted-foreground uppercase">
					<tr>
						<th className="px-5 pb-1 font-bold">Negocio</th>
						<th className="px-5 pb-1 font-bold">Dueño</th>
						<th className="hidden px-5 pb-1 font-bold xl:table-cell">Correo</th>
						<th className="px-5 pb-1 font-bold">Estado</th>
						<th className="px-5 pb-1 font-bold">Suscripción</th>
						<th className="px-5 pb-1 text-right font-bold">Reservas</th>
					</tr>
				</thead>
				<tbody>
					{tenants.map((tenant) => (
						<ContextMenu key={tenant.id}>
							<ContextMenuTrigger asChild>
								<tr
									tabIndex={0}
									role="button"
									aria-label={`Ver el detalle de ${tenantDisplayName(tenant)}`}
									className="cursor-pointer align-middle outline-none [&>td]:bg-raised [&>td]:transition-colors [&>td:first-child]:rounded-l-2xl [&>td:last-child]:rounded-r-2xl hover:[&>td]:bg-raised/70 focus-visible:[&>td]:bg-raised/70 data-[state=open]:[&>td]:bg-raised/70"
									onClick={(event) => open(event, tenant)}
									onKeyDown={(event) => {
										if (event.key === 'Enter' || event.key === ' ') {
											event.preventDefault();
											onOpen(tenant);
										}
									}}
								>
									<td className="px-5 py-4">
										<span
											className={cn(
												'block font-bold',
												!tenant.name.trim() && 'text-muted-foreground',
											)}
										>
											{tenantDisplayName(tenant)}
										</span>
										<span className="block text-xs text-muted-foreground">
											{businessTypeLabel(
												tenant.businessType,
												tenant.businessTypeOther,
											) ?? 'Sin rubro'}{' '}
											· Alta {formatDay(tenant.createdAt)}
										</span>
									</td>
									<td className="max-w-48 px-5 py-4">
										<OwnerContact owner={tenant.owner} insideClickable />
									</td>
									<td className="hidden px-5 py-4 xl:table-cell">
										{tenant.email || (
											<span className="text-muted-foreground">Sin correo</span>
										)}
									</td>
									<td className="px-5 py-4">
										<TenantStatusPill tenant={tenant} />
									</td>
									<td className="px-5 py-4">
										<SubscriptionCell subscription={tenant.subscription} />
									</td>
									<td className="px-5 py-4 text-right text-base font-bold tabular-nums">
										{tenant.appointmentsCount}
									</td>
								</tr>
							</ContextMenuTrigger>

							{actions(tenant)}
						</ContextMenu>
					))}
				</tbody>
			</table>

			{/* Móvil: sólo lo que sirve para encontrarlo; el resto, en el drawer. */}
			<ul className="space-y-2 md:hidden">
				{tenants.map((tenant) => (
					<li key={tenant.id}>
						<ContextMenu>
							<ContextMenuTrigger asChild>
								<button
									type="button"
									onClick={(event) => open(event, tenant)}
									className="block w-full rounded-2xl bg-raised p-4 text-left transition-colors hover:bg-raised/70 data-[state=open]:bg-raised/70"
								>
									<span className="flex items-start justify-between gap-3">
										<span className="min-w-0">
											<span
												className={cn(
													'block truncate font-bold',
													!tenant.name.trim() && 'text-muted-foreground',
												)}
											>
												{tenantDisplayName(tenant)}
											</span>
											<span className="block text-sm text-muted-foreground">
												{businessTypeLabel(
													tenant.businessType,
													tenant.businessTypeOther,
												) ?? 'Sin rubro'}
											</span>
										</span>
										<TenantStatusPill tenant={tenant} />
									</span>

									<span className="mt-3 flex items-end justify-between gap-3 text-sm">
										<span className="min-w-0">
											<span className="block truncate font-medium">
												{tenant.owner?.name ?? 'Sin perfil del dueño'}
											</span>
											{tenant.owner?.phone && (
												<span className="block text-xs text-muted-foreground tabular-nums">
													{tenant.owner.phone}
												</span>
											)}
										</span>
										<SubscriptionCell subscription={tenant.subscription} />
									</span>
								</button>
							</ContextMenuTrigger>

							{actions(tenant)}
						</ContextMenu>
					</li>
				))}
			</ul>
		</>
	);
}

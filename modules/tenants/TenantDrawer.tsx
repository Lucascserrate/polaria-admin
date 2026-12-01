'use client';

import {
	AlertCircle,
	LogIn,
	MessageCircle,
	Pencil,
	Trash2,
} from 'lucide-react';
import { StatusPill } from '@/components/status-pill';
import { Button } from '@/components/ui/button';
import {
	Sheet,
	SheetContent,
	SheetDescription,
	SheetHeader,
	SheetTitle,
} from '@/components/ui/sheet';
import { formatDay } from '@/lib/date';
import type { TenantListItem } from '@/types/tenant.types';
import { businessTypeLabel } from './business-types';
import { subscriptionState, timeLeft } from './subscription-state';
import { tenantDisplayName } from './tenant-name';
import { describeUnavailableReason } from './whatsapp/status';

interface Props {
	tenant: TenantListItem | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onEdit: (tenant: TenantListItem) => void;
	onEnter: (tenant: TenantListItem) => void;
	/** Sin él no se ofrece eliminar: es sólo para `SUPER_ADMIN`. */
	onDelete?: (tenant: TenantListItem) => void;
}

/**
 * Todo lo del negocio sin salir del listado, para que la tabla muestre sólo lo
 * que sirve para encontrarlo. Sale de la fila del listado, que ya trae el
 * negocio entero: no hay un segundo pedido.
 */
const TenantDrawer = ({ tenant, open, onOpenChange, ...actions }: Props) => (
	<Sheet open={open} onOpenChange={onOpenChange}>
		<SheetContent className="bg-floor font-manrope">
			{tenant && <TenantDetail tenant={tenant} {...actions} />}
		</SheetContent>
	</Sheet>
);

const TenantDetail = ({
	tenant,
	onEdit,
	onEnter,
	onDelete,
}: Omit<Props, 'tenant' | 'open' | 'onOpenChange'> & {
	tenant: TenantListItem;
}) => {
	const subscription = subscriptionState(tenant.subscription.state);
	const left = timeLeft(tenant.subscription);
	const ownerDigits = tenant.owner?.phone?.replace(/\D/g, '');

	return (
		<>
			<SheetHeader>
				<SheetTitle>{tenantDisplayName(tenant)}</SheetTitle>
				<SheetDescription>
					{businessTypeLabel(tenant.businessType, tenant.businessTypeOther) ??
						'Rubro sin definir'}
				</SheetDescription>
				<div className="flex flex-wrap gap-1.5 pt-1">
					{tenant.status === 'inactive' ? (
						<StatusPill tone="red">Deshabilitado</StatusPill>
					) : (
						<StatusPill tone="emerald">Activo</StatusPill>
					)}
					<StatusPill tone={subscription.tone}>{subscription.label}</StatusPill>
				</div>
			</SheetHeader>

			<div className="flex flex-wrap gap-2 px-6 pb-6">
				<Button
					className="rounded-full font-bold"
					onClick={() => onEdit(tenant)}
				>
					<Pencil />
					Abrir ficha
				</Button>
				<Button
					variant="secondary"
					className="rounded-full bg-raised font-bold hover:bg-raised/70"
					onClick={() => onEnter(tenant)}
				>
					<LogIn />
					Entrar al negocio
				</Button>
			</div>

			<div className="space-y-6 px-6 pb-6 text-sm">
				<Section title="Dueño">
					<Row label="Nombre" value={tenant.owner?.name ?? 'Sin perfil'} />
					<Row
						label="WhatsApp"
						value={
							ownerDigits ? (
								<a
									href={`https://wa.me/${ownerDigits}`}
									target="_blank"
									rel="noreferrer"
									className="inline-flex items-center gap-1 tabular-nums underline-offset-2 hover:underline"
								>
									<MessageCircle className="size-3.5 shrink-0" />
									{tenant.owner?.phone}
								</a>
							) : (
								'—'
							)
						}
					/>
				</Section>

				<Section title="Negocio">
					<Row label="Correo" value={tenant.email || 'Sin correo'} />
					<Row label="Dirección" value={tenant.address || '—'} />
					<Row label="Reservas" value={tenant.appointmentsCount} />
					<Row label="Alta" value={formatDay(tenant.createdAt)} />
				</Section>

				<Section title="Suscripción">
					<Row label="Estado" value={subscription.label} />
					{tenant.subscription.trialEndsAt && (
						<Row
							label="Prueba hasta"
							value={formatDay(tenant.subscription.trialEndsAt)}
						/>
					)}
					{tenant.subscription.subscriptionEndsAt && (
						<Row
							label="Pago hasta"
							value={formatDay(tenant.subscription.subscriptionEndsAt)}
						/>
					)}
					{left && <Row label="Queda" value={left.amount} />}
				</Section>

				<Section title="WhatsApp">
					<Row
						label="Número"
						value={
							tenant.whatsappPhoneNumber ? (
								<span className="tabular-nums">
									{tenant.whatsappPhoneNumber}
								</span>
							) : (
								<span className="inline-flex items-center gap-1 text-warning">
									<AlertCircle className="size-3.5 shrink-0" />
									Sin conectar
								</span>
							)
						}
					/>
					{tenant.whatsappVerifiedName && (
						<Row label="Nombre en Meta" value={tenant.whatsappVerifiedName} />
					)}
					{tenant.whatsappConnectedAt && (
						<Row
							label="Conectado"
							value={formatDay(tenant.whatsappConnectedAt)}
						/>
					)}
					{tenant.whatsappUnavailableSince && (
						<Row
							label="Caído desde"
							value={
								<span className="text-destructive">
									{formatDay(tenant.whatsappUnavailableSince)}:{' '}
									{describeUnavailableReason(
										tenant.whatsappUnavailableReason ?? null,
									)}
								</span>
							}
						/>
					)}
					<Row label="IA" value={tenant.aiEnabled ? 'Encendida' : 'Apagada'} />
					<Row
						label="Recepcionista"
						value={
							tenant.aiEnabled && tenant.receptionistEnabled
								? 'Encendida'
								: 'Apagada'
						}
					/>
				</Section>

				<Section title="Referencia">
					<Row label="Zona horaria" value={tenant.timezone} />
					<Row
						label="ID"
						value={
							<span className="font-mono text-xs break-all select-all">
								{tenant.id}
							</span>
						}
					/>
				</Section>

				{onDelete && (
					<Button
						size="sm"
						variant="ghost"
						className="text-destructive hover:text-destructive"
						onClick={() => onDelete(tenant)}
					>
						<Trash2 />
						Eliminar negocio
					</Button>
				)}
			</div>
		</>
	);
};

const Section = ({
	title,
	children,
}: {
	title: string;
	children: React.ReactNode;
}) => (
	<section className="space-y-2">
		<h3 className="px-1 text-[11px] font-bold tracking-[0.08em] text-muted-foreground uppercase">
			{title}
		</h3>
		<dl className="space-y-2 rounded-2xl bg-raised p-4">{children}</dl>
	</section>
);

const Row = ({ label, value }: { label: string; value: React.ReactNode }) => (
	<div className="flex justify-between gap-3">
		<dt className="shrink-0 text-muted-foreground">{label}</dt>
		<dd className="min-w-0 text-right font-medium break-words">{value}</dd>
	</div>
);

export default TenantDrawer;

'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import axios from 'axios';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSession } from '@/components/session-context';
import { panelUrl } from '@/constants/env';
import { CreateTenantDialog } from '@/modules/tenants/CreateTenantDialog';
import DeleteTenantDialog from '@/modules/tenants/DeleteTenantDialog';
import TenantDrawer from '@/modules/tenants/TenantDrawer';
import { TenantTable } from '@/modules/tenants/TenantTable';
import { tenantRoute } from '@/modules/tenants/routes';
import { tenantsService } from '@/services/tenants.service';
import type {
	CreateTenantDto,
	Tenant,
	TenantListItem,
} from '@/types/tenant.types';

export default function TenantManagementPage() {
	const router = useRouter();
	// La API también lo rechaza: esto sólo evita ofrecer lo que va a dar 403.
	const canDelete = useSession().role === 'SUPER_ADMIN';
	const [tenants, setTenants] = useState<TenantListItem[]>([]);
	const [loading, setLoading] = useState(true);
	const [loadError, setLoadError] = useState<string | null>(null);
	const [createOpen, setCreateOpen] = useState(false);
	const [creating, setCreating] = useState(false);
	const [createError, setCreateError] = useState<string | null>(null);
	const [deleting, setDeleting] = useState<Tenant | null>(null);
	const [deletePending, setDeletePending] = useState(false);
	const [deleteError, setDeleteError] = useState<string | null>(null);
	// Separado de `detailOpen` para que el contenido siga ahí mientras el drawer sale.
	const [detail, setDetail] = useState<TenantListItem | null>(null);
	const [detailOpen, setDetailOpen] = useState(false);

	useEffect(() => {
		tenantsService
			.getAll()
			.then(setTenants)
			.catch((error) => {
				// Sin esto, un 403 se vería como "no hay negocios registrados".
				setLoadError(
					axios.isAxiosError(error) && error.response?.status === 403
						? 'Tu cuenta no tiene acceso de administrador.'
						: 'No se pudieron cargar los negocios. Intentá de nuevo.',
				);
			})
			.finally(() => setLoading(false));
	}, []);

	const handleCreate = async (payload: CreateTenantDto) => {
		setCreating(true);
		setCreateError(null);

		try {
			const created = await tenantsService.create(payload);
			setCreateOpen(false);
			// Directo a la ficha: el alta deja el negocio a medio configurar a
			// propósito, y lo que sigue —tipo, ubicación, zona horaria— está ahí.
			router.push(tenantRoute(created.id));
		} catch (error) {
			setCreateError(messageOf(error, 'No se pudo crear el negocio.'));
		} finally {
			setCreating(false);
		}
	};

	/**
	 * Abre la sesión de soporte y se va al panel. La sesión del admin es otra
	 * cookie y no se toca: la franja del panel trae de vuelta a este listado.
	 */
	const handleEnter = async (tenant: Tenant) => {
		try {
			await tenantsService.impersonate(tenant.id);
			window.location.href = panelUrl('/agenda');
		} catch (error) {
			console.error('Error entering tenant:', error);
		}
	};

	const handleDelete = async (tenant: Tenant) => {
		setDeletePending(true);
		setDeleteError(null);

		try {
			await tenantsService.delete(tenant.id);
			setTenants((current) => current.filter((item) => item.id !== tenant.id));
			setDeleting(null);
			setDetailOpen(false);
		} catch (error) {
			// En el diálogo, que sigue abierto: antes sólo iba a la consola y
			// apretar "Eliminar" parecía no hacer nada.
			setDeleteError(messageOf(error, 'No se pudo eliminar el negocio.'));
		} finally {
			setDeletePending(false);
		}
	};

	if (loading) {
		return (
			<div className="flex items-center justify-center h-64">
				<div className="text-lg">Cargando negocios...</div>
			</div>
		);
	}

	if (loadError) {
		return (
			<p className="py-16 text-center text-muted-foreground">{loadError}</p>
		);
	}

	return (
		<div className="mx-auto max-w-7xl space-y-6 p-4 md:p-8">
			<div className="flex items-center justify-between gap-4">
				<h1 className="flex items-center gap-3 text-2xl font-bold tracking-tight sm:text-3xl">
					Negocios
					<span className="rounded-full bg-raised px-2.5 py-0.5 text-sm font-bold text-muted-foreground tabular-nums">
						{tenants.length}
					</span>
				</h1>

				<Button
					onClick={() => setCreateOpen(true)}
					className="h-11 gap-2 rounded-full px-5 font-bold"
				>
					<Plus className="size-4" />
					Crear negocio
				</Button>
			</div>

			<TenantTable
				tenants={tenants}
				onAddClick={() => setCreateOpen(true)}
				onOpen={(tenant) => {
					setDetail(tenant);
					setDetailOpen(true);
				}}
				onEdit={(tenant) => router.push(tenantRoute(tenant.id))}
				onEnter={(tenant) => void handleEnter(tenant)}
				onDelete={canDelete ? setDeleting : undefined}
			/>

			<TenantDrawer
				tenant={detail}
				open={detailOpen}
				onOpenChange={setDetailOpen}
				onEdit={(tenant) => router.push(tenantRoute(tenant.id))}
				onEnter={(tenant) => void handleEnter(tenant)}
				onDelete={canDelete ? setDeleting : undefined}
			/>

			<CreateTenantDialog
				// Remonta el diálogo en cada apertura: los campos se inicializan una
				// sola vez, así que sin esto el segundo alta arrancaría con lo tipeado
				// en la primera.
				key={createOpen ? 'open' : 'closed'}
				open={createOpen}
				saving={creating}
				error={createError}
				onOpenChange={(open) => {
					setCreateOpen(open);
					if (!open) setCreateError(null);
				}}
				onSubmit={(payload) => void handleCreate(payload)}
			/>

			<DeleteTenantDialog
				tenant={deleting}
				pending={deletePending}
				error={deleteError}
				onOpenChange={(open) => {
					if (!open) {
						setDeleting(null);
						setDeleteError(null);
					}
				}}
				onConfirm={(tenant) => void handleDelete(tenant)}
			/>
		</div>
	);
}

const messageOf = (cause: unknown, fallback: string) =>
	axios.isAxiosError(cause) && typeof cause.response?.data?.message === 'string'
		? cause.response.data.message
		: `${fallback} Intentá de nuevo.`;

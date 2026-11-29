'use client';

import { useState } from 'react';
import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { tenantConfirmText, tenantDisplayName } from './tenant-name';
import type { Tenant } from '@/types/tenant.types';

/**
 * Confirmación de baja.
 *
 * Reemplaza al `window.confirm` que había: con las acciones en el menú del click
 * derecho, un diálogo nativo del navegador aparece desanclado del gesto y sin
 * decir qué se lleva puesto. Y acá se lleva puesto todo: la fila se borra de
 * verdad, con sus citas, clientes y conversaciones colgando.
 *
 * Por eso no alcanza con un botón: hay que escribir el nombre del negocio, como
 * en GitHub o Railway. Un click se da sin leer; escribir el nombre obliga a
 * mirar cuál se está borrando, que es justo el error que esto quiere evitar.
 * Se compara exacto, salvo espacios en los bordes, que se cuelan al pegar.
 */
const DeleteTenantDialog: React.FC<{
	tenant: Tenant | null;
	pending?: boolean;
	error?: string | null;
	onOpenChange: (open: boolean) => void;
	onConfirm: (tenant: Tenant) => void;
}> = ({ tenant, pending = false, error, onOpenChange, onConfirm }) => {
	if (!tenant) return null;

	// Montado sólo con un negocio elegido: lo escrito no sobrevive a cerrarlo.
	return (
		<ConfirmDelete
			tenant={tenant}
			pending={pending}
			error={error}
			onOpenChange={onOpenChange}
			onConfirm={onConfirm}
		/>
	);
};

const ConfirmDelete: React.FC<{
	tenant: Tenant;
	pending: boolean;
	error?: string | null;
	onOpenChange: (open: boolean) => void;
	onConfirm: (tenant: Tenant) => void;
}> = ({ tenant, pending, error, onOpenChange, onConfirm }) => {
	const [typed, setTyped] = useState('');
	const confirmText = tenantConfirmText(tenant);
	const matches = typed.trim() === confirmText;
	const canDelete = matches && !pending;

	return (
		<AlertDialog open onOpenChange={onOpenChange}>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>
						¿Eliminar {tenantDisplayName(tenant)}?
					</AlertDialogTitle>
					<AlertDialogDescription>
						Se borra el negocio entero: su equipo, sus clientes, sus citas y sus
						conversaciones.{' '}
						<strong className="text-foreground">
							Esta acción no se puede deshacer.
						</strong>
					</AlertDialogDescription>
				</AlertDialogHeader>

				<div className="space-y-2">
					<Label htmlFor="delete-tenant-confirm" className="block font-normal">
						Para confirmar, escribí{' '}
						<span className="font-semibold select-all">{confirmText}</span>
					</Label>
					<Input
						id="delete-tenant-confirm"
						value={typed}
						autoFocus
						autoComplete="off"
						spellCheck={false}
						disabled={pending}
						onChange={(event) => setTyped(event.target.value)}
						onKeyDown={(event) => {
							if (event.key === 'Enter' && canDelete) onConfirm(tenant);
						}}
					/>
				</div>

				{error && (
					<p className="rounded-lg border border-red-500/50 bg-red-500/10 px-3 py-2 text-sm text-destructive">
						{error}
					</p>
				)}

				<AlertDialogFooter>
					<AlertDialogCancel>Cancelar</AlertDialogCancel>
					<AlertDialogAction
						disabled={!canDelete}
						className="bg-destructive hover:bg-destructive/90"
						onClick={(event) => {
							// El diálogo se cierra solo al confirmar; acá se espera a que la
							// baja termine para poder mostrar el error si falla.
							event.preventDefault();
							if (canDelete) onConfirm(tenant);
						}}
					>
						{pending && <Spinner className="size-3.5" />}
						Eliminar este negocio
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
};

export default DeleteTenantDialog;

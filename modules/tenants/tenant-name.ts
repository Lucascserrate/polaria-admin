import type { Tenant } from '@/types/tenant.types';

/**
 * Cómo se muestra un negocio. Nace sin nombre (`''`) y lo recibe en el
 * asistente del panel, así que uno recién registrado todavía no tiene.
 */
export const tenantDisplayName = (tenant: Pick<Tenant, 'name'>): string =>
	tenant.name.trim() || 'Sin nombre todavía';

/** Lo que hay que escribir para eliminarlo: el nombre, o el correo si no tiene. */
export const tenantConfirmText = (
	tenant: Pick<Tenant, 'name' | 'email'>,
): string => tenant.name.trim() || tenant.email?.trim() || 'ELIMINAR';

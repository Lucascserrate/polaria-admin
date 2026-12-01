import {
	Building2,
	CalendarDays,
	LayoutDashboard,
	ShieldCheck,
	Users,
	type LucideIcon,
} from 'lucide-react';
import { ADMINS_ROUTE } from '@/modules/admins/roles';
import { TENANTS_BASE_ROUTE } from '@/modules/tenants/routes';
import type { AdminRole } from '@/services/session.service';

export interface NavItem {
	href: string;
	label: string;
	icon: LucideIcon;
	/** Esconde la entrada; la que manda es la API, que responde 403. */
	roles?: AdminRole[];
	/** El nombre en el mosaico de la grilla del teléfono, si el largo no entra. */
	short?: string;
	/** Va en la barra de abajo del teléfono; el resto, en su menú. */
	inBottomBar?: boolean;
}

/** Las pantallas del admin: las lee el menú lateral y la barra de abajo. */
export const NAV: NavItem[] = [
	{
		href: '/overview',
		label: 'Overview',
		icon: LayoutDashboard,
		inBottomBar: true,
	},
	{
		href: TENANTS_BASE_ROUTE,
		label: 'Negocios',
		icon: Building2,
		inBottomBar: true,
	},
	{ href: '/users', label: 'Usuarios', icon: Users },
	{
		href: '/appointments',
		label: 'Reservas',
		icon: CalendarDays,
		inBottomBar: true,
	},
	{
		href: ADMINS_ROUTE,
		label: 'Administradores',
		short: 'Admins',
		icon: ShieldCheck,
		roles: ['SUPER_ADMIN'],
	},
];

export const navItemsFor = (role: AdminRole): NavItem[] =>
	NAV.filter(({ roles }) => !roles || roles.includes(role));

export const isNavActive = (pathname: string, href: string): boolean =>
	pathname.startsWith(href);

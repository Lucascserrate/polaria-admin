'use client';

import { MessageCircle } from 'lucide-react';
import type { TenantOwner } from '@/types/tenant.types';

interface Props {
	owner: TenantOwner | null | undefined;
	/** En una fila que se abre con un clic: el enlace no tiene que abrirla. */
	insideClickable?: boolean;
}

/**
 * Quién es el dueño y cómo escribirle. Sale del perfil que completa al
 * registrarse o al primer ingreso; los negocios viejos pueden no tenerlo todavía.
 */
const OwnerContact: React.FC<Props> = ({ owner, insideClickable = false }) => {
	if (!owner) {
		return <span className="text-muted-foreground">Sin perfil del dueño</span>;
	}

	const digits = owner.phone?.replace(/\D/g, '');
	return (
		<span className="block min-w-0">
			<span className="block truncate font-medium">{owner.name}</span>
			{digits ? (
				<a
					href={`https://wa.me/${digits}`}
					target="_blank"
					rel="noreferrer"
					onClick={
						insideClickable ? (event) => event.stopPropagation() : undefined
					}
					onKeyDown={
						insideClickable ? (event) => event.stopPropagation() : undefined
					}
					className="inline-flex items-center gap-1 text-xs text-muted-foreground tabular-nums underline-offset-2 hover:text-foreground hover:underline"
				>
					<MessageCircle className="size-3 shrink-0" />
					{owner.phone}
				</a>
			) : (
				<span className="block text-xs text-muted-foreground">
					Sin WhatsApp
				</span>
			)}
		</span>
	);
};

export default OwnerContact;

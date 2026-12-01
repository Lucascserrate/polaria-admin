import {
	CircleHelp,
	Globe,
	MessageCircle,
	Store,
	type LucideIcon,
} from 'lucide-react';
import { StatusPill, type StatusTone } from '@/components/status-pill';
import type {
	AdminAppointment,
	ChannelFilter,
} from '@/services/appointments.service';

export const CHANNELS: Record<
	ChannelFilter,
	{ label: string; icon: LucideIcon }
> = {
	whatsapp: { label: 'WhatsApp', icon: MessageCircle },
	web: { label: 'Web', icon: Globe },
	panel: { label: 'Panel', icon: Store },
	unknown: { label: 'Sin dato', icon: CircleHelp },
};

/** Los colores son los del panel para el mismo estado. */
export const STATUSES: Record<
	AdminAppointment['status'],
	{ label: string; tone: StatusTone }
> = {
	pending: { label: 'Pendiente', tone: 'blue' },
	confirmed: { label: 'Confirmada', tone: 'sky' },
	completed: { label: 'Completada', tone: 'emerald' },
	cancelled: { label: 'Cancelada', tone: 'red' },
	no_show: { label: 'No asistió', tone: 'amber' },
};

/** Icono y palabra, nunca sólo color: el canal tiene que leerse igual en gris. */
export const ChannelTag = ({ channel }: { channel: ChannelFilter }) => {
	const { label, icon: Icon } = CHANNELS[channel];

	return (
		<span className="inline-flex items-center gap-1.5 whitespace-nowrap">
			<Icon className="size-3.5 shrink-0 text-muted-foreground" />
			{label}
		</span>
	);
};

export const StatusBadge = ({
	status,
}: {
	status: AdminAppointment['status'];
}) => {
	const { label, tone } = STATUSES[status] ?? {
		label: status,
		tone: 'neutral',
	};

	return <StatusPill tone={tone}>{label}</StatusPill>;
};

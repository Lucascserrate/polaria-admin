import { cn } from '@/lib/utils';

/**
 * Los tonos de las pastillas de estado, los mismos de `STATUS_COLORS` en el
 * panel. Llevan su `dark:` porque son fondos teñidos: en oscuro, un
 * `bg-emerald-50` sería una mancha casi blanca.
 */
const TONES = {
	blue: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300',
	sky: 'bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300',
	emerald:
		'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
	red: 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300',
	amber: 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-300',
	neutral: 'bg-muted text-muted-foreground',
} as const;

export type StatusTone = keyof typeof TONES;

export const StatusPill = ({
	tone,
	className,
	children,
}: {
	tone: StatusTone;
	className?: string;
	children: React.ReactNode;
}) => (
	<span
		className={cn(
			'inline-block shrink-0 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap',
			TONES[tone],
			className,
		)}
	>
		{children}
	</span>
);

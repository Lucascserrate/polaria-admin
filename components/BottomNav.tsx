'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { LayoutGrid, LogOut, X } from 'lucide-react';
import { Spinner } from '@/components/ui/spinner';
import { LiquidGlass } from '@/components/ui/liquid-glass';
import { isNavActive, navItemsFor } from '@/components/nav-items';
import { cn } from '@/lib/utils';
import type { Session } from '@/services/session.service';

/** Cuánto hay que haber bajado para que la barra se aparte. */
const HIDE_AFTER = 64;

/** Ruido de scroll que no cuenta como cambio de dirección (rebote, temblor). */
const NOISE = 4;

/** Lo que tarda la píldora en volverse la grilla, y al revés. */
const MORPH = { duration: 0.32, ease: [0.2, 0.9, 0.3, 1] } as const;

/**
 * Si la barra tiene que apartarse porque quien lee va bajando. Vuelve al primer
 * gesto hacia arriba, y arriba de todo siempre está. Igual que en el panel.
 */
const useHiddenByScroll = (): boolean => {
	const [hidden, setHidden] = useState(false);

	useEffect(() => {
		let last = window.scrollY;

		const onScroll = () => {
			const y = window.scrollY;
			if (y < HIDE_AFTER) setHidden(false);
			else if (y > last + NOISE) setHidden(true);
			else if (y < last - NOISE) setHidden(false);
			last = y;
		};

		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	}, []);

	return hidden;
};

/**
 * La navegación del admin en el teléfono: una píldora con las tres pantallas
 * que más se miran y, aparte, el botón de los cuatro cuadritos.
 *
 * El botón no abre nada encima: agranda la misma píldora, que se vuelve una
 * grilla con todas las pantallas y la salida, y él pasa a ser la ✕ que la
 * vuelve a achicar.
 */
const BottomNav = ({
	session,
	leaving,
	onLogout,
}: {
	session: Session;
	leaving: boolean;
	onLogout: () => void;
}) => {
	const pathname = usePathname();
	const scrolledAway = useHiddenByScroll();
	const [expanded, setExpanded] = useState(false);

	const items = navItemsFor(session.role);
	const inBar = items.filter((item) => item.inBottomBar);
	const restActive = items.some(
		(item) => !item.inBottomBar && isNavActive(pathname, item.href),
	);
	const activeIndex = inBar.findIndex((item) =>
		isNavActive(pathname, item.href),
	);

	/*
	 * La selección se mueve apenas se toca, sin esperar a que cargue la pantalla
	 * nueva. Cuando la ruta cambia, vuelve a mandar la ruta, y la grilla se cierra.
	 */
	const [tapped, setTapped] = useState<number | null>(null);
	const [seenPath, setSeenPath] = useState(pathname);
	if (seenPath !== pathname) {
		setSeenPath(pathname);
		setTapped(null);
		setExpanded(false);
	}
	const selected = tapped ?? activeIndex;

	useEffect(() => {
		if (!expanded) return;
		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') setExpanded(false);
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	}, [expanded]);

	const hidden = scrolledAway && !expanded;

	return (
		<>
			{/* Tocar afuera achica la grilla, sin oscurecer la pantalla. */}
			{expanded && (
				<div
					aria-hidden
					className="fixed inset-0 z-40 lg:hidden"
					onClick={() => setExpanded(false)}
				/>
			)}

			<nav
				aria-label="Navegación"
				className={cn(
					'pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[calc(0.5rem+env(safe-area-inset-bottom))] transition-transform duration-200 motion-reduce:transition-none lg:hidden',
					hidden && 'translate-y-[calc(100%+1rem)] focus-within:translate-y-0',
				)}
			>
				<div className="pointer-events-auto mx-auto flex max-w-md items-end gap-2">
					<motion.div
						initial={false}
						animate={{ height: expanded ? 'auto' : 56 }}
						transition={MORPH}
						// 28 es la mitad del alto cerrada: píldora cerrada, esquinas suaves abierta.
						className="relative flex-1 overflow-hidden rounded-[28px] border border-border bg-background shadow-lg shadow-black/5"
					>
						<AnimatePresence initial={false} mode="popLayout">
							{expanded ? (
								<Grid
									key="grid"
									items={items.map((item) => ({
										...item,
										active: isNavActive(pathname, item.href),
									}))}
									leaving={leaving}
									onLogout={onLogout}
								/>
							) : (
								<Morph key="bar" className="flex h-14 items-center px-1.5">
									<div
										className="relative grid h-11 flex-1"
										style={{
											gridTemplateColumns: `repeat(${inBar.length}, minmax(0, 1fr))`,
										}}
									>
										<SelectionPill count={inBar.length} index={selected} />

										{inBar.map(({ href, label, icon: Icon }, index) => (
											<Link
												key={href}
												href={href}
												aria-label={label}
												aria-current={
													index === activeIndex ? 'page' : undefined
												}
												onClick={() => setTapped(index)}
												className={cn(
													'relative flex items-center justify-center transition-colors',
													index === selected
														? 'text-foreground'
														: 'text-muted-foreground',
												)}
											>
												<Icon className="size-[22px]" />
											</Link>
										))}
									</div>
								</Morph>
							)}
						</AnimatePresence>
					</motion.div>

					<button
						type="button"
						aria-label={expanded ? 'Cerrar' : 'Todas las opciones'}
						aria-expanded={expanded}
						onClick={() => setExpanded((open) => !open)}
						className={cn(
							'flex size-14 shrink-0 items-center justify-center rounded-full border border-border bg-background shadow-lg shadow-black/5 transition-transform active:scale-95',
							// En Usuarios o Administradores la píldora no tiene qué encender.
							expanded || restActive
								? 'text-foreground'
								: 'text-muted-foreground',
						)}
					>
						<AnimatePresence initial={false} mode="popLayout">
							<motion.span
								key={expanded ? 'close' : 'open'}
								className="flex"
								initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
								animate={{ opacity: 1, rotate: 0, scale: 1 }}
								exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
								transition={{ duration: 0.2 }}
							>
								{expanded ? (
									<X className="size-[22px]" />
								) : (
									<LayoutGrid className="size-[22px]" />
								)}
							</motion.span>
						</AnimatePresence>
					</button>
				</div>
			</nav>
		</>
	);
};

/**
 * Lo de adentro de la píldora entra y sale desenfocado mientras ella cambia de
 * tamaño, como en el video de referencia.
 */
const Morph = ({
	className,
	children,
	ref,
}: {
	className?: string;
	children: React.ReactNode;
	ref?: React.Ref<HTMLDivElement>;
}) => {
	const reduceMotion = useReducedMotion();
	const away = reduceMotion
		? { opacity: 0 }
		: { opacity: 0, filter: 'blur(8px)', scale: 0.96 };

	return (
		<motion.div
			ref={ref}
			initial={away}
			animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
			exit={away}
			transition={MORPH}
			style={{ transformOrigin: 'bottom center' }}
			className={className}
		>
			{children}
		</motion.div>
	);
};

/** La píldora agrandada: un mosaico por pantalla, y la salida al final. */
const Grid = ({
	items,
	leaving,
	onLogout,
	ref,
}: {
	items: Array<{
		href: string;
		label: string;
		short?: string;
		icon: React.ComponentType<{ className?: string }>;
		active: boolean;
	}>;
	leaving: boolean;
	onLogout: () => void;
	ref?: React.Ref<HTMLDivElement>;
}) => (
	<Morph ref={ref} className="grid grid-cols-4 gap-1 p-3">
		{items.map(({ href, label, short, icon: Icon, active }) => (
			<Link
				key={href}
				href={href}
				aria-label={label}
				aria-current={active ? 'page' : undefined}
				className="flex min-w-0 flex-col items-center gap-1.5 rounded-2xl py-2 text-center transition-colors active:bg-muted"
			>
				<span
					className={cn(
						'flex size-12 items-center justify-center rounded-2xl',
						active ? 'bg-foreground text-background' : 'bg-muted',
					)}
				>
					<Icon className="size-5" />
				</span>
				<span className="w-full truncate text-[11px] leading-tight font-medium">
					{short ?? label}
				</span>
			</Link>
		))}

		<button
			type="button"
			disabled={leaving}
			onClick={onLogout}
			className="flex min-w-0 flex-col items-center gap-1.5 rounded-2xl py-2 text-center transition-colors active:bg-muted disabled:opacity-60"
		>
			<span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-destructive">
				{leaving ? (
					<Spinner className="size-4" />
				) : (
					<LogOut className="size-5" />
				)}
			</span>
			<span className="text-[11px] leading-tight font-medium">Salir</span>
		</button>
	</Morph>
);

/** Lo que dura el viaje de la selección de una celda a otra. */
const TRAVEL_SECONDS = 0.42;

/**
 * La selección de la barra, igual que en el panel: en reposo una pastilla gris
 * detrás del ícono; al cambiar, un vidrio que crece, viaja a la celda nueva y se
 * va. La refracción sólo existe en Chrome; en Safari queda esmerilado.
 */
const SelectionPill = ({ count, index }: { count: number; index: number }) => {
	const reduceMotion = useReducedMotion();
	const [shown, setShown] = useState(index);
	const [travel, setTravel] = useState<{
		id: number;
		from: number;
		to: number;
	} | null>(null);

	if (shown !== index) {
		setShown(index);
		setTravel(
			!reduceMotion && shown >= 0 && index >= 0
				? { id: (travel?.id ?? 0) + 1, from: shown, to: index }
				: null,
		);
	}

	if (index < 0) return null;

	const width = `${100 / count}%`;
	const at = (cell: number) => `${cell * 100}%`;

	return (
		<>
			<motion.span
				key={travel ? `rest-${travel.id}` : 'rest'}
				aria-hidden
				className="absolute inset-y-0 left-0 rounded-full bg-muted"
				style={{ width, x: at(index) }}
				initial={travel ? { opacity: 0 } : false}
				animate={{ opacity: 1 }}
				transition={{
					duration: 0.12,
					delay: travel ? TRAVEL_SECONDS * 0.8 : 0,
				}}
			/>

			{travel && (
				<motion.div
					key={travel.id}
					aria-hidden
					className="pointer-events-none absolute inset-y-0 left-0 z-10"
					style={{ width }}
					initial={{ x: at(travel.from), scaleX: 1, scaleY: 1, opacity: 0 }}
					animate={{
						x: at(travel.to),
						scaleX: [1, 1.32, 1.32, 1],
						scaleY: [1, 1.22, 1.22, 1],
						opacity: [0, 1, 1, 0],
					}}
					transition={{
						x: { duration: TRAVEL_SECONDS, ease: [0.45, 0, 0.2, 1] },
						default: {
							duration: TRAVEL_SECONDS,
							times: [0, 0.22, 0.78, 1],
						},
					}}
					onAnimationComplete={() => setTravel(null)}
				>
					<LiquidGlass
						className="size-full shadow-[0_4px_16px_rgb(0_0_0/0.12)] ring-1 ring-black/5 dark:ring-white/10"
						style={{
							backgroundColor:
								'color-mix(in oklab, var(--muted) 30%, transparent)',
						}}
					/>
				</motion.div>
			)}
		</>
	);
};

export default BottomNav;

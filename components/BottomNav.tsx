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
import { ADMIN_ROLE_LABELS } from '@/modules/admins/roles';
import type { Session } from '@/services/session.service';

/** Cuánto hay que haber bajado para que la barra se aparte. */
const HIDE_AFTER = 64;

/** Ruido de scroll que no cuenta como cambio de dirección (rebote, temblor). */
const NOISE = 4;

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
 * La navegación del admin en el teléfono, copiada de la del panel: una píldora
 * flotante sólo con íconos y la selección de vidrio que viaja.
 *
 * Van las tres pantallas que más se miran; la última celda, la de los cuatro
 * cuadritos, abre encima de la barra un menú con lo que no entró y la salida.
 * Un menú y no una pantalla aparte: son dos o tres cosas, entran de sobra.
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
	const [menuOpen, setMenuOpen] = useState(false);

	const items = navItemsFor(session.role);
	const inBar = items.filter((item) => item.inBottomBar);
	const rest = items.filter((item) => !item.inBottomBar);

	const restActive = rest.some((item) => isNavActive(pathname, item.href));
	const activeIndex = inBar.findIndex((item) =>
		isNavActive(pathname, item.href),
	);

	/*
	 * La selección se mueve apenas se toca, sin esperar a que cargue la pantalla
	 * nueva. Cuando la ruta cambia, vuelve a mandar la ruta, y el menú se cierra.
	 */
	const [tapped, setTapped] = useState<number | null>(null);
	const [seenPath, setSeenPath] = useState(pathname);
	if (seenPath !== pathname) {
		setSeenPath(pathname);
		setTapped(null);
		setMenuOpen(false);
	}
	const cellCount = inBar.length + 1;
	const selected =
		tapped ?? (activeIndex >= 0 ? activeIndex : restActive ? inBar.length : -1);

	useEffect(() => {
		if (!menuOpen) return;
		const onKey = (event: KeyboardEvent) => {
			if (event.key === 'Escape') setMenuOpen(false);
		};
		window.addEventListener('keydown', onKey);
		return () => window.removeEventListener('keydown', onKey);
	}, [menuOpen]);

	const hidden = scrolledAway && !menuOpen;

	return (
		<>
			{/* Tocar afuera cierra el menú, sin oscurecer la pantalla. */}
			{menuOpen && (
				<div
					aria-hidden
					className="fixed inset-0 z-40 lg:hidden"
					onClick={() => setMenuOpen(false)}
				/>
			)}

			<nav
				aria-label="Navegación"
				className={cn(
					'pointer-events-none fixed inset-x-0 bottom-0 z-40 px-4 pb-[calc(0.5rem+env(safe-area-inset-bottom))] transition-transform duration-200 motion-reduce:transition-none lg:hidden',
					hidden && 'translate-y-[calc(100%+1rem)] focus-within:translate-y-0',
				)}
			>
				<div className="relative mx-auto max-w-md">
					<AnimatePresence>
						{menuOpen && (
							<MoreMenu
								session={session}
								items={rest.map((item) => ({
									...item,
									active: isNavActive(pathname, item.href),
								}))}
								leaving={leaving}
								onLogout={onLogout}
							/>
						)}
					</AnimatePresence>

					<div className="pointer-events-auto flex h-14 items-center rounded-full border border-border bg-background px-1.5 shadow-lg shadow-black/5">
						<div
							className="relative grid h-11 flex-1"
							style={{
								gridTemplateColumns: `repeat(${cellCount}, minmax(0, 1fr))`,
							}}
						>
							<SelectionPill count={cellCount} index={selected} />

							{inBar.map(({ href, label, icon: Icon }, index) => (
								<Link
									key={href}
									href={href}
									aria-label={label}
									aria-current={index === activeIndex ? 'page' : undefined}
									onClick={() => {
										setTapped(index);
										setMenuOpen(false);
									}}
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

							<button
								type="button"
								aria-label={menuOpen ? 'Cerrar menú' : 'Más opciones'}
								aria-expanded={menuOpen}
								onClick={() => setMenuOpen((open) => !open)}
								className={cn(
									'relative flex items-center justify-center transition-colors',
									menuOpen || selected === inBar.length
										? 'text-foreground'
										: 'text-muted-foreground',
								)}
							>
								<AnimatePresence initial={false} mode="popLayout">
									<motion.span
										key={menuOpen ? 'close' : 'open'}
										className="flex"
										initial={{ opacity: 0, rotate: -90, scale: 0.6 }}
										animate={{ opacity: 1, rotate: 0, scale: 1 }}
										exit={{ opacity: 0, rotate: 90, scale: 0.6 }}
										transition={{ duration: 0.18 }}
									>
										{menuOpen ? (
											<X className="size-[22px]" />
										) : (
											<LayoutGrid className="size-[22px]" />
										)}
									</motion.span>
								</AnimatePresence>
							</button>
						</div>
					</div>
				</div>
			</nav>
		</>
	);
};

/**
 * El menú de los cuatro cuadritos: un panel esmerilado que entra desenfocado
 * desde la esquina de la celda, con un mosaico por destino, como el video de
 * referencia.
 */
const MoreMenu = ({
	session,
	items,
	leaving,
	onLogout,
}: {
	session: Session;
	items: Array<{
		href: string;
		label: string;
		icon: React.ComponentType<{ className?: string }>;
		active: boolean;
	}>;
	leaving: boolean;
	onLogout: () => void;
}) => {
	const reduceMotion = useReducedMotion();
	const hiddenState = reduceMotion
		? { opacity: 0 }
		: { opacity: 0, scale: 0.9, y: 16, filter: 'blur(10px)' };

	return (
		<motion.div
			role="menu"
			initial={hiddenState}
			animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
			exit={hiddenState}
			transition={{ duration: 0.22, ease: [0.2, 0.9, 0.3, 1] }}
			style={{ transformOrigin: 'bottom right' }}
			className="pointer-events-auto absolute right-0 bottom-full mb-3 w-full rounded-3xl border border-border bg-background/85 p-3 shadow-xl shadow-black/10 backdrop-blur-xl"
		>
			<div className="grid grid-cols-3 gap-2">
				{items.map(({ href, label, icon: Icon, active }) => (
					<Link
						key={href}
						href={href}
						role="menuitem"
						aria-current={active ? 'page' : undefined}
						className="flex flex-col items-center gap-1.5 rounded-2xl px-1 py-2.5 text-center transition-colors active:bg-muted"
					>
						<span
							className={cn(
								'flex size-11 items-center justify-center rounded-2xl',
								active ? 'bg-foreground text-background' : 'bg-soft',
							)}
						>
							<Icon className="size-5" />
						</span>
						<span className="text-[11px] leading-tight font-medium">
							{label}
						</span>
					</Link>
				))}

				<button
					type="button"
					role="menuitem"
					disabled={leaving}
					onClick={onLogout}
					className="flex flex-col items-center gap-1.5 rounded-2xl px-1 py-2.5 text-center transition-colors active:bg-muted disabled:opacity-60"
				>
					<span className="flex size-11 items-center justify-center rounded-2xl bg-soft text-destructive">
						{leaving ? (
							<Spinner className="size-4" />
						) : (
							<LogOut className="size-5" />
						)}
					</span>
					<span className="text-[11px] leading-tight font-medium">Salir</span>
				</button>
			</div>

			<div className="mt-2 border-t border-border px-1 pt-2.5 pb-0.5">
				<p className="truncate text-xs">{session.email}</p>
				<p className="text-xs text-muted-foreground">
					{ADMIN_ROLE_LABELS[session.role] ?? session.role}
				</p>
			</div>
		</motion.div>
	);
};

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

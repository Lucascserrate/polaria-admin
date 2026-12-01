import { cn } from '@/lib/utils';

/**
 * Los dos tratamientos del logo, y el que elige solo según el tema.
 *
 * `auto` no inventa colores: usa el tratamiento claro cuando la pantalla es
 * clara y el oscuro cuando es oscura. Por eso es el valor por defecto —el menú
 * cambia de color con el tema—, y `dark` y `light` quedan para forzarlo donde
 * el fondo no lo decide el tema, como un banner.
 */
const TONES = {
	dark: { wordmark: 'text-[#0b0c12]', glyph: 'text-[#0b0c12]' },
	light: { wordmark: 'text-white', glyph: 'text-[#8a8dfb]' },
	// Todo blanco, para fondos de color donde el lila no se lee.
	white: { wordmark: 'text-white', glyph: 'text-white' },
	auto: {
		wordmark: 'text-[#0b0c12] dark:text-white',
		glyph: 'text-[#0b0c12] dark:text-[#8a8dfb]',
	},
} as const;

/**
 * La estrella Norte: cuatro puntas con la de arriba más larga, centrada en una
 * caja de 120. La usan también el favicon y el ícono de iOS.
 */
export const NORTH_STAR_PATH =
	'M60 11Q65 69 98 77Q65 85 60 109Q55 85 22 77Q55 69 60 11Z';

// La misma estrella, ya ubicada a la izquierda del nombre.
const LOCKUP_STAR_PATH =
	'M-56.38 -21.97Q-52.54 22.56 -27.21 28.7Q-52.54 34.84 -56.38 53.27Q-60.22 34.84 -85.56 28.7Q-60.22 22.56 -56.38 -21.97Z';

/**
 * El nombre está dibujado, no escrito con una tipografía: círculos y rectas de
 * trazo 10 con cortes rectos. Minúsculas de 0 a 44, la l sube a -22 y la p
 * baja a 64. Los círculos se pasan apenas de la altura y el espacio entre
 * letras es óptico, no parejo; por eso las coordenadas no son redondas.
 */
function Wordmark() {
	return (
		<>
			<g fill="none" stroke="currentColor" strokeWidth="10">
				<path d="M5 0V64" />
				<circle cx="22" cy="22" r="17.6" />
				<circle cx="70" cy="22" r="17.6" />
				<path d="M102.5 -22V44" />
				<circle cx="135.5" cy="22" r="17.6" />
				<path d="M153 0V44" />
				<path d="M169 0V44M169 22A17 17 0 0 1 186 5" />
				<path d="M197 0V44" />
				<circle cx="229.5" cy="22" r="17.6" />
				<path d="M247 0V44" />
			</g>
			<circle cx="197" cy="-12" r="5.6" fill="currentColor" />
		</>
	);
}

/** El logo: la estrella Norte y el nombre dibujado. */
export function Logo({
	tone = 'auto',
	className,
	showWordmark = true,
}: {
	/**
	 * "dark" = tinta sobre claro. "light" = blanco sobre oscuro. "auto" = el que
	 * corresponda al tema.
	 */
	tone?: keyof typeof TONES;
	className?: string;
	showWordmark?: boolean;
}) {
	return (
		<span className={cn('inline-flex items-center', className)}>
			{showWordmark ? (
				<svg
					viewBox="-88 -23 340 87"
					role="img"
					aria-label="Polaria"
					className={cn('h-[1.3em] w-auto', TONES[tone].wordmark)}
				>
					<path
						d={LOCKUP_STAR_PATH}
						fill="currentColor"
						className={TONES[tone].glyph}
					/>
					<Wordmark />
				</svg>
			) : (
				<StarGlyph className={cn('size-[1.4em]', TONES[tone].glyph)} />
			)}
		</span>
	);
}

export function StarGlyph({ className }: { className?: string }) {
	return (
		<svg viewBox="0 0 120 120" aria-hidden="true" className={className}>
			<path d={NORTH_STAR_PATH} fill="currentColor" />
		</svg>
	);
}

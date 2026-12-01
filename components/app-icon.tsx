import { NORTH_STAR_PATH } from '@/components/logo';

/** Los mismos colores que el icono del panel: estrella blanca sobre negro. */
export const APP_ICON = { background: '#111111', glyph: '#ffffff' };

export const AppIcon = ({
	glyph,
	radius = 0,
}: {
	/** El lado de la estrella, en píxeles. */
	glyph: number;
	/** El de iOS va en 0: el sistema le pone las esquinas. */
	radius?: number;
}) => (
	<div
		style={{
			width: '100%',
			height: '100%',
			display: 'flex',
			alignItems: 'center',
			justifyContent: 'center',
			backgroundColor: APP_ICON.background,
			borderRadius: radius,
		}}
	>
		<svg width={glyph} height={glyph} viewBox="0 0 120 120" fill="none">
			<path d={NORTH_STAR_PATH} fill={APP_ICON.glyph} />
		</svg>
	</div>
);

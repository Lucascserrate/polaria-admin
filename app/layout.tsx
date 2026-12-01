import type { Metadata, Viewport } from 'next';
import { Geist, Manrope } from 'next/font/google';
import './globals.css';
import { THEME_PREFERENCE_SCRIPT } from '@/components/theme-preference';

const geistSans = Geist({
	variable: '--font-geist-sans',
	subsets: ['latin'],
});

/** La letra del diseño en tarjetas del panel: se usa con `font-manrope`. */
const manrope = Manrope({
	variable: '--font-manrope-src',
	subsets: ['latin'],
});

/** `--background` de `globals.css` en sRGB: la barra del navegador acompaña al tema. */
export const viewport: Viewport = {
	themeColor: [
		{ media: '(prefers-color-scheme: light)', color: '#ffffff' },
		{ media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
	],
};

export const metadata: Metadata = {
	title: {
		default: 'Polaria Admin',
		template: '%s - Polaria Admin',
	},
	// Herramienta interna: no tiene nada que hacer en un buscador.
	robots: { index: false, follow: false },
};

export default function RootLayout({
	children,
}: Readonly<{
	children: React.ReactNode;
}>) {
	return (
		// El script de tema agrega la clase `dark` antes de hidratar; ver el
		// mismo comentario en el layout del panel.
		<html lang="es" className="h-full" suppressHydrationWarning>
			<body
				className={`${geistSans.className} ${manrope.variable} antialiased h-full`}
			>
				<script dangerouslySetInnerHTML={{ __html: THEME_PREFERENCE_SCRIPT }} />
				{children}
			</body>
		</html>
	);
}

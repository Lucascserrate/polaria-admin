'use client';

import { useEffect, useState } from 'react';
import axios from 'axios';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { tenantsService } from '@/services/tenants.service';
import type {
	OwnerProfileCandidate,
	OwnerProfileResponse,
	Tenant,
} from '@/types/tenant.types';
import Field from '../Field';
import SectionHeader from '../SectionHeader';

interface Props {
	tenant: Tenant;
	/** Relee la ficha: la cabecera y el listado muestran al dueño. */
	onSaved: () => void;
}

interface Form {
	firstName: string;
	lastName: string;
	phone: string;
	providesServices: boolean | null;
}

const EMPTY: Form = {
	firstName: '',
	lastName: '',
	phone: '',
	providesServices: null,
};

const formOf = (
	source: Pick<
		OwnerProfileCandidate,
		'firstName' | 'lastName' | 'phone' | 'providesServices'
	>,
): Form => ({
	firstName: source.firstName,
	lastName: source.lastName ?? '',
	phone: source.phone ?? '',
	providesServices: source.providesServices,
});

/**
 * Quién es el dueño, cargado por Polaria con lo que el dueño le dijo.
 *
 * Actúa en el momento, como WhatsApp: no pasa por el "Guardar cambios" de la
 * cabecera. Si el dueño ya estaba en el equipo se elige su ficha, y esa ficha
 * pasa a ser la del dueño —con sus citas y comisiones, y su correo entrando
 * como dueño—. Por eso conviene confirmarlo con él antes.
 */
const OwnerSection: React.FC<Props> = ({ tenant, onSaved }) => {
	const [data, setData] = useState<OwnerProfileResponse | null>(null);
	const [loadError, setLoadError] = useState(false);
	const [claim, setClaim] = useState<string | null>(null);
	const [form, setForm] = useState<Form>(EMPTY);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);
	const [saved, setSaved] = useState(false);

	// Sube con "Reintentar": vuelve a correr la carga.
	const [attempt, setAttempt] = useState(0);

	useEffect(() => {
		let cancelled = false;
		tenantsService
			.getOwnerProfile(tenant.id)
			.then((response) => {
				if (cancelled) return;
				setData(response);
				setForm(response.profile ? formOf(response.profile) : EMPTY);
				setClaim(null);
			})
			.catch((cause: unknown) => {
				console.error('Error loading owner profile:', cause);
				if (!cancelled) setLoadError(true);
			});
		return () => {
			cancelled = true;
		};
	}, [tenant.id, attempt]);

	if (loadError) {
		return (
			<div className="space-y-4">
				<SectionHeader
					title="Dueño"
					description="Quién es la persona detrás del negocio y su WhatsApp."
				/>
				<p className="text-sm text-destructive">
					No se pudo cargar el perfil del dueño.
				</p>
				<Button
					variant="outline"
					onClick={() => {
						setLoadError(false);
						setAttempt((n) => n + 1);
					}}
				>
					Reintentar
				</Button>
			</div>
		);
	}

	if (!data) {
		return (
			<div className="flex justify-center py-12">
				<Spinner />
			</div>
		);
	}

	const chosen = data.candidates.find((c) => c.staffId === claim) ?? null;
	const set = <K extends keyof Form>(key: K, value: Form[K]) => {
		setSaved(false);
		setForm((current) => ({ ...current, [key]: value }));
	};
	const choose = (candidate: OwnerProfileCandidate | null) => {
		setSaved(false);
		setError(null);
		setClaim(candidate?.staffId ?? null);
		setForm(candidate ? formOf(candidate) : EMPTY);
	};

	const canSave =
		form.firstName.trim().length > 0 &&
		form.phone.replace(/\D/g, '').length >= 6 &&
		form.providesServices !== null &&
		!saving;

	const save = async () => {
		if (!canSave || form.providesServices === null) return;
		setSaving(true);
		setError(null);
		try {
			const response = await tenantsService.saveOwnerProfile(tenant.id, {
				firstName: form.firstName.trim(),
				lastName: form.lastName.trim(),
				phone: form.phone.trim(),
				providesServices: form.providesServices,
				claimStaffId: claim ?? undefined,
			});
			setData(response);
			setClaim(null);
			if (response.profile) setForm(formOf(response.profile));
			setSaved(true);
			onSaved();
		} catch (cause) {
			setError(
				axios.isAxiosError(cause) &&
					typeof cause.response?.data?.message === 'string'
					? cause.response.data.message
					: 'No se pudo guardar. Probá de nuevo.',
			);
		} finally {
			setSaving(false);
		}
	};

	return (
		<div className="space-y-8">
			<SectionHeader
				title="Dueño"
				description="Quién es la persona detrás del negocio y su WhatsApp. Se guarda al tocar Guardar dueño, aparte del resto de la ficha."
			/>

			{!data.profile && data.candidates.length > 0 && (
				<div className="space-y-3">
					<div>
						<p className="text-sm font-medium">
							¿Ya está cargado en el equipo?
						</p>
						<p className="text-xs text-muted-foreground">
							Si elegís su ficha, pasa a ser la del dueño: conserva sus citas y
							comisiones, y su correo entra con acceso de dueño. Confirmalo con
							él antes.
						</p>
					</div>
					<div className="grid gap-2 sm:grid-cols-2">
						<Choice
							selected={claim === null}
							title="No, es alguien nuevo"
							onClick={() => choose(null)}
						/>
						{data.candidates.map((candidate) => (
							<Choice
								key={candidate.staffId}
								selected={claim === candidate.staffId}
								title={[candidate.firstName, candidate.lastName]
									.filter(Boolean)
									.join(' ')}
								detail={candidate.jobTitle}
								onClick={() => choose(candidate)}
							/>
						))}
					</div>
				</div>
			)}

			<div className="grid gap-4 sm:grid-cols-2">
				<Field label="Nombre" htmlFor="owner-first-name" required>
					<Input
						id="owner-first-name"
						maxLength={255}
						value={form.firstName}
						onChange={(event) => set('firstName', event.target.value)}
					/>
				</Field>
				<Field label="Apellido" htmlFor="owner-last-name">
					<Input
						id="owner-last-name"
						maxLength={255}
						value={form.lastName}
						onChange={(event) => set('lastName', event.target.value)}
					/>
				</Field>
				<Field
					label="WhatsApp"
					htmlFor="owner-phone"
					required
					className="sm:col-span-2"
					hint="Con el prefijo del país (+591 70123456). Sin prefijo se toma el país del negocio."
				>
					<Input
						id="owner-phone"
						inputMode="tel"
						maxLength={32}
						value={form.phone}
						onChange={(event) => set('phone', event.target.value)}
						placeholder="+591 70123456"
					/>
				</Field>
			</div>

			<div className="space-y-2">
				<p className="text-sm font-medium">¿Atiende clientes?</p>
				<div className="grid max-w-md grid-cols-2 gap-2">
					<Choice
						selected={form.providesServices === true}
						title="Sí, atiende"
						onClick={() => set('providesServices', true)}
					/>
					<Choice
						selected={form.providesServices === false}
						title="No, sólo administra"
						onClick={() => set('providesServices', false)}
					/>
				</div>
				<p className="text-xs text-muted-foreground">
					Si atiende, aparece en la agenda como un profesional más.
				</p>
			</div>

			{error && <p className="text-sm text-destructive">{error}</p>}

			<div className="flex items-center gap-3">
				<Button disabled={!canSave} onClick={() => void save()}>
					{saving && <Spinner className="size-3.5" />}
					{chosen
						? `Guardar: ${chosen.firstName} es el dueño`
						: 'Guardar dueño'}
				</Button>
				{saved && (
					<span className="text-sm text-muted-foreground">Guardado.</span>
				)}
			</div>
		</div>
	);
};

const Choice: React.FC<{
	selected: boolean;
	title: string;
	detail?: string | null;
	onClick: () => void;
}> = ({ selected, title, detail, onClick }) => (
	<button
		type="button"
		role="radio"
		aria-checked={selected}
		onClick={onClick}
		className={cn(
			'rounded-lg border px-3 py-2.5 text-left text-sm transition-colors',
			selected
				? 'border-foreground bg-foreground text-background'
				: 'border-border hover:bg-muted/50',
		)}
	>
		<span className="block font-medium">{title}</span>
		{detail && (
			<span
				className={cn(
					'block text-xs',
					selected ? 'text-background/70' : 'text-muted-foreground',
				)}
			>
				{detail}
			</span>
		)}
	</button>
);

export default OwnerSection;

interface Props {
	label: string;
	value: number;
	/** Lo que desglosa o matiza el número, en una línea. */
	detail?: string;
}

const numberFormat = new Intl.NumberFormat('es');

const StatTile = ({ label, value, detail }: Props) => (
	<div className="rounded-2xl bg-soft p-4 dark:bg-card">
		<p className="text-sm text-muted-foreground">{label}</p>
		<p className="mt-1 text-3xl font-semibold tabular-nums tracking-tight">
			{numberFormat.format(value)}
		</p>
		{detail && <p className="mt-1 text-xs text-muted-foreground">{detail}</p>}
	</div>
);

export default StatTile;

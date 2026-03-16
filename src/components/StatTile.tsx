type Props = {
  label: string;
  value: string | number;
};

export default function StatTile({ label, value }: Props) {
  return (
    <div className="stat-chip rounded-[22px] p-4">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}

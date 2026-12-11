interface Props { title: string; description: string; }

export function PlaceholderPage({ title, description }: Props) {
  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <p className="text-sm font-semibold text-accent">Coming in next phases</p>
      <h1 className="mt-2 font-display text-3xl font-bold text-slate-900">{title}</h1>
      <p className="mt-3 max-w-2xl text-slate-600">{description}</p>
      <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-sm text-slate-500">
        UI and backend integration for this page will be implemented in the assigned phase.
      </div>
    </div>
  );
}

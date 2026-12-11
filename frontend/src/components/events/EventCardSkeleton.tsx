export function EventCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#11182a]">
      <div className="aspect-[16/10] animate-pulse bg-white/[0.06]" />
      <div className="p-6">
        <div className="h-3 w-28 animate-pulse rounded bg-white/[0.06]" />
        <div className="mt-4 h-6 w-3/4 animate-pulse rounded bg-white/[0.08]" />
        <div className="mt-5 space-y-2.5">
          <div className="h-4 w-full animate-pulse rounded bg-white/[0.05]" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-white/[0.05]" />
        </div>
        <div className="mt-6 flex items-center justify-between border-t border-white/[0.08] pt-5">
          <div className="space-y-2">
            <div className="h-3 w-10 animate-pulse rounded bg-white/[0.05]" />
            <div className="h-6 w-20 animate-pulse rounded bg-white/[0.08]" />
          </div>
          <div className="h-10 w-28 animate-pulse rounded-xl bg-white/[0.07]" />
        </div>
      </div>
    </div>
  );
}

/** Loading skeleton placeholder matching the event card layout. */
export function EventCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-[20px] border border-white/10 bg-[#11182a]">
      <div className="aspect-[16/10] animate-pulse bg-white/[0.06]" />
      <div className="flex flex-1 flex-col p-6">
        <div className="h-3 w-28 animate-pulse rounded bg-white/[0.06]" />
        <div className="mt-4 h-14 w-full animate-pulse rounded bg-white/[0.08]" />
        <div className="mt-4 space-y-3">
          <div className="h-5 w-full animate-pulse rounded bg-white/[0.05]" />
          <div className="h-5 w-2/3 animate-pulse rounded bg-white/[0.05]" />
        </div>
        <div className="mt-auto flex items-end justify-between gap-4 border-t border-white/10 pt-6">
          <div className="space-y-2">
            <div className="h-3 w-10 animate-pulse rounded bg-white/[0.05]" />
            <div className="h-7 w-20 animate-pulse rounded bg-white/[0.08]" />
          </div>
          <div className="h-12 w-32 animate-pulse rounded-xl bg-white/[0.07]" />
        </div>
      </div>
    </div>
  );
}
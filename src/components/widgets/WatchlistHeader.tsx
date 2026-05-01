export default function WatchlistHeader() {
  return (
    <div className="flex items-center px-4 gap-4 py-2.5 border-b border-slate-700 bg-slate-800/80 shrink-0">
      <span className="text-xs font-medium text-slate-500 uppercase tracking-wider w-14 shrink-0">
        Symbol
      </span>
      <span className="text-xs font-medium text-slate-500 uppercase tracking-wider w-24 shrink-0">
        Price
      </span>
      <span className="text-xs font-medium text-slate-500 uppercase tracking-wider w-20 shrink-0">
        Change
      </span>
      <span className="text-xs font-medium text-slate-500 uppercase tracking-wider w-20 shrink-0 hidden md:block">
        High
      </span>
      <span className="text-xs font-medium text-slate-500 uppercase tracking-wider w-20 shrink-0 hidden md:block">
        Low
      </span>
      <span className="text-xs font-medium text-slate-500 uppercase tracking-wider flex-1 hidden sm:block">
        Trend
      </span>
      <span className="w-4 shrink-0" />
    </div>
  )
}
import { memo } from 'react'
import type { SkeletonVariant } from '../../types'

interface SkeletonCardProps {
    variant?: SkeletonVariant
}

function SkeletonCard({ variant = 'metric' }: SkeletonCardProps) {
    return (
        <div className="animate-pulse w-full h-full flex flex-col gap-3 p-1">
            {variant === 'metric' && (
                <>
                    <div className="h-3 w-24 rounded bg-slate-700" />
                    <div className="h-8 w-32 rounded bg-slate-700" />
                    <div className="h-3 w-16 rounded bg-slate-700" />
                </>
            )}

            {variant === 'chart' && (
                <>
                    <div className="h-3 w-32 rounded bg-slate-700" />
                    <div className="flex-1 min-h-[160px] rounded bg-slate-700" />
                    <div className="h-3 w-20 rounded bg-slate-700" />
                </>
            )}

            {variant === 'table' && (
                <div className="flex flex-col gap-3">
                    <div className="h-3 w-40 rounded bg-slate-700" />
                    {[...Array(5)].map((_, i) => (
                        <div key={i} className="flex gap-4">
                            <div className="h-3 w-16 rounded bg-slate-700" />
                            <div className="h-3 flex-1 rounded bg-slate-700" />
                            <div className="h-3 w-20 rounded bg-slate-700" />
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}

export default memo(SkeletonCard)
import { LineChart, Line, ResponsiveContainer } from 'recharts'

interface SparklineProps {
  data: number[]
  positive: boolean
}

export default function Sparkline({ data, positive }: SparklineProps) {
  if (data.length < 2) {
    return <div className="w-full h-full bg-slate-700/30 rounded" />
  }

  const chartData = data.map((v, i) => ({ i, v }))
  const color = positive ? '#34d399' : '#f87171'

  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={chartData}>
        <Line
          type="monotone"
          dataKey="v"
          stroke={color}
          strokeWidth={1.5}
          dot={false}
          isAnimationActive={false}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
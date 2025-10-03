import type { LucideIcon } from "lucide-react"
import { Card } from "@/components/ui/card"

interface StatsCardProps {
  title: string
  value: string | number
  icon: LucideIcon
  color?: string
}

export function StatsCard({ title, value, icon: Icon, color = "text-primary" }: StatsCardProps) {
  return (
    <Card className="p-6">
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">{title}</p>
          <p className="text-3xl font-bold">{value}</p>
        </div>
        <div className={`rounded-lg bg-secondary p-3 ${color}`}>
          <Icon className="h-6 w-6" />
        </div>
      </div>
    </Card>
  )
}

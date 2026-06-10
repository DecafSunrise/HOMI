import { Link } from 'react-router-dom'
import { Clock } from 'lucide-react'
import { useDashboardSummary } from '@/api/hooks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export function Archive() {
  const { data, isLoading } = useDashboardSummary()

  if (isLoading || !data) return <p>Loading...</p>

  const removed = data.removed_appliances ?? []

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Archive</h1>
      <p className="text-sm text-muted-foreground">Historically removed appliances — lineage of your home.</p>

      <Card>
        <CardHeader><CardTitle>Removed Appliances ({removed.length})</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {removed.length === 0 && <p className="text-sm text-muted-foreground">No removed appliances.</p>}
          {removed.map((a: any) => (
            <Link
              key={a.id}
              to={`/appliances/${a.id}`}
              className="flex items-center justify-between rounded-md border p-3 hover:bg-muted transition-colors opacity-60 hover:opacity-100"
            >
              <div>
                <p className="text-sm font-medium">{a.brand ?? 'Unknown'} {a.model ?? ''}</p>
                <p className="text-xs text-muted-foreground">
                  {a.property_name} / {a.slot_name} · {a.category ?? 'General'}
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs text-muted-foreground">
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{a.age_years ?? '?'} yrs</span>
                {a.removed_at && <span>Removed {new Date(a.removed_at).toLocaleDateString()}</span>}
                <Badge variant="secondary">Removed</Badge>
              </div>
            </Link>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

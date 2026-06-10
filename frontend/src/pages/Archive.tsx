import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Clock } from 'lucide-react'
import { api } from '@/api/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export function Archive() {
  const { data: appliances, isLoading } = useQuery({
    queryKey: ['all-removed-appliances'],
    queryFn: async () => {
      const props = await api.getProperties()
      const results: any[] = []
      for (const p of props) {
        const slots = await api.getSlots(p.id)
        for (const s of slots) {
          const apps = await api.getAppliances(s.id)
          for (const a of apps) {
            if (a.status === 'removed') {
              results.push({ ...a, propertyName: p.name, slotName: s.name })
            }
          }
        }
      }
      return results.sort((a, b) => new Date(b.removed_at ?? 0).getTime() - new Date(a.removed_at ?? 0).getTime())
    },
  })

  if (isLoading) return <p>Loading...</p>

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Archive</h1>
      <p className="text-sm text-muted-foreground">Historically removed appliances — lineage of your home.</p>

      <Card>
        <CardHeader><CardTitle>Removed Appliances ({appliances?.length ?? 0})</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {appliances?.length === 0 && <p className="text-sm text-muted-foreground">No removed appliances.</p>}
          {appliances?.map(a => (
            <Link
              key={a.id}
              to={`/appliances/${a.id}`}
              className="flex items-center justify-between rounded-md border p-3 hover:bg-muted transition-colors opacity-60 hover:opacity-100"
            >
              <div>
                <p className="text-sm font-medium">{a.brand ?? 'Unknown'} {a.model ?? ''}</p>
                <p className="text-xs text-muted-foreground">
                  {a.propertyName} / {a.slotName} · {a.category ?? 'General'}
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

import { Plus, Trash2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { Repair } from '@/types'

interface Props {
  repairs: Repair[] | undefined
  totalCost: number
  onAdd: () => void
  onDelete: (id: number) => void
}

export function RepairsSection({ repairs, totalCost, onAdd, onDelete }: Props) {
  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>Repairs {totalCost > 0 && <span className="text-sm font-normal text-muted-foreground">(Total: ${totalCost.toFixed(2)})</span>}</CardTitle>
        <Button size="sm" onClick={onAdd}><Plus className="h-4 w-4" /> Log Repair</Button>
      </CardHeader>
      <CardContent className="space-y-2">
        {repairs?.length === 0 && <p className="text-sm text-muted-foreground">No repairs logged.</p>}
        {repairs?.map(r => (
          <div key={r.id} className="flex items-start justify-between rounded-md border p-3">
            <div>
              <p className="text-sm font-medium">{r.description}</p>
              <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                <span>{new Date(r.repair_date).toLocaleDateString()}</span>
                {r.cost != null && <span>${r.cost.toFixed(2)}</span>}
                {r.vendor && <span>{r.vendor}</span>}
              </div>
              {r.notes && <p className="text-xs text-muted-foreground mt-1">{r.notes}</p>}
            </div>
            <Button variant="ghost" size="sm" onClick={() => onDelete(r.id)}>
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

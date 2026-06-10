import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import type { Appliance } from '@/types'

export function ApplianceInfo({ appliance }: { appliance: Appliance }) {
  const lifeYears = appliance.life_remaining_years
  const lifePct = appliance.life_remaining_pct ?? 100
  const lifeColor = lifeYears != null
    ? lifeYears > 2 ? 'bg-green-500' : lifeYears > 1 ? 'bg-orange-500' : 'bg-red-500'
    : 'bg-green-500'
  const lifeTextColor = lifeYears != null
    ? lifeYears > 2 ? 'text-green-600 dark:text-green-400' : lifeYears > 1 ? 'text-orange-600 dark:text-orange-400' : 'text-red-600 dark:text-red-400'
    : ''

  return (
    <Card className="md:col-span-2">
      <CardHeader><CardTitle>Details</CardTitle></CardHeader>
      <CardContent className="grid grid-cols-2 gap-4 text-sm">
        <div><Label className="text-muted-foreground">Status</Label><p><Badge variant={appliance.status === 'active' ? 'default' : 'secondary'}>{appliance.status}</Badge></p></div>
        <div><Label className="text-muted-foreground">Serial #</Label><p>{appliance.serial_number ?? '—'}</p></div>
        <div><Label className="text-muted-foreground">Purchase Date</Label><p>{appliance.purchase_date ? new Date(appliance.purchase_date).toLocaleDateString() : '—'}</p></div>
        <div><Label className="text-muted-foreground">Purchase Price</Label><p>{appliance.purchase_price != null ? `$${appliance.purchase_price.toFixed(2)}` : '—'}</p></div>
        <div><Label className="text-muted-foreground">Age</Label><p>{appliance.age_years != null ? `${appliance.age_years} years` : '—'}</p></div>
        <div><Label className="text-muted-foreground">Expected Lifespan</Label><p>{appliance.expected_lifespan_years ?? '—'} years</p></div>
        <div className="col-span-2">
          <Label className="text-muted-foreground">Life Remaining</Label>
          {appliance.life_remaining_years != null ? (
            <div className="space-y-1">
              <div className="h-2 w-full rounded-full bg-muted">
                <div className={`h-2 rounded-full ${lifeColor}`} style={{ width: `${lifePct}%` }} />
              </div>
              <p className={`text-xs ${lifeTextColor}`}>{appliance.life_remaining_years} years ({lifePct}%)</p>
            </div>
          ) : <p>—</p>}
        </div>
        <div className="col-span-2">
          <Label className="text-muted-foreground">Notes</Label>
          <p className="whitespace-pre-wrap">{appliance.notes ?? '—'}</p>
        </div>
      </CardContent>
    </Card>
  )
}

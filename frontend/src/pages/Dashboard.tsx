import { Link } from 'react-router-dom'
import { Home, Wrench, AlertTriangle, Calendar } from 'lucide-react'
import { useDashboardSummary } from '@/api/hooks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

export function Dashboard() {
  const { data, isLoading } = useDashboardSummary()

  if (isLoading || !data) return <p>Loading...</p>

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Dashboard</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex-row items-center gap-2 space-y-0">
            <Wrench className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-sm font-medium">Properties</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{data.property_count}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-center gap-2 space-y-0">
            <Calendar className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-sm font-medium">Appliances</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{data.appliance_count}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex-row items-center gap-2 space-y-0">
            <AlertTriangle className="h-5 w-5 text-muted-foreground" />
            <CardTitle className="text-sm font-medium">Active Slots</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{data.slot_count}</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Properties</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.properties?.length === 0 && <p className="text-muted-foreground text-sm">No properties yet.</p>}
            {data.properties?.map((p: any) => (
              <Link key={p.id} to={`/properties/${p.id}`} className="flex items-center gap-3 rounded-md border p-3 hover:bg-muted transition-colors">
                {p.photo_url ? (
                  <img src={`/files/photos/${p.photo_url}`} alt="" className="h-10 w-10 shrink-0 rounded object-cover" />
                ) : (
                  <div className="h-10 w-10 shrink-0 rounded bg-muted flex items-center justify-center">
                    <Home className="h-5 w-5 text-muted-foreground" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-medium truncate">{p.name}</p>
                  {p.address && <p className="text-sm text-muted-foreground truncate">{p.address}</p>}
                </div>
              </Link>
            ))}
            <Link to="/properties" className="block text-sm text-blue-500 hover:underline mt-2">
              Manage properties →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Appliances</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.slots?.length === 0 && <p className="text-muted-foreground text-sm">No appliances yet.</p>}
            {data.slots?.slice(0, 10).map((slot: any) => slot.current_appliance && (
              <Link
                key={slot.current_appliance.id}
                to={`/slots/${slot.id}`}
                className="flex items-center justify-between rounded-md border p-3 hover:bg-muted transition-colors"
              >
                <div>
                  <p className="font-medium text-sm">{slot.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {slot.current_appliance.brand} {slot.current_appliance.model}
                  </p>
                </div>
                <Badge variant={slot.current_appliance.age_years && slot.current_appliance.age_years > 10 ? 'destructive' : 'secondary'}>
                  {slot.current_appliance.age_years ? `${slot.current_appliance.age_years}y` : 'New'}
                </Badge>
              </Link>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

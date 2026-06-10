import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Plus, ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import { useProperty, useSlots, useCreateSlot, useDeleteSlot } from '@/api/hooks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Modal } from '@/components/ui/modal'
import { Badge } from '@/components/ui/badge'

export function PropertyDetail() {
  const { id } = useParams<{ id: string }>()
  const propertyId = Number(id)
  const navigate = useNavigate()
  const { data: property } = useProperty(propertyId)
  const { data: slots } = useSlots(propertyId)
  const createSlot = useCreateSlot()
  const deleteSlot = useDeleteSlot()

  const [showCreate, setShowCreate] = useState(false)
  const [slotName, setSlotName] = useState('')

  const handleCreateSlot = async () => {
    if (!slotName.trim()) return
    await createSlot.mutateAsync({ propertyId, name: slotName })
    setSlotName('')
    setShowCreate(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate('/properties')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{property?.name ?? 'Loading...'}</h1>
          {property?.address && <p className="text-muted-foreground text-sm">{property.address}</p>}
        </div>
        <Button onClick={() => setShowCreate(true)}><Plus className="h-4 w-4" /> Add Slot</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {slots?.map(slot => (
          <Card key={slot.id}>
            <CardHeader className="flex-row items-start justify-between space-y-0">
              <Link to={`/slots/${slot.id}`} className="hover:underline flex-1">
                <CardTitle className="text-base">{slot.name}</CardTitle>
              </Link>
              <Button variant="ghost" size="sm" onClick={() => deleteSlot.mutate(slot.id)}>
                <Trash2 className="h-3 w-3" />
              </Button>
            </CardHeader>
            <CardContent>
              {slot.current_appliance ? (
                <div className="space-y-1">
                  <p className="text-sm font-medium">
                    {slot.current_appliance.brand ?? '?'} {slot.current_appliance.model ?? ''}
                  </p>
                  <div className="flex items-center gap-2">
                    <Badge variant={slot.current_appliance.status === 'active' ? 'default' : 'secondary'}>
                      {slot.current_appliance.status}
                    </Badge>
                    {slot.current_appliance.age_years != null && (
                      <span className="text-xs text-muted-foreground">{slot.current_appliance.age_years} yrs</span>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No appliance installed</p>
              )}
              <p className="text-xs text-muted-foreground mt-2">{slot.appliance_count} appliance(s) in history</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Add Slot">
        <div className="space-y-4">
          <div>
            <Label>Slot Name</Label>
            <Input value={slotName} onChange={e => setSlotName(e.target.value)} placeholder="Kitchen Refrigerator" />
          </div>
          <Button onClick={handleCreateSlot} className="w-full">Create</Button>
        </div>
      </Modal>
    </div>
  )
}

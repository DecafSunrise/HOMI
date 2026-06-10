import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Plus, Clock, DollarSign, Settings } from 'lucide-react'
import { useQuery } from '@tanstack/react-query'
import { useSlot, useAppliances, useCreateAppliance } from '@/api/hooks'
import { api } from '@/api/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { Modal } from '@/components/ui/modal'
import { Badge } from '@/components/ui/badge'

const CATEGORIES = [
  { value: '', label: 'None' },
  { value: 'refrigerator', label: 'Refrigerator' },
  { value: 'oven', label: 'Oven/Range' },
  { value: 'dishwasher', label: 'Dishwasher' },
  { value: 'microwave', label: 'Microwave' },
  { value: 'washer', label: 'Washer' },
  { value: 'dryer', label: 'Dryer' },
  { value: 'hvac', label: 'HVAC' },
  { value: 'furnace', label: 'Furnace' },
  { value: 'water_heater', label: 'Water Heater' },
  { value: 'roof', label: 'Roof' },
  { value: 'gutters', label: 'Gutters' },
  { value: 'garage_door_opener', label: 'Garage Door Opener' },
  { value: 'other', label: 'Other' },
]

export function SlotDetail() {
  const { id } = useParams<{ id: string }>()
  const slotId = Number(id)
  const navigate = useNavigate()
  const { data: slot, refetch: refetchSlot } = useSlot(slotId)
  const { data: appliances } = useAppliances(slotId)
  const createAppliance = useCreateAppliance()

  const [showCreate, setShowCreate] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const { data: lifespanDefaults } = useQuery({
    queryKey: ['lifespan-defaults'],
    queryFn: () => api.getLifespanDefaults(),
  })
  const [form, setForm] = useState({
    brand: '', model: '', serial_number: '',
    purchase_date: '', purchase_price: '', expected_lifespan_years: '',
    notes: '',
  })
  const [editForm, setEditForm] = useState({ name: '', category: '' })

  useEffect(() => {
    const cat = slot?.category
    if (cat && lifespanDefaults?.[cat] && !form.expected_lifespan_years) {
      setForm(f => ({ ...f, expected_lifespan_years: String(lifespanDefaults[cat]) }))
    }
  }, [slot?.category, lifespanDefaults])

  const handleCreate = async () => {
    await createAppliance.mutateAsync({
      slotId,
      brand: form.brand || null,
      model: form.model || null,
      serial_number: form.serial_number || null,
      purchase_date: form.purchase_date || null,
      purchase_price: form.purchase_price ? Number(form.purchase_price) : null,
      expected_lifespan_years: form.expected_lifespan_years ? Number(form.expected_lifespan_years) : null,
      notes: form.notes || null,
    })
    setShowCreate(false)
    setForm({ brand: '', model: '', serial_number: '', purchase_date: '', purchase_price: '', expected_lifespan_years: '', notes: '' })
  }

  const openEdit = () => {
    setEditForm({ name: slot?.name ?? '', category: slot?.category ?? '' })
    setShowEdit(true)
  }

  const handleEdit = async () => {
    await api.updateSlot(slotId, {
      name: editForm.name || undefined,
      category: editForm.category || null,
    })
    setShowEdit(false)
    refetchSlot()
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{slot?.name ?? 'Loading...'}</h1>
          {slot?.category && <p className="text-sm text-muted-foreground capitalize">{slot.category.replace('_', ' ')}</p>}
        </div>
        <Button variant="outline" size="sm" onClick={openEdit}><Settings className="h-4 w-4" /> Edit</Button>
        <Button onClick={() => setShowCreate(true)}><Plus className="h-4 w-4" /> Install Appliance</Button>
      </div>

      {/* Timeline / Lineage */}
      <Card>
        <CardHeader>
          <CardTitle>Lineage</CardTitle>
        </CardHeader>
        <CardContent>
          {!appliances?.length && <p className="text-muted-foreground text-sm">No appliances recorded in this slot yet.</p>}
          <div className="space-y-0">
            {appliances?.map((a, i) => (
              <div key={a.id} className="flex gap-4 pb-4 relative">
                <div className="flex flex-col items-center">
                  <div className={`w-3 h-3 rounded-full border-2 ${a.status === 'active' ? 'bg-green-500 border-green-500' : 'bg-muted border-border'}`} />
                  {i < (appliances?.length ?? 0) - 1 && <div className="w-0.5 flex-1 bg-border mt-1" />}
                </div>
                <div className={`flex-1 pb-2 ${a.status === 'removed' ? 'opacity-50' : ''}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium">
                        {a.brand ?? 'Unknown'} {a.model ?? ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={a.status === 'active' ? 'default' : 'secondary'}>{a.status}</Badge>
                      <Button variant="ghost" size="sm" onClick={() => navigate(`/appliances/${a.id}`)}>
                        Details
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground mt-1">
                    {a.age_years != null && <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {a.age_years} yrs</span>}
                    {a.purchase_price != null && <span className="flex items-center gap-1"><DollarSign className="h-3 w-3" /> ${a.purchase_price}</span>}
                    {a.purchase_date && <span>Installed: {new Date(a.purchase_date).toLocaleDateString()}</span>}
                    {a.removed_at && <span>Removed: {new Date(a.removed_at).toLocaleDateString()}</span>}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Install New Appliance" className="max-w-lg">
        <div className="space-y-3 max-h-[70vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Brand</Label>
              <Input value={form.brand} onChange={e => setForm(f => ({ ...f, brand: e.target.value }))} />
            </div>
            <div>
              <Label>Model</Label>
              <Input value={form.model} onChange={e => setForm(f => ({ ...f, model: e.target.value }))} />
            </div>
          </div>
          <div>
            <Label>Serial #</Label>
            <Input value={form.serial_number} onChange={e => setForm(f => ({ ...f, serial_number: e.target.value }))} />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <Label>Purchase Date</Label>
              <Input type="date" value={form.purchase_date} onChange={e => setForm(f => ({ ...f, purchase_date: e.target.value }))} />
            </div>
            <div>
              <Label>Price ($)</Label>
              <Input type="number" value={form.purchase_price} onChange={e => setForm(f => ({ ...f, purchase_price: e.target.value }))} />
            </div>
            <div>
              <Label>Lifespan (yrs)</Label>
              <Input type="number" value={form.expected_lifespan_years} onChange={e => setForm(f => ({ ...f, expected_lifespan_years: e.target.value }))} />
            </div>
          </div>
          <div>
            <Label>Notes</Label>
            <Textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} />
          </div>
          <Button onClick={handleCreate} className="w-full">Install</Button>
        </div>
      </Modal>

      <Modal open={showEdit} onClose={() => setShowEdit(false)} title="Edit Slot">
        <div className="space-y-3">
          <div>
            <Label>Name</Label>
            <Input value={editForm.name} onChange={e => setEditForm(f => ({ ...f, name: e.target.value }))} />
          </div>
          <div>
            <Label>Category</Label>
            <Select options={CATEGORIES} value={editForm.category} onChange={e => setEditForm(f => ({ ...f, category: e.target.value }))} />
          </div>
          <Button onClick={handleEdit} className="w-full">Save</Button>
        </div>
      </Modal>
    </div>
  )
}

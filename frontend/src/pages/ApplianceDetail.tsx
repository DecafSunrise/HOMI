import { useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Pencil, Trash2, Plus, Camera, Check, Upload } from 'lucide-react'
import { useAppliance, usePhotos, useMaintenance, useUpdateAppliance, useDeleteAppliance, useCreateMaintenanceTask, useCompleteMaintenanceTask, useDeleteMaintenanceTask } from '@/api/hooks'
import { useQueryClient } from '@tanstack/react-query'
import { api } from '@/api/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { Modal } from '@/components/ui/modal'

export function ApplianceDetail() {
  const { id } = useParams<{ id: string }>()
  const applianceId = Number(id)
  const navigate = useNavigate()
  const { data: appliance, isLoading } = useAppliance(applianceId)
  const { data: photos } = usePhotos(applianceId)
  const { data: maintenance } = useMaintenance(applianceId)
  const updateAppliance = useUpdateAppliance()
  const deleteAppliance = useDeleteAppliance()
  const createTask = useCreateMaintenanceTask()
  const completeTask = useCompleteMaintenanceTask()
  const deleteTask = useDeleteMaintenanceTask()

  const [showEdit, setShowEdit] = useState(false)
  const [showAddTask, setShowAddTask] = useState(false)
  const [taskDesc, setTaskDesc] = useState('')
  const [taskInterval, setTaskInterval] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const qc = useQueryClient()

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    await api.uploadPhoto(applianceId, file)
    qc.invalidateQueries({ queryKey: ['photos', applianceId] })
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  if (isLoading || !appliance) return <p>Loading...</p>

  const lifePct = appliance.life_remaining_pct ?? 100
  const lifeColor = lifePct > 50 ? 'bg-green-500' : lifePct > 25 ? 'bg-yellow-500' : 'bg-red-500'

  const handleDelete = async () => {
    if (!confirm('Delete this appliance? This cannot be undone.')) return
    await deleteAppliance.mutateAsync(applianceId)
    navigate(-1)
  }

  const handleAddTask = async () => {
    if (!taskDesc.trim()) return
    await createTask.mutateAsync({
      applianceId,
      description: taskDesc,
      interval_days: taskInterval ? Number(taskInterval) : null,
    })
    setTaskDesc('')
    setTaskInterval('')
    setShowAddTask(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">
            {appliance.brand ?? 'Unknown'} {appliance.model ?? ''}
          </h1>
          {appliance.category && <p className="text-sm text-muted-foreground capitalize">{appliance.category.replace('_', ' ')}</p>}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowEdit(true)}><Pencil className="h-4 w-4" /> Edit</Button>
          <Button variant="destructive" size="sm" onClick={handleDelete}><Trash2 className="h-4 w-4" /></Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Info */}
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
                  <p className="text-xs text-muted-foreground">{appliance.life_remaining_years} years ({lifePct}%)</p>
                </div>
              ) : <p>—</p>}
            </div>
            <div className="col-span-2">
              <Label className="text-muted-foreground">Notes</Label>
              <p className="whitespace-pre-wrap">{appliance.notes ?? '—'}</p>
            </div>
          </CardContent>
        </Card>

        {/* Photos */}
        <Card>
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle>Photos</CardTitle>
            <Button size="sm" variant="outline" onClick={() => fileInputRef.current?.click()}>
              <Camera className="h-4 w-4" /> Upload
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleUploadPhoto}
            />
          </CardHeader>
          <CardContent className="space-y-2">
            {photos?.length === 0 && <p className="text-sm text-muted-foreground">No photos.</p>}
            {photos?.map(photo => (
              <div key={photo.id} className="relative rounded-md overflow-hidden border group">
                <img
                  src={`/files/photos/${photo.file_path}`}
                  alt={photo.caption ?? ''}
                  className="w-full h-32 object-cover"
                />
                {photo.is_primary && <Badge className="absolute top-1 right-1">Primary</Badge>}
                {photo.caption && <p className="text-xs p-1 text-muted-foreground">{photo.caption}</p>}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Maintenance Tasks */}
      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle>Maintenance Tasks</CardTitle>
          <Button size="sm" onClick={() => setShowAddTask(true)}><Plus className="h-4 w-4" /> Add Task</Button>
        </CardHeader>
        <CardContent className="space-y-2">
          {maintenance?.length === 0 && <p className="text-sm text-muted-foreground">No maintenance tasks.</p>}
          {maintenance?.map(task => (
            <div key={task.id} className={`flex items-center justify-between rounded-md border p-3 ${task.overdue ? 'border-red-500' : ''}`}>
              <div>
                <p className="text-sm font-medium">{task.description}</p>
                <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                  {task.interval_days && <span>Every {task.interval_days} days</span>}
                  {task.last_completed_at && <span>Last: {new Date(task.last_completed_at).toLocaleDateString()}</span>}
                  {task.next_due_at && (
                    <span className={task.overdue ? 'text-red-500 font-semibold' : ''}>
                      Due: {new Date(task.next_due_at).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" onClick={() => completeTask.mutate(task.id)} title="Mark complete">
                  <Check className="h-4 w-4 text-green-500" />
                </Button>
                <Button variant="ghost" size="sm" onClick={() => deleteTask.mutate(task.id)}>
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Edit Modal */}
      <Modal open={showEdit} onClose={() => setShowEdit(false)} title="Edit Appliance">
        <div className="space-y-3">
          <ApplianceFormValues appliance={appliance} onSave={async (data) => {
            await updateAppliance.mutateAsync({ id: applianceId, ...data })
            setShowEdit(false)
          }} />
        </div>
      </Modal>

      {/* Add Task Modal */}
      <Modal open={showAddTask} onClose={() => setShowAddTask(false)} title="Add Maintenance Task">
        <div className="space-y-3">
          <div>
            <Label>Description</Label>
            <Input value={taskDesc} onChange={e => setTaskDesc(e.target.value)} placeholder="Replace air filter" />
          </div>
          <div>
            <Label>Interval (days)</Label>
            <Input type="number" value={taskInterval} onChange={e => setTaskInterval(e.target.value)} placeholder="180" />
          </div>
          <Button onClick={handleAddTask} className="w-full">Add Task</Button>
        </div>
      </Modal>
    </div>
  )
}

function ApplianceFormValues({ appliance, onSave }: { appliance: any; onSave: (data: any) => void }) {
  const [f, setF] = useState({
    brand: appliance.brand ?? '',
    model: appliance.model ?? '',
    serial_number: appliance.serial_number ?? '',
    purchase_date: appliance.purchase_date ?? '',
    purchase_price: appliance.purchase_price?.toString() ?? '',
    expected_lifespan_years: appliance.expected_lifespan_years?.toString() ?? '',
    notes: appliance.notes ?? '',
  })
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Brand</Label><Input value={f.brand} onChange={e => setF(p => ({ ...p, brand: e.target.value }))} /></div>
        <div><Label>Model</Label><Input value={f.model} onChange={e => setF(p => ({ ...p, model: e.target.value }))} /></div>
      </div>
      <div><Label>Serial #</Label><Input value={f.serial_number} onChange={e => setF(p => ({ ...p, serial_number: e.target.value }))} /></div>
      <div className="grid grid-cols-2 gap-3">
        <div><Label>Purchase Date</Label><Input type="date" value={f.purchase_date} onChange={e => setF(p => ({ ...p, purchase_date: e.target.value }))} /></div>
        <div><Label>Price ($)</Label><Input type="number" value={f.purchase_price} onChange={e => setF(p => ({ ...p, purchase_price: e.target.value }))} /></div>
      </div>
      <div><Label>Expected Lifespan (yrs)</Label><Input type="number" value={f.expected_lifespan_years} onChange={e => setF(p => ({ ...p, expected_lifespan_years: e.target.value }))} /></div>
      <div><Label>Notes</Label><Textarea value={f.notes} onChange={e => setF(p => ({ ...p, notes: e.target.value }))} /></div>
      <Button onClick={() => onSave({
        brand: f.brand || null,
        model: f.model || null,
        serial_number: f.serial_number || null,
        purchase_date: f.purchase_date || null,
        purchase_price: f.purchase_price ? Number(f.purchase_price) : null,
        expected_lifespan_years: f.expected_lifespan_years ? Number(f.expected_lifespan_years) : null,
        notes: f.notes || null,
      })} className="w-full">Save</Button>
    </div>
  )
}

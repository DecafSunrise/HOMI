import { useRef, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, Pencil, Trash2 } from 'lucide-react'
import { useAppliance, usePhotos, useMaintenance, useUpdateAppliance, useDeleteAppliance, useCreateMaintenanceTask, useCompleteMaintenanceTask, useDeleteMaintenanceTask, useRepairs, useCreateRepair, useDeleteRepair } from '@/api/hooks'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '@/api/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Modal } from '@/components/ui/modal'
import { ApplianceInfo } from '@/components/appliance/ApplianceInfo'
import { AppliancePhotos } from '@/components/appliance/AppliancePhotos'
import { MaintenanceSection } from '@/components/appliance/MaintenanceSection'
import { RepairsSection } from '@/components/appliance/RepairsSection'
import { DocumentsSection } from '@/components/appliance/DocumentsSection'

export function ApplianceDetail() {
  const { id } = useParams<{ id: string }>()
  const applianceId = Number(id)
  const navigate = useNavigate()
  const { data: appliance, isLoading } = useAppliance(applianceId)
  const { data: photos } = usePhotos(applianceId)
  const { data: maintenance } = useMaintenance(applianceId)
  const { data: repairs } = useRepairs(applianceId)
  const { data: documents } = useQuery({
    queryKey: ['documents', applianceId],
    queryFn: () => api.getDocuments(applianceId),
    enabled: !!applianceId,
  })
  const updateAppliance = useUpdateAppliance()
  const deleteAppliance = useDeleteAppliance()
  const createTask = useCreateMaintenanceTask()
  const completeTask = useCompleteMaintenanceTask()
  const deleteTask = useDeleteMaintenanceTask()
  const createRepair = useCreateRepair()
  const deleteRepair = useDeleteRepair()

  const [showEdit, setShowEdit] = useState(false)
  const [showAddTask, setShowAddTask] = useState(false)
  const [taskDesc, setTaskDesc] = useState('')
  const [taskInterval, setTaskInterval] = useState('')
  const [showAddRepair, setShowAddRepair] = useState(false)
  const [repairForm, setRepairForm] = useState({ repair_date: '', description: '', cost: '', vendor: '', notes: '' })
  const [showAddDoc, setShowAddDoc] = useState(false)
  const [docTitle, setDocTitle] = useState('')
  const [docType, setDocType] = useState('warranty')
  const [docFile, setDocFile] = useState<File | null>(null)
  const [docUploadError, setDocUploadError] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)
  const qc = useQueryClient()

  const totalRepairCost = repairs?.reduce((s, r) => s + (r.cost ?? 0), 0) ?? 0

  const handleAddRepair = async () => {
    if (!repairForm.repair_date || !repairForm.description.trim()) return
    await createRepair.mutateAsync({
      applianceId,
      repair_date: repairForm.repair_date,
      description: repairForm.description,
      cost: repairForm.cost ? Number(repairForm.cost) : null,
      vendor: repairForm.vendor || null,
      notes: repairForm.notes || null,
    })
    setRepairForm({ repair_date: '', description: '', cost: '', vendor: '', notes: '' })
    setShowAddRepair(false)
  }

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    await api.uploadPhoto(applianceId, file)
    qc.invalidateQueries({ queryKey: ['photos', applianceId] })
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleAddDocument = async () => {
    if (!docFile) return
    setDocUploadError('')
    try {
      await api.uploadDocument(applianceId, docFile, docTitle || undefined, docType || undefined)
      qc.invalidateQueries({ queryKey: ['documents', applianceId] })
      setShowAddDoc(false)
      setDocTitle('')
      setDocType('warranty')
      setDocFile(null)
    } catch (e: any) {
      setDocUploadError(e?.message ?? 'Upload failed')
    }
  }

  if (isLoading || !appliance) return <p>Loading...</p>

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
        <ApplianceInfo appliance={appliance} />
        <AppliancePhotos photos={photos} onUpload={() => fileInputRef.current?.click()} />
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleUploadPhoto}
      />

      <MaintenanceSection
        tasks={maintenance}
        onAdd={() => setShowAddTask(true)}
        onComplete={(id) => completeTask.mutate(id)}
        onDelete={(id) => deleteTask.mutate(id)}
      />

      <RepairsSection
        repairs={repairs}
        totalCost={totalRepairCost}
        onAdd={() => setShowAddRepair(true)}
        onDelete={(id) => deleteRepair.mutate(id)}
      />

      <DocumentsSection
        documents={documents}
        onAdd={() => setShowAddDoc(true)}
        onDelete={async (id) => {
          await api.deleteDocument(id)
          qc.invalidateQueries({ queryKey: ['documents', applianceId] })
        }}
      />

      <Modal open={showEdit} onClose={() => setShowEdit(false)} title="Edit Appliance">
        <div className="space-y-3">
          <ApplianceFormValues appliance={appliance} onSave={async (data) => {
            await updateAppliance.mutateAsync({ id: applianceId, ...data })
            setShowEdit(false)
          }} />
        </div>
      </Modal>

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

      <Modal open={showAddDoc} onClose={() => { setShowAddDoc(false); setDocUploadError('') }} title="Add Document">
        <div className="space-y-3">
          <div>
            <Label>File</Label>
            <Input
              type="file"
              key={String(showAddDoc)}
              onChange={e => { setDocFile(e.target.files?.[0] ?? null); setDocUploadError('') }}
            />
          </div>
          <div>
            <Label>Title</Label>
            <Input value={docTitle} onChange={e => setDocTitle(e.target.value)} placeholder="Warranty Certificate" />
          </div>
          <div>
            <Label>Type</Label>
            <select
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              value={docType}
              onChange={e => setDocType(e.target.value)}
            >
              <option value="warranty">Warranty</option>
              <option value="purchase_receipt">Purchase Receipt</option>
              <option value="manual">Manual</option>
              <option value="other">Other</option>
            </select>
          </div>
          {docUploadError && <p className="text-sm text-red-500">{docUploadError}</p>}
          <Button onClick={handleAddDocument} className="w-full" disabled={!docFile}>Upload</Button>
        </div>
      </Modal>

      <Modal open={showAddRepair} onClose={() => setShowAddRepair(false)} title="Log Repair">
        <div className="space-y-3">
          <div>
            <Label>Date</Label>
            <Input type="date" value={repairForm.repair_date} onChange={e => setRepairForm(f => ({ ...f, repair_date: e.target.value }))} />
          </div>
          <div>
            <Label>Description</Label>
            <Input value={repairForm.description} onChange={e => setRepairForm(f => ({ ...f, description: e.target.value }))} placeholder="Replaced compressor" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label>Cost ($)</Label>
              <Input type="number" value={repairForm.cost} onChange={e => setRepairForm(f => ({ ...f, cost: e.target.value }))} />
            </div>
            <div>
              <Label>Vendor</Label>
              <Input value={repairForm.vendor} onChange={e => setRepairForm(f => ({ ...f, vendor: e.target.value }))} placeholder="ABC Plumbing" />
            </div>
          </div>
          <div>
            <Label>Notes</Label>
            <Textarea value={repairForm.notes} onChange={e => setRepairForm(f => ({ ...f, notes: e.target.value }))} />
          </div>
          <Button onClick={handleAddRepair} className="w-full">Log Repair</Button>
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

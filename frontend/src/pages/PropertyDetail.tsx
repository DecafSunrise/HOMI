import { useRef, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { Plus, ArrowLeft, Pencil, Trash2, Camera } from 'lucide-react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useProperty, useSlots, useCreateSlot, useDeleteSlot } from '@/api/hooks'
import { api } from '@/api/client'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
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

export function PropertyDetail() {
  const { id } = useParams<{ id: string }>()
  const propertyId = Number(id)
  const navigate = useNavigate()
  const qc = useQueryClient()
  const { data: property } = useProperty(propertyId)
  const { data: slots } = useSlots(propertyId)
  const { data: photos } = useQuery({
    queryKey: ['property-photos', propertyId],
    queryFn: () => api.getPropertyPhotos(propertyId),
    enabled: !!propertyId,
  })
  const createSlot = useCreateSlot()
  const deleteSlot = useDeleteSlot()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [showCreate, setShowCreate] = useState(false)
  const [slotName, setSlotName] = useState('')
  const [slotCategory, setSlotCategory] = useState('')

  const handleCreateSlot = async () => {
    if (!slotName.trim()) return
    await createSlot.mutateAsync({ propertyId, name: slotName, category: slotCategory || null })
    setSlotName('')
    setSlotCategory('')
    setShowCreate(false)
  }

  const [uploadError, setUploadError] = useState('')

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadError('')
    try {
      await api.uploadPropertyPhoto(propertyId, file)
      qc.invalidateQueries({ queryKey: ['property-photos', propertyId] })
    } catch (err: any) {
      setUploadError(err.message ?? 'Upload failed')
    }
    if (fileInputRef.current) fileInputRef.current.value = ''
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

      {/* Property Photos */}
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
        <CardContent>
          {uploadError && <p className="text-sm text-destructive mb-2">{uploadError}</p>}
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {photos?.length === 0 && <p className="text-sm text-muted-foreground col-span-full">No photos.</p>}
            {photos?.map(photo => (
              <div key={photo.id} className="relative rounded-md overflow-hidden border group aspect-video">
                <img
                  src={`/files/photos/${photo.file_path}`}
                  alt={photo.caption ?? ''}
                  className="w-full h-full object-cover"
                />
                {photo.is_primary && <Badge className="absolute top-1 right-1">Primary</Badge>}
                {photo.caption && <p className="text-xs p-1 text-muted-foreground truncate">{photo.caption}</p>}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {slots?.map(slot => (
          <Card key={slot.id} className="overflow-hidden relative">
            {slot.current_appliance?.photo_url ? (
              <Link to={`/slots/${slot.id}`}>
                <div className="h-36 bg-muted">
                  <img src={`/files/photos/${slot.current_appliance.photo_url}`} alt={slot.name} className="w-full h-full object-cover" />
                </div>
              </Link>
            ) : (
              <div className="h-12" />
            )}
            {slot.category && (
                <span className="absolute top-2 right-2 text-xs text-muted-foreground capitalize px-2 py-0.5 rounded-full bg-muted/80">
                  {slot.category.replace('_', ' ')}
                </span>
              )}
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
          <div>
            <Label>Category</Label>
            <Select options={CATEGORIES} value={slotCategory} onChange={e => setSlotCategory(e.target.value)} />
          </div>
          <Button onClick={handleCreateSlot} className="w-full">Create</Button>
        </div>
      </Modal>
    </div>
  )
}

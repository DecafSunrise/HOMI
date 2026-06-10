import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pencil, Trash2, Camera } from 'lucide-react'
import { useProperties, useCreateProperty, useDeleteProperty, useUpdateProperty } from '@/api/hooks'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Modal } from '@/components/ui/modal'

export function Properties() {
  const { data: properties, isLoading } = useProperties()
  const createProp = useCreateProperty()
  const updateProp = useUpdateProperty()
  const deleteProp = useDeleteProperty()

  const [modal, setModal] = useState<{ mode: 'create' } | { mode: 'edit'; id: number; name: string; address: string | null } | null>(null)
  const [name, setName] = useState('')
  const [address, setAddress] = useState('')

  const openCreate = () => { setModal({ mode: 'create' }); setName(''); setAddress('') }
  const openEdit = (p: { id: number; name: string; address: string | null }) => { setModal({ mode: 'edit', ...p }); setName(p.name); setAddress(p.address ?? '') }

  const handleSave = async () => {
    if (!name.trim()) return
    if (modal?.mode === 'create') {
      await createProp.mutateAsync({ name, address: address || undefined })
    } else if (modal?.mode === 'edit') {
      await updateProp.mutateAsync({ id: modal.id, name, address: address || undefined })
    }
    setModal(null)
  }

  if (isLoading) return <p>Loading...</p>

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Properties</h1>
        <Button onClick={openCreate}><Plus className="h-4 w-4" /> Add Property</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {properties?.map(p => (
          <Card key={p.id} className="overflow-hidden">
            <Link to={`/properties/${p.id}`}>
              <div className="h-40 bg-muted flex items-center justify-center -mx-0">
                {p.photo_url ? (
                  <img src={`/files/photos/${p.photo_url}`} alt={p.name} className="w-full h-full object-cover" />
                ) : (
                  <Camera className="h-10 w-10 text-muted-foreground/40" />
                )}
              </div>
            </Link>
            <CardHeader className="flex-row items-start justify-between space-y-0">
              <div>
                <Link to={`/properties/${p.id}`} className="hover:underline">
                  <CardTitle>{p.name}</CardTitle>
                </Link>
                {p.address && <p className="text-sm text-muted-foreground mt-1">{p.address}</p>}
              </div>
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" onClick={() => openEdit(p)}><Pencil className="h-3 w-3" /></Button>
                <Button variant="ghost" size="sm" onClick={() => deleteProp.mutate(p.id)}><Trash2 className="h-3 w-3" /></Button>
              </div>
            </CardHeader>
          </Card>
        ))}
      </div>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.mode === 'create' ? 'Add Property' : 'Edit Property'}>
        <div className="space-y-4">
          <div>
            <Label>Name</Label>
            <Input value={name} onChange={e => setName(e.target.value)} placeholder="My Home" />
          </div>
          <div>
            <Label>Address</Label>
            <Textarea value={address} onChange={e => setAddress(e.target.value)} placeholder="123 Main St" />
          </div>
          <Button onClick={handleSave} className="w-full">
            {modal?.mode === 'create' ? 'Create' : 'Save'}
          </Button>
        </div>
      </Modal>
    </div>
  )
}

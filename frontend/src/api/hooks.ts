import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from './client'

// ── Properties ──

export function useProperties() {
  return useQuery({ queryKey: ['properties'], queryFn: api.getProperties })
}

export function useProperty(id: number) {
  return useQuery({ queryKey: ['property', id], queryFn: () => api.getProperty(id), enabled: !!id })
}

export function useCreateProperty() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: api.createProperty, onSuccess: () => qc.invalidateQueries({ queryKey: ['properties'] }) })
}

export function useUpdateProperty() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ id, ...d }: { id: number } & Parameters<typeof api.updateProperty>[1]) => api.updateProperty(id, d), onSuccess: () => qc.invalidateQueries({ queryKey: ['properties'] }) })
}

export function useDeleteProperty() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: api.deleteProperty, onSuccess: () => qc.invalidateQueries({ queryKey: ['properties'] }) })
}

// ── Slots ──

export function useSlots(propertyId: number) {
  return useQuery({ queryKey: ['slots', propertyId], queryFn: () => api.getSlots(propertyId), enabled: !!propertyId })
}

export function useSlot(slotId: number) {
  return useQuery({ queryKey: ['slot', slotId], queryFn: () => api.getSlot(slotId), enabled: !!slotId })
}

export function useCreateSlot() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ propertyId, ...d }: { propertyId: number; name: string; category?: string | null }) => api.createSlot(propertyId, d), onSuccess: () => qc.invalidateQueries({ queryKey: ['slots'] }) })
}

export function useUpdateSlot() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ id, ...d }: { id: number } & Parameters<typeof api.updateSlot>[1]) => api.updateSlot(id, d), onSuccess: () => qc.invalidateQueries({ queryKey: ['slots'] }) })
}

export function useDeleteSlot() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: api.deleteSlot, onSuccess: () => qc.invalidateQueries({ queryKey: ['slots'] }) })
}

// ── Appliances ──

export function useAppliances(slotId: number) {
  return useQuery({ queryKey: ['appliances', slotId], queryFn: () => api.getAppliances(slotId), enabled: !!slotId })
}

export function useAppliance(id: number) {
  return useQuery({ queryKey: ['appliance', id], queryFn: () => api.getAppliance(id), enabled: !!id })
}

export function useCreateAppliance() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ slotId, ...d }: { slotId: number } & Parameters<typeof api.createAppliance>[1]) => api.createAppliance(slotId, d), onSuccess: () => qc.invalidateQueries({ queryKey: ['appliances'] }) })
}

export function useUpdateAppliance() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...d }: { id: number } & Parameters<typeof api.updateAppliance>[1]) => api.updateAppliance(id, d),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['appliances'] })
      qc.invalidateQueries({ queryKey: ['appliance'] })
    },
  })
}

export function useDeleteAppliance() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: api.deleteAppliance, onSuccess: () => qc.invalidateQueries({ queryKey: ['appliances'] }) })
}

// ── Maintenance ──

export function useMaintenance(applianceId: number) {
  return useQuery({ queryKey: ['maintenance', applianceId], queryFn: () => api.getMaintenance(applianceId), enabled: !!applianceId })
}

export function useCreateMaintenanceTask() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ applianceId, ...d }: { applianceId: number } & Parameters<typeof api.createMaintenance>[1]) => api.createMaintenance(applianceId, d), onSuccess: () => qc.invalidateQueries({ queryKey: ['maintenance'] }) })
}

export function useUpdateMaintenanceTask() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ id, ...d }: { id: number } & Parameters<typeof api.updateMaintenance>[1]) => api.updateMaintenance(id, d), onSuccess: () => qc.invalidateQueries({ queryKey: ['maintenance'] }) })
}

export function useDeleteMaintenanceTask() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: api.deleteMaintenance, onSuccess: () => qc.invalidateQueries({ queryKey: ['maintenance'] }) })
}

export function useCompleteMaintenanceTask() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: api.completeMaintenance, onSuccess: () => qc.invalidateQueries({ queryKey: ['maintenance'] }) })
}

// ── Photos ──

export function usePhotos(applianceId: number) {
  return useQuery({ queryKey: ['photos', applianceId], queryFn: () => api.getPhotos(applianceId), enabled: !!applianceId })
}

// ── Repairs ──

export function useRepairs(applianceId: number) {
  return useQuery({ queryKey: ['repairs', applianceId], queryFn: () => api.getRepairs(applianceId), enabled: !!applianceId })
}

export function useCreateRepair() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: ({ applianceId, ...d }: { applianceId: number } & Parameters<typeof api.createRepair>[1]) => api.createRepair(applianceId, d), onSuccess: () => qc.invalidateQueries({ queryKey: ['repairs'] }) })
}

export function useDeleteRepair() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: api.deleteRepair, onSuccess: () => qc.invalidateQueries({ queryKey: ['repairs'] }) })
}

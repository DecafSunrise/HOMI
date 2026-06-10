const BASE = '/api'

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${url}`, {
    headers: { 'Content-Type': 'application/json', ...options?.headers },
    ...options,
  })
  if (!res.ok) {
    const body = await res.text()
    throw new Error(`HTTP ${res.status}: ${body}`)
  }
  if (res.status === 204) return undefined as T
  return res.json()
}

export const api = {
  // Defaults
  getLifespanDefaults: () => request<Record<string, number>>('/defaults/lifespans'),
  // Properties
  getProperties: () => request<import('@/types').Property[]>('/properties'),
  getProperty: (id: number) => request<import('@/types').Property>(`/properties/${id}`),
  createProperty: (data: { name: string; address?: string }) =>
    request<import('@/types').Property>('/properties', { method: 'POST', body: JSON.stringify(data) }),
  updateProperty: (id: number, data: Partial<import('@/types').Property>) =>
    request<import('@/types').Property>(`/properties/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteProperty: (id: number) =>
    request<void>(`/properties/${id}`, { method: 'DELETE' }),

  // Slots
  getSlots: (propertyId: number) =>
    request<import('@/types').Slot[]>(`/properties/${propertyId}/slots`),
  getSlot: (slotId: number) => request<import('@/types').Slot>(`/slots/${slotId}`),
  createSlot: (propertyId: number, data: { name: string; category?: string | null }) =>
    request<import('@/types').Slot>(`/properties/${propertyId}/slots`, { method: 'POST', body: JSON.stringify(data) }),
  updateSlot: (slotId: number, data: { name?: string; category?: string | null }) =>
    request<import('@/types').Slot>(`/slots/${slotId}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteSlot: (slotId: number) => request<void>(`/slots/${slotId}`, { method: 'DELETE' }),

  // Appliances
  getAppliances: (slotId: number) =>
    request<import('@/types').Appliance[]>(`/slots/${slotId}/appliances`),
  getAppliance: (id: number) => request<import('@/types').Appliance>(`/appliances/${id}`),
  createAppliance: (slotId: number, data: Partial<import('@/types').Appliance>) =>
    request<import('@/types').Appliance>(`/slots/${slotId}/appliances`, { method: 'POST', body: JSON.stringify(data) }),
  updateAppliance: (id: number, data: Partial<import('@/types').Appliance>) =>
    request<import('@/types').Appliance>(`/appliances/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteAppliance: (id: number) => request<void>(`/appliances/${id}`, { method: 'DELETE' }),

  // Maintenance
  getMaintenance: (applianceId: number) =>
    request<import('@/types').MaintenanceTask[]>(`/appliances/${applianceId}/maintenance`),
  createMaintenance: (applianceId: number, data: Partial<import('@/types').MaintenanceTask>) =>
    request<import('@/types').MaintenanceTask>(`/appliances/${applianceId}/maintenance`, { method: 'POST', body: JSON.stringify(data) }),
  updateMaintenance: (taskId: number, data: Partial<import('@/types').MaintenanceTask>) =>
    request<import('@/types').MaintenanceTask>(`/maintenance/${taskId}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteMaintenance: (taskId: number) => request<void>(`/maintenance/${taskId}`, { method: 'DELETE' }),
  completeMaintenance: (taskId: number) =>
    request<import('@/types').MaintenanceTask>(`/maintenance/${taskId}/complete`, { method: 'POST' }),

  // Photos
  getPhotos: (applianceId: number) =>
    request<import('@/types').AppliancePhoto[]>(`/appliances/${applianceId}/photos`),
  uploadPhoto: (applianceId: number, file: File, caption?: string, isPrimary?: boolean) => {
    const form = new FormData()
    form.append('file', file)
    if (caption) form.append('caption', caption)
    if (isPrimary) form.append('is_primary', 'true')
    return fetch(`${BASE}/appliances/${applianceId}/photos`, { method: 'POST', body: form }).then(r => r.json())
  },
  deletePhoto: (photoId: number) => request<void>(`/photos/${photoId}`, { method: 'DELETE' }),

  // Property photos
  getPropertyPhotos: (propertyId: number) =>
    request<import('@/types').PropertyPhoto[]>(`/properties/${propertyId}/photos`),
  uploadPropertyPhoto: async (propertyId: number, file: File, caption?: string, isPrimary?: boolean) => {
    const form = new FormData()
    form.append('file', file)
    if (caption) form.append('caption', caption)
    if (isPrimary) form.append('is_primary', 'true')
    const res = await fetch(`${BASE}/properties/${propertyId}/photos`, { method: 'POST', body: form })
    if (!res.ok) {
      const body = await res.text()
      throw new Error(`HTTP ${res.status}: ${body}`)
    }
    return res.json()
  },

  // Repairs
  getRepairs: (applianceId: number) =>
    request<import('@/types').Repair[]>(`/appliances/${applianceId}/repairs`),
  createRepair: (applianceId: number, data: Partial<import('@/types').Repair>) =>
    request<import('@/types').Repair>(`/appliances/${applianceId}/repairs`, { method: 'POST', body: JSON.stringify(data) }),
  updateRepair: (repairId: number, data: Partial<import('@/types').Repair>) =>
    request<import('@/types').Repair>(`/repairs/${repairId}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteRepair: (repairId: number) => request<void>(`/repairs/${repairId}`, { method: 'DELETE' }),

  // Dashboard
  getDashboardSummary: () => request<any>('/dashboard/summary'),

  // Settings
  exportAll: () => request<any>('/settings/export'),
  clearDatabase: () => request<{ status: string }>('/settings/clear', { method: 'POST' }),
  getPdfUrl: (extended: boolean) => `${BASE}/settings/export-pdf?extended=${extended}`,

  // Documents
  getDocuments: (applianceId: number) =>
    request<import('@/types').ApplianceDocument[]>(`/appliances/${applianceId}/documents`),
  uploadDocument: async (applianceId: number, file: File, title?: string, docType?: string) => {
    const form = new FormData()
    form.append('file', file)
    if (title) form.append('title', title)
    if (docType) form.append('doc_type', docType)
    const res = await fetch(`${BASE}/appliances/${applianceId}/documents`, { method: 'POST', body: form })
    if (!res.ok) {
      const body = await res.text()
      throw new Error(`HTTP ${res.status}: ${body}`)
    }
    return res.json()
  },
  deleteDocument: (documentId: number) => request<void>(`/documents/${documentId}`, { method: 'DELETE' }),
}

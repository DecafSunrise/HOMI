export interface Property {
  id: number
  name: string
  address: string | null
  created_at: string
  updated_at: string
}

export interface ApplianceSummary {
  id: number
  brand: string | null
  model: string | null
  category: string | null
  status: string
  installed_at: string | null
  purchase_date: string | null
  age_years: number | null
}

export interface Slot {
  id: number
  property_id: number
  name: string
  created_at: string
  appliance_count: number
  current_appliance: ApplianceSummary | null
}

export interface Appliance {
  id: number
  slot_id: number
  brand: string | null
  model: string | null
  serial_number: string | null
  category: string | null
  purchase_date: string | null
  purchase_price: number | null
  expected_lifespan_years: number | null
  status: string
  notes: string | null
  installed_at: string | null
  removed_at: string | null
  created_at: string
  updated_at: string
  age_years: number | null
  life_remaining_years: number | null
  life_remaining_pct: number | null
}

export interface MaintenanceTask {
  id: number
  appliance_id: number
  description: string
  interval_days: number | null
  last_completed_at: string | null
  next_due_at: string | null
  notes: string | null
  created_at: string
  updated_at: string
  overdue: boolean
}

export interface AppliancePhoto {
  id: number
  appliance_id: number
  file_path: string
  caption: string | null
  is_primary: boolean
  uploaded_at: string
}

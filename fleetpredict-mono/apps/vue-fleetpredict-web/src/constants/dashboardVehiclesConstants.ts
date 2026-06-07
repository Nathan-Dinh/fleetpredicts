import type { VehicleStatus } from '@/types/vehicle'

export const STATUS_OPTIONS: { title: string; value: VehicleStatus }[] = [
  { title: 'Available', value: 'available' },
  { title: 'In Use', value: 'in_use' },
  { title: 'Maintenance', value: 'maintenance' },
  { title: 'Retired', value: 'retired' },
]

export const STATUS_FILTER_OPTIONS = [
  { title: 'Available', value: 'available' },
  { title: 'In Use', value: 'in_use' },
  { title: 'Maintenance', value: 'maintenance' },
  { title: 'Retired', value: 'retired' },
]

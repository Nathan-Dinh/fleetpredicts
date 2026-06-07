import type { VehicleStatus } from '@/types/vehicle'

export function formatVehicleName(v: { name: string; license_plate: string }): string {
  return `${v.name} (${v.license_plate})`
}

export function statusColor(status: VehicleStatus): string {
  const colorMap: Record<VehicleStatus, string> = {
    available: 'success',
    in_use: 'warning',
    maintenance: 'error',
    retired: 'grey',
  }
  return colorMap[status]
}

export function formatStatus(status: VehicleStatus): string {
  const labelMap: Record<VehicleStatus, string> = {
    available: 'Available',
    in_use: 'In Use',
    maintenance: 'Maintenance',
    retired: 'Retired',
  }
  return labelMap[status]
}

export function statusIcon(status: VehicleStatus): string {
  const iconMap: Record<VehicleStatus, string> = {
    available: 'mdi-check-circle',
    in_use: 'mdi-steering',
    maintenance: 'mdi-wrench',
    retired: 'mdi-archive',
  }
  return iconMap[status]
}

export function getVehicleAvatarClass(status: VehicleStatus): string {
  const classMap: Record<VehicleStatus, string> = {
    available: 'bg-gradient-to-br from-emerald-400 to-emerald-600',
    in_use: 'bg-gradient-to-br from-amber-400 to-orange-500',
    maintenance: 'bg-gradient-to-br from-red-400 to-rose-600',
    retired: 'bg-gradient-to-br from-gray-400 to-gray-500',
  }
  return classMap[status]
}

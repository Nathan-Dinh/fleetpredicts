import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Vehicle } from '@/types/vehicle'

export const useVehiclesStore = defineStore('vehicles', () => {
  const vehicles = ref<Vehicle[]>([])
  const totalVehicles = ref(0)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const availableVehicles = computed(() => vehicles.value.filter((v) => v.status === 'available'))
  const inUseVehicles = computed(() => vehicles.value.filter((v) => v.status === 'in_use'))

  return {
    vehicles,
    totalVehicles,
    isLoading,
    error,
    availableVehicles,
    inUseVehicles,
  }
})

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Trip, MonthlySnapshot } from '@/types/trip'

export const useTripsStore = defineStore('trips', () => {
  const trips = ref<Trip[]>([])
  const totalTrips = ref(0)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const recentTrips = computed(() => trips.value.slice(0, 5))

  const monthlySnapshot = computed((): MonthlySnapshot => {
    const now = new Date()
    const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
    const monthTrips = trips.value.filter((trip) => trip.date.startsWith(currentMonth))

    return {
      total_mileage: monthTrips.reduce((sum, trip) => sum + trip.distance_miles, 0),
      total_reimbursement: monthTrips.reduce(
        (sum, trip) => sum + (trip.distance_miles * trip.reimbursement_rate) / 100,
        0,
      ),
      trip_count: monthTrips.length,
      period: currentMonth,
    }
  })

  return {
    trips,
    totalTrips,
    isLoading,
    error,
    recentTrips,
    monthlySnapshot,
  }
})

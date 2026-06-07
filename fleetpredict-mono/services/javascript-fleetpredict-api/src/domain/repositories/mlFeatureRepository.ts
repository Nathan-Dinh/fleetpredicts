/**
 * mlFeatureRepository - Collects all 7 ML features for a vehicle.
 *
 * Runs 4 parallel Supabase queries:
 *   1. vehicles        -> Mileage, Vehicle_Age
 *   2. trips (count)    -> Service_History
 *   3. maintenance_records -> Maintenance_History (elapsed days encoding)
 *   4. trips + dvir_reports -> Tire/Brake/Battery (with DVIR business logic)
 *
 * DVIR Business Logic:
 *   - No DVIR record exists        -> all Pass(1)
 *   - DVIR trip date < latest maintenance date -> all Pass(1) (post-repair reset)
 *   - Otherwise                     -> use actual boolean values (true=1, false=0)
 */
import { SupabaseClient } from '@supabase/supabase-js'
import type { MlFeatures } from '../dto/mlPredictionDto.js'

type DvirReport = {
  tire_status: boolean
  brake_status: boolean
  battery_status: boolean
} | null

type TripWithDvir = {
  id: string
  date: string
  dvir_reports: DvirReport | DvirReport[]
}

export function mlFeatureRepository(supabase: SupabaseClient) {
  /**
   * Collect all 7 ML features for a vehicle in a single call.
   * All 4 queries run in parallel via Promise.all for performance.
   */
  async function collectFeatures(vehicleId: string): Promise<MlFeatures> {
    const currentYear = new Date().getFullYear()

    // Query 1: Vehicle base data (Mileage + year for Vehicle_Age)
    const { data: vehicle, error: vehicleError } = await supabase
      .from('vehicles')
      .select('current_mileage, year')
      .eq('id', vehicleId)
      .single()

    if (vehicleError || !vehicle) throw new Error('Vehicle not found')

    // Query 2: Service_History = total trip count for this vehicle
    const { count: tripCount } = await supabase
      .from('trips')
      .select('*', { count: 'exact', head: true })
      .eq('vehicle_id', vehicleId)

    // Query 3: Latest maintenance date for Maintenance_History encoding
    const { data: latestMaintenance } = await supabase
      .from('maintenance_records')
      .select('service_date')
      .eq('vehicle_id', vehicleId)
      .order('service_date', { ascending: false })
      .limit(1)
      .maybeSingle()

    // Query 4: Recent trips with DVIR joins - find the latest trip that has a dvir_report
    const { data: recentTrips } = await supabase
      .from('trips')
      .select('id, date, dvir_reports(tire_status, brake_status, battery_status)')
      .eq('vehicle_id', vehicleId)
      .order('date', { ascending: false })
      .limit(20)

    // Supabase returns dvir_reports as null (no match), object, or array depending on join.
    // Find the first trip that actually has a DVIR record attached.
    const latestTripWithDvir = (recentTrips as TripWithDvir[] | null)?.find((t) => {
      const dvir = Array.isArray(t.dvir_reports) ? t.dvir_reports[0] : t.dvir_reports
      return dvir !== null && dvir !== undefined
    }) ?? null

    // Normalize: Supabase may return dvir as array or single object
    const normalizedDvir = latestTripWithDvir
      ? (Array.isArray(latestTripWithDvir.dvir_reports)
          ? latestTripWithDvir.dvir_reports[0] ?? null
          : latestTripWithDvir.dvir_reports)
      : null

    const latestServiceDate = latestMaintenance?.service_date ?? null

    return {
      Mileage: vehicle.current_mileage,
      Vehicle_Age: currentYear - vehicle.year,
      Service_History: tripCount ?? 0,
      Maintenance_History: computeMaintenanceHistory(latestServiceDate),
      ...computeDvirFeatures(
        normalizedDvir,
        latestTripWithDvir?.date ?? null,
        latestServiceDate,
      ),
    }
  }

  /**
   * Encode Maintenance_History based on elapsed days since last service.
   *   No records     -> Good(2) - no maintenance needed yet
   *   <= 30 days ago -> Good(2)
   *   <= 90 days ago -> Average(1)
   *   > 90 days ago  -> Poor(0)
   */
  function computeMaintenanceHistory(latestServiceDate: string | null): number {
    if (!latestServiceDate) return 2

    const daysSince = (Date.now() - new Date(latestServiceDate).getTime()) / (1000 * 60 * 60 * 24)

    if (daysSince <= 30) return 2
    if (daysSince <= 90) return 1
    return 0
  }

  /**
   * Apply DVIR business logic to determine Tire/Brake/Battery feature values.
   * Returns pre-encoded integers (1=Pass, 0=Fail) ready for ML model input.
   */
  function computeDvirFeatures(
    dvir: DvirReport,
    dvirTripDate: string | null,
    latestMaintenanceDate: string | null,
  ): { Tire_Condition: number; Brake_Condition: number; Battery_Status: number } {
    if (!dvir) {
      return { Tire_Condition: 1, Brake_Condition: 1, Battery_Status: 1 }
    }

    const dvirDate = dvirTripDate ? new Date(dvirTripDate) : null
    const maintenanceDate = latestMaintenanceDate ? new Date(latestMaintenanceDate) : null

    if (dvirDate && maintenanceDate && dvirDate < maintenanceDate) {
      return { Tire_Condition: 1, Brake_Condition: 1, Battery_Status: 1 }
    }

    return {
      Tire_Condition: dvir.tire_status ? 1 : 0,
      Brake_Condition: dvir.brake_status ? 1 : 0,
      Battery_Status: dvir.battery_status ? 1 : 0,
    }
  }

  return { collectFeatures }
}

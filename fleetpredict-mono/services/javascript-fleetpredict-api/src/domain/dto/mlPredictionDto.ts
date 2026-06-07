/**
 * 7 ML features sent to fleetpredict-ml POST /predict.
 * All values are pre-encoded integers - no string encoding needed on the ML side.
 *
 * Sources:
 *   Mileage            - vehicles.current_mileage
 *   Vehicle_Age        - current_year - vehicles.year
 *   Service_History    - COUNT(*) of trips for the vehicle
 *   Maintenance_History - days since latest maintenance_records.service_date (Good=2, Average=1, Poor=0)
 *   Tire/Brake/Battery - latest dvir_reports with business logic (true=1 Pass, false=0 Fail)
 */
export interface MlFeatures {
  Mileage: number
  Vehicle_Age: number
  Service_History: number
  Maintenance_History: number
  Tire_Condition: number
  Brake_Condition: number
  Battery_Status: number
}

/**
 * Response from fleetpredict-ml POST /predict.
 * Maps to PredictResponse in fleetpredict-ml/src/api.py.
 */
export interface MlPredictResponse {
  probability: number
  prediction: number
  tier: string
  features_encoded: Record<string, number>
}

export const DASHBOARD_VEHICLE_HEADER = [
  { title: 'Vehicle', key: 'name', sortable: true },
  { title: 'VIN', key: 'vin', sortable: true },
  { title: 'Make', key: 'make', sortable: true },
  { title: 'Model', key: 'model', sortable: true },
  { title: 'Year', key: 'year', sortable: true },
  { title: 'License Plate', key: 'license_plate', sortable: true },
  { title: 'Status', key: 'status', sortable: true },
  { title: 'Mileage', key: 'current_mileage', sortable: true },
  { title: 'Safety Check', key: 'safety_check_current', sortable: false },
  { title: 'Actions', key: 'actions', sortable: false, width: 140 },
]

export const MAINTENANCE_SCHEDULE_HEADERS = [
  { title: 'Vehicle', key: 'name', sortable: true },
  { title: 'Last Maintenance', key: 'last_maintenance_date', sortable: true },
  { title: 'Next Due', key: 'next_maintenance_due', sortable: true },
  { title: 'Status', key: 'status', sortable: true },
  { title: 'Mileage', key: 'current_mileage', sortable: true },
]

export const DASHBOARD_TRIPS_HEADERS = [
  { title: 'Date', key: 'date', sortable: true, width: 150 },
  { title: 'Purpose', key: 'purpose', sortable: true },
  { title: 'Vehicle', key: 'vehicle_id', sortable: true },
  { title: 'Driver', key: 'driver', sortable: false },
  { title: 'Distance', key: 'distance_miles', sortable: true },
  { title: 'Reimbursement', key: 'reimbursement', sortable: true },
  { title: 'Actions', key: 'actions', sortable: false, width: 100 },
]

export const MEMBER_TRIP_HISTORY_HEADERS = [
  { title: 'Date', key: 'date', sortable: true, width: 150 },
  { title: 'Purpose', key: 'purpose', sortable: true },
  { title: 'Vehicle', key: 'vehicle', sortable: true },
  { title: 'Driver', key: 'driver', sortable: false },
  { title: 'Distance', key: 'distance_miles', sortable: true },
  { title: 'Reimbursement', key: 'reimbursement', sortable: false },
  { title: '', key: 'actions', sortable: false, width: 100 },
]

export const ORGANIZATION_TABLE_HEADERS = [
  { title: 'Member', key: 'member', sortable: false },
  { title: 'Role', key: 'role', sortable: true, width: '120px' },
  { title: '', key: 'actions', sortable: false, width: '48px', align: 'center' as const },
]

export const DVIR_REPORT_TABLE_HEADERS = [
  { title: 'Trip Date', key: 'date', sortable: true },
  { title: 'Purpose', key: 'purpose', sortable: true },
  { title: 'Driver', key: 'driver', sortable: false },
  { title: 'Tires', key: 'tire_status', sortable: false },
  { title: 'Brakes', key: 'brake_status', sortable: false },
  { title: 'Battery', key: 'battery_status', sortable: false },
  { title: 'Completed', key: 'completed_at', sortable: true },
]

export const SAFETY_CHECK_TABLE_HEADERS = [
  { title: 'Date', key: 'completed_at', sortable: true },
  { title: 'Items Passed', key: 'passed', sortable: false },
  { title: 'Status', key: 'status', sortable: false },
  { title: 'Mechanic', key: 'mechanic_name', sortable: false },
  { title: 'License #', key: 'mechanic_license', sortable: false },
]

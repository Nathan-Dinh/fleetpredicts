export interface SafetyCheckSubsection {
  id: string
  title: string
  items: { key: string; label: string }[]
}

export interface SafetyCheckSection {
  id: string
  title: string
  icon: string
  subsections: SafetyCheckSubsection[]
  items: { key: string; label: string }[]
}

// Based on Ontario O. Reg. 199/07 MTO periodic inspection requirements (every 6 months)
export const SAFETY_CHECK_SECTIONS: SafetyCheckSection[] = [
  {
    id: 'exterior',
    title: '1. Exterior Inspection',
    icon: 'mdi-truck',
    subsections: [
      {
        id: 'air_brakes',
        title: 'Air Brake System',
        items: [
          { key: 'air_pressure_buildup', label: 'Air pressure builds from 85 to 100 psi within 2 minutes' },
          { key: 'no_air_leaks', label: 'No audible air leaks detected' },
          { key: 'air_loss_rate', label: 'Air loss rate within limits (Class A: ≤28 kPa/min; Class D: ≤21 kPa/min)' },
          { key: 'pushrod_stroke', label: 'Pushrod stroke within adjustment limits' },
          { key: 'tractor_protection_valve', label: 'Tractor protection valve operational' },
          { key: 'low_air_warning', label: 'Low-air warning system activates at correct pressure' },
        ],
      },
      {
        id: 'doors_access',
        title: 'Doors & Access',
        items: [
          { key: 'doors_open', label: 'Occupant compartment doors open properly' },
          { key: 'doors_close', label: 'Cab/sleeper doors close and latch securely' },
        ],
      },
      {
        id: 'coupling',
        title: 'Coupling System',
        items: [
          { key: 'coupler_fasteners', label: 'No loose or missing fasteners on couplers/mounting' },
          { key: 'coupler_movement', label: 'Coupler movement within limits (fifth wheel: ≤½"; pintle hook: ≤3/8")' },
          { key: 'coupling_locked', label: 'Coupling mechanism fully engaged and locked' },
          { key: 'safety_chains', label: 'Safety chains/cables present, correct, and secured' },
        ],
      },
      {
        id: 'exhaust',
        title: 'Exhaust System',
        items: [
          { key: 'no_exhaust_leaks', label: 'No noticeable exhaust leaks' },
          { key: 'no_exhaust_in_cab', label: 'No exhaust gases entering occupant compartment' },
        ],
      },
      {
        id: 'frame_body',
        title: 'Frame & Body',
        items: [
          { key: 'frame_no_damage', label: 'No noticeable damage to frame or cargo body' },
          { key: 'frame_members', label: 'No visibly shifted, cracked, collapsing, or sagging frame members' },
        ],
      },
      {
        id: 'fuel_system',
        title: 'Fuel System',
        items: [
          { key: 'fuel_cap', label: 'Fuel tank cap present and secure' },
          { key: 'fuel_tank_mount', label: 'Fuel tank securely mounted' },
          { key: 'no_fuel_leaks', label: 'No dripping fuel leaks' },
        ],
      },
      {
        id: 'suspension',
        title: 'Suspension System',
        items: [
          { key: 'no_air_susp_leaks', label: 'No air leaks in air-suspension system' },
          { key: 'air_bags_ok', label: 'Air bags undamaged (not cut, bruised, cracked, or deflated)' },
          { key: 'leaf_springs', label: 'Leaf springs intact — no broken springs' },
          { key: 'susp_components', label: 'No missing, shifted, or contacting suspension components' },
          { key: 'susp_fasteners', label: 'No loose, missing, or broken fasteners or U-bolts' },
        ],
      },
      {
        id: 'tires',
        title: 'Tires',
        items: [
          { key: 'no_tire_leaks', label: 'No leaking tires' },
          { key: 'tire_tread_damage', label: 'No damaged tread or sidewall' },
          { key: 'tread_depth', label: 'Tread depth meets minimums (steer: ≥3 mm; others: ≥1.5 mm)' },
          { key: 'tire_clearance', label: 'Tires not contacting other tires or vehicle components' },
          { key: 'no_exposed_cords', label: 'No exposed cords in tread or sidewall' },
        ],
      },
      {
        id: 'wheels_hubs',
        title: 'Wheels, Hubs & Fasteners',
        items: [
          { key: 'hub_oil_level', label: 'Hub oil at or above minimum level' },
          { key: 'no_wheel_seal_leak', label: 'No leaking wheel seals' },
          { key: 'no_bearing_failure', label: 'No evidence of imminent wheel/hub/bearing failure' },
          { key: 'wheel_fasteners', label: 'All wheel fasteners present, tight, and effective' },
          { key: 'wheels_undamaged', label: 'Wheels and rims undamaged (no cracks or breaks)' },
        ],
      },
    ],
    get items() {
      return this.subsections.flatMap((s) => s.items)
    },
  },
  {
    id: 'in_cab',
    title: '2. In-Cab Check',
    icon: 'mdi-steering',
    subsections: [
      {
        id: 'gauges_controls',
        title: 'Gauges & Controls',
        items: [
          { key: 'all_gauges', label: 'All gauges functioning normally' },
          { key: 'air_pressure_gauge', label: 'Air pressure gauge working and within normal operating range' },
        ],
      },
      {
        id: 'cab_seat_belt',
        title: 'Seat & Restraints',
        items: [
          { key: 'driver_seat_secure', label: "Driver's seat secure and adjusts properly" },
          { key: 'seat_belt_working', label: 'Seat belt in working condition' },
        ],
      },
      {
        id: 'visibility',
        title: 'Visibility',
        items: [
          { key: 'cab_mirrors_ok', label: 'Mirrors clean, undamaged, and properly adjusted' },
          { key: 'windshield_clear', label: 'Windshield clear with no obstructions to driver view' },
        ],
      },
      {
        id: 'climate_controls',
        title: 'Climate & Safety Controls',
        items: [
          { key: 'heater_defroster', label: 'Heater/defroster controls operate in all positions' },
          { key: 'steering_secure', label: 'Steering wheel securely attached with normal response' },
          { key: 'wipers_washers', label: 'Wipers and washers functioning properly' },
        ],
      },
    ],
    get items() {
      return this.subsections.flatMap((s) => s.items)
    },
  },
  {
    id: 'interior',
    title: '3. Interior Inspection',
    icon: 'mdi-car-seat',
    subsections: [
      {
        id: 'driver_seat_interior',
        title: 'Driver Seat & Belts',
        items: [
          { key: 'seat_undamaged', label: 'Seat undamaged and maintains position while driving' },
          { key: 'seatbelt_secure', label: 'Seat belt/tether belt present, secure, and functioning' },
        ],
      },
      {
        id: 'emergency_equipment',
        title: 'Emergency Equipment',
        items: [
          { key: 'flares_present', label: 'Flares, lamps, or reflectors present and in good condition' },
        ],
      },
      {
        id: 'interior_climate',
        title: 'Heater & Defroster',
        items: [
          { key: 'heater_system_ok', label: 'Heater/defroster system operational' },
        ],
      },
      {
        id: 'interior_visibility',
        title: 'Glass & Mirrors',
        items: [
          { key: 'glass_undamaged', label: 'No cracked or broken glass reducing driver visibility' },
          { key: 'mirrors_adjusted', label: 'All mirrors properly adjusted' },
        ],
      },
      {
        id: 'interior_wipers',
        title: 'Windshield Wipers & Washers',
        items: [
          { key: 'wiper_controls_ok', label: 'Wiper/washer controls functional' },
          { key: 'wiper_blades_ok', label: 'Wiper blades undamaged and clear vision area effectively' },
        ],
      },
    ],
    get items() {
      return this.subsections.flatMap((s) => s.items)
    },
  },
]

export const ALL_SAFETY_ITEMS = SAFETY_CHECK_SECTIONS.flatMap((s) => s.items)
export const SAFETY_TOTAL_COUNT = ALL_SAFETY_ITEMS.length
export const ALL_SAFETY_ITEM_KEYS = ALL_SAFETY_ITEMS.map((i) => i.key)

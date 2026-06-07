import type { WeatherCondition } from '@/types/routeOptimization'

/** Returns the middle observation from a weather conditions array (geographic midpoint of route) */
export function getDominantWeather(conditions: WeatherCondition[]): WeatherCondition | null {
  if (conditions.length === 0) return null
  return conditions[Math.floor(conditions.length / 2)] ?? null
}

/** Returns an MDI icon string based on the dominant weather condition */
export function getWeatherIcon(conditions: WeatherCondition[]): string {
  const dominant = getDominantWeather(conditions)
  if (!dominant) return 'mdi-weather-partly-cloudy'
  const w = dominant.weather.toLowerCase()
  if (w.includes('rain') || w.includes('drizzle')) return 'mdi-weather-rainy'
  if (w.includes('snow')) return 'mdi-weather-snowy'
  if (w.includes('thunder')) return 'mdi-weather-lightning'
  if (w.includes('cloud')) return 'mdi-weather-cloudy'
  if (w.includes('clear')) return 'mdi-weather-sunny'
  if (w.includes('fog') || w.includes('mist') || w.includes('haze')) return 'mdi-weather-fog'
  return 'mdi-weather-partly-cloudy'
}

/** Returns a short summary like "Clouds, 68°F" from the dominant observation */
export function getWeatherSummary(conditions: WeatherCondition[]): string {
  if (conditions.length === 0) return 'N/A'
  const dominant = getDominantWeather(conditions)
  if (!dominant) return 'N/A'
  return `${dominant.weather}, ${Math.round(dominant.temp_fahrenheit)}°F`
}

/** Returns a Vuetify color string based on weather severity */
export function getWeatherChipColor(conditions: WeatherCondition[]): string {
  const dominant = getDominantWeather(conditions)
  if (!dominant) return 'grey'
  const w = dominant.weather.toLowerCase()
  if (w.includes('rain') || w.includes('snow') || w.includes('thunder')) return 'error'
  if (w.includes('cloud') || w.includes('fog') || w.includes('mist')) return 'warning'
  return 'success'
}

/** Returns true if the dominant weather is adverse (rain, snow, thunder, fog, etc.) */
export function isAdverseWeather(conditions: WeatherCondition[]): boolean {
  const dominant = getDominantWeather(conditions)
  if (!dominant) return false
  const w = dominant.weather.toLowerCase()
  return w.includes('rain') || w.includes('drizzle') || w.includes('snow') || w.includes('thunder') || w.includes('fog') || w.includes('mist') || w.includes('haze')
}

/** Returns the arithmetic mean of temp_fahrenheit across all observations */
export function getAverageTemp(conditions: WeatherCondition[]): number {
  if (conditions.length === 0) return 0
  return conditions.reduce((sum, c) => sum + c.temp_fahrenheit, 0) / conditions.length
}

/** Returns the arithmetic mean of wind_speed_mph across all observations */
export function getAverageWindSpeed(conditions: WeatherCondition[]): number {
  if (conditions.length === 0) return 0
  return conditions.reduce((sum, c) => sum + c.wind_speed_mph, 0) / conditions.length
}

export type TrafficLevel = 'normal' | 'busy' | 'overloaded'

export type TrafficReading = {
  rate: number
  state: TrafficLevel
}

export type TrafficState = Record<string, TrafficReading | undefined>

export type Service = {
  id: string
  name: string
  description: string
  color?: string
}

export type ServiceConnection = {
  source: string
  target: string
}

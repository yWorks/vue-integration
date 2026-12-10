import type { Service, ServiceConnection } from './traffic-state.ts'

export const services: Service[] = [
  { id: 'web', name: 'Web app', description: 'Browser client', color: '#f4c6d7' },
  { id: 'mobile', name: 'Mobile app', description: 'Mobile client', color: '#f4dfb5' },
  { id: 'api', name: 'API gateway', description: 'Routes requests to application services' },
  {
    id: 'auth',
    name: 'Auth service',
    description: 'Provides identity and access',
    color: '#d7c8f1',
  },
  { id: 'orders', name: 'Order service', description: 'Manages customer orders', color: '#c8e6c9' },
  { id: 'database', name: 'Database', description: 'Stores application data' },
]

export const connections: ServiceConnection[] = [
  { source: 'web', target: 'api' },
  { source: 'mobile', target: 'api' },
  { source: 'api', target: 'auth' },
  { source: 'api', target: 'orders' },
  { source: 'orders', target: 'database' },
]

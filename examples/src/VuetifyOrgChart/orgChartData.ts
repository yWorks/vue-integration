import { Rect } from '@yfiles/yfiles'

export type ComponentNodeData = {
  id: string
  name: string
  role: string
  team: string
  location: string
  initials: string
  color: string
  status: 'online' | 'away'
}

export const people: ComponentNodeData[] = [
  {
    id: 'ava',
    name: 'Ava Chen',
    role: 'Chief Product Officer',
    team: 'Leadership',
    location: 'New York',
    initials: 'AC',
    color: '#f6c453',
    status: 'online',
  },
  {
    id: 'maya',
    name: 'Maya Singh',
    role: 'VP Product',
    team: 'Product',
    location: 'London',
    initials: 'MS',
    color: '#a9d6c5',
    status: 'online',
  },
  {
    id: 'leo',
    name: 'Leo Martinez',
    role: 'VP Engineering',
    team: 'Engineering',
    location: 'Austin',
    initials: 'LM',
    color: '#b9d9f2',
    status: 'away',
  },
  {
    id: 'sam',
    name: 'Sam Okafor',
    role: 'VP Customer Success',
    team: 'Customer',
    location: 'Berlin',
    initials: 'SO',
    color: '#f4c6d7',
    status: 'online',
  },
  {
    id: 'noah',
    name: 'Noah Williams',
    role: 'Design Director',
    team: 'Product',
    location: 'Toronto',
    initials: 'NW',
    color: '#d4c3ef',
    status: 'online',
  },
  {
    id: 'priya',
    name: 'Priya Shah',
    role: 'Research Lead',
    team: 'Product',
    location: 'Singapore',
    initials: 'PS',
    color: '#f2b9a5',
    status: 'away',
  },
  {
    id: 'mina',
    name: 'Mina Park',
    role: 'Platform Director',
    team: 'Engineering',
    location: 'Seoul',
    initials: 'MP',
    color: '#b9e0d8',
    status: 'away',
  },
  {
    id: 'theo',
    name: 'Theo Brooks',
    role: 'Frontend Lead',
    team: 'Engineering',
    location: 'Dublin',
    initials: 'TB',
    color: '#f7d6b5',
    status: 'online',
  },
  {
    id: 'omar',
    name: 'Omar Haddad',
    role: 'Success Director',
    team: 'Customer',
    location: 'Dubai',
    initials: 'OH',
    color: '#c8d0f2',
    status: 'online',
  },
  {
    id: 'zoe',
    name: 'Zoe Laurent',
    role: 'Solutions Lead',
    team: 'Customer',
    location: 'Paris',
    initials: 'ZL',
    color: '#f3c5ad',
    status: 'online',
  },
]

export const relationships: [string, string][] = [
  ['ava', 'maya'],
  ['ava', 'leo'],
  ['ava', 'sam'],
  ['maya', 'noah'],
  ['maya', 'priya'],
  ['leo', 'mina'],
  ['leo', 'theo'],
  ['sam', 'omar'],
  ['sam', 'zoe'],
]

export const positions: Record<string, Rect> = {
  ava: new Rect(410, 20, 220, 108),
  maya: new Rect(30, 190, 220, 108),
  leo: new Rect(410, 190, 220, 108),
  sam: new Rect(790, 190, 220, 108),
  noah: new Rect(0, 360, 220, 108),
  priya: new Rect(250, 360, 220, 108),
  mina: new Rect(380, 360, 220, 108),
  theo: new Rect(630, 360, 220, 108),
  omar: new Rect(760, 530, 220, 108),
  zoe: new Rect(1010, 530, 220, 108),
}

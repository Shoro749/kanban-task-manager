export type Board = {
  id: string
  name: string
  description: string
  teamLabel: string
  tone: 'mint' | 'coral' | 'violet'
  source: 'api' | 'local'
}

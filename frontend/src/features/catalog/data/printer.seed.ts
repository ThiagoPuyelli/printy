import type { Printer } from '../model/printer'

export const printerSeed: Printer[] = [
  { id: 'mix-grafica', name: 'Mix Gráfica', address: 'Chile 1159', minutes: 20, distance: 0.2, rating: 4.1, price: 7000, logo: 'mix gráfica', color: 'blue' },
  { id: 'imprimer', name: 'Imprimer', address: 'Lima 597', minutes: 35, distance: 0.4, rating: 3.7, price: 8000, logo: 'imprimer', color: 'sun' },
  { id: 'leograf', name: 'Leograf', address: 'Suipacha 474', minutes: 45, distance: 2, rating: 3.4, price: 8700, logo: 'leo', color: 'leaf' },
  { id: 'taller4', name: 'Taller4', address: 'Paraguay 1363', minutes: 60, distance: 4.4, rating: 4.7, price: 9000, logo: 'T4', color: 'coral' },
]

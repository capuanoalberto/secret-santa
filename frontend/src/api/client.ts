import axios from 'axios'

// In sviluppo il proxy di Vite inoltra `/api` al backend; in produzione
// (frontend e backend su host diversi) si passa VITE_API_URL.
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' },
})

// ---- Types ----
export interface EventCreatePayload {
  name: string
  host_name: string
  budget?: number
  event_date?: string
}
export interface EventCreateOut {
  id: string
  name: string
  host_token: string
  join_token: string
}
export interface EventPublicOut {
  id: string
  name: string
  host_name: string
  status: 'OPEN' | 'LOCKED'
  budget: number | null
  event_date: string | null
  participant_count: number
  join_token?: string | null
}

/** Un'idea regalo: delle categorie e il racconto di cosa si vorrebbe. */
export interface WishlistItem {
  id: string
  description: string
  categories: string[]
}

export interface WishlistIdeaPayload {
  description: string
  categories: string[]
}

export interface CategorySuggestions {
  /** Già usate in questo evento, dalla più frequente. */
  used: string[]
  suggested: string[]
}

export interface ParticipantOut {
  id: string
  name: string
  wishlist_items: WishlistItem[]
}
export interface AssignmentOut {
  giver_id: string
  giver_name: string
  receiver_id: string
  receiver_name: string
}
export interface HostDashboard {
  event: EventPublicOut
  participants: ParticipantOut[]
  assignments: AssignmentOut[]
}
export interface MeOut {
  participant_id: string
  name: string
  event_name: string
  event_status: 'OPEN' | 'LOCKED'
  budget: number | null
  event_date: string | null
  wishlist_items: WishlistItem[]
  receiver?: {
    name: string
    wishlist_items: WishlistItem[]
  } | null
}

/** Il nome si manda solo al secondo passo, per le email mai viste prima. */
export interface JoinRequest {
  email: string
  display_name?: string
}

export interface JoinOut {
  status: 'joined' | 'needs_name'
  participant_token?: string | null
  email?: string | null
  name?: string | null
}

// ---- API calls ----
export const createEvent = (payload: EventCreatePayload) =>
  api.post<EventCreateOut>('/events', payload).then(r => r.data)

export const getEvent = (joinToken: string) =>
  api.get<EventPublicOut>(`/events/${joinToken}`).then(r => r.data)

export const joinEvent = (joinToken: string, payload: JoinRequest) =>
  api.post<JoinOut>(`/me/join/${joinToken}`, payload).then(r => r.data)

export const getMe = (participantToken: string) =>
  api.get<MeOut>(`/me/${participantToken}`).then(r => r.data)

export const getCategorySuggestions = (token: string) =>
  api.get<CategorySuggestions>(`/me/${token}/categories`).then(r => r.data)

export const addWishlistItem = (token: string, idea: WishlistIdeaPayload) =>
  api.post<WishlistItem>(`/me/${token}/wishlist`, idea).then(r => r.data)

export const updateWishlistItem = (token: string, itemId: string, idea: WishlistIdeaPayload) =>
  api.put<WishlistItem>(`/me/${token}/wishlist/${itemId}`, idea).then(r => r.data)

export const deleteWishlistItem = (token: string, itemId: string) =>
  api.delete(`/me/${token}/wishlist/${itemId}`)

export const getHostDashboard = (hostToken: string) =>
  api.get<HostDashboard>(`/host/${hostToken}`).then(r => r.data)

export const assignRandom = (hostToken: string) =>
  api.post(`/host/${hostToken}/assign/random`).then(r => r.data)

export const assignManual = (hostToken: string, assignments: { giver_id: string; receiver_id: string }[]) =>
  api.post(`/host/${hostToken}/assign/manual`, { assignments }).then(r => r.data)

export const resetAssignments = (hostToken: string) =>
  api.delete(`/host/${hostToken}/assignments`).then(r => r.data)

export interface User { id: string; email: string; name: string; }
export type RequestStatus = 'Pending' | 'Accepted' | 'Scheduled' | 'Collected';
export enum WasteCategory { GENERAL = 'General Household', BULKY = 'Bulky Items', ELECTRONIC = 'Electronic Waste', HAZARDOUS = 'Hazardous Materials' }
export interface PickupRequest {
  id: string; objectName?: string; category: WasteCategory; address: string; instructions: string;
  status: RequestStatus; submittedAt: string; estimatedTime: string; imageUrl?: string; reminderEnabled: boolean;
  location?: { lat: number; lng: number };
}
export interface TreasureItem {
  id: string; title: string; description: string; category: string; imageUrl: string; donorName: string;
  location: string; isClaimed: boolean; ownerId?: string; status?: string;
}
export interface TreasureClaim {
  id: string; treasureId: string; ownerId: string; claimantId: string; status: string;
  collectionLocation?: string | null; collectionNotes?: string | null; treasureTitle?: string; treasureLocality?: string;
}
export interface TruckTiming { id: string; area: string; morning: string; evening: string; driver: string; }
export type FormStep = 1 | 2 | 3;
export type ViewState = 'landing' | 'auth' | 'home' | 'services' | 'community' | 'profile' | 'new-request';
export type LanguageCode = 'en' | 'hi' | 'ta' | 'te' | 'kn' | 'mr' | 'ml';
export interface Translations { welcome: string; getStarted: string; newRequest: string; services: string; community: string; logout: string; addressPlaceholder: string; useLocation: string; uploadPhoto: string; confirm: string; accepted: string; }

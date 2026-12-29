import { User, PickupRequest, TreasureItem, TreasureClaim } from '../types';
import { supabase } from './supabase';

const mapUser = (raw: any): User | null => raw?.id && raw?.email ? ({
  id: raw.id, email: raw.email, name: raw.user_metadata?.full_name || raw.user_metadata?.name || raw.email.split('@')[0]
}) : null;

export const dbService = {
  isConfigured: () => supabase.configured(),
  getCurrentUser: (): User | null => mapUser(supabase.currentUser()),
  login: async (email: string, password: string): Promise<User> => {
    const data = await supabase.signIn(email.trim().toLowerCase(), password);
    const user = mapUser(data.user);
    if (!user) throw new Error('Sign-in did not return a valid account.');
    return user;
  },
  register: async (email: string, password: string, name: string): Promise<{ user: User | null; needsEmailConfirmation: boolean }> => {
    const data = await supabase.signUp(email.trim().toLowerCase(), password, name.trim());
    const user = mapUser(data.user);
    return { user, needsEmailConfirmation: !data.access_token };
  },
  logout: async (): Promise<void> => { await supabase.signOut(); },
  saveRequest: async (request: PickupRequest): Promise<boolean> => {
    const user = dbService.getCurrentUser();
    if (!user) throw new Error('Please sign in again before submitting a pickup request.');
    let storedImageUrl: string | null = null;
    if (request.imageUrl?.startsWith('data:image/')) {
      const blob = await fetch(request.imageUrl).then(response => response.blob());
      if (blob.size > 5 * 1024 * 1024) throw new Error('Pickup photo must be 5 MB or smaller.');
      const file = new File([blob], 'pickup-' + crypto.randomUUID() + '.jpg', { type: blob.type || 'image/jpeg' });
      storedImageUrl = await supabase.uploadTo('pickup-images', user.id + '/' + file.name, file);
    }
    await supabase.insert('pickup_requests', {
      user_id: user.id, ticket_code: request.id, object_name: request.objectName || null,
      category: request.category, address: request.address, instructions: request.instructions,
      status: request.status, estimated_time: request.estimatedTime, image_url: storedImageUrl,
      reminder_enabled: request.reminderEnabled, latitude: request.location?.lat ?? null,
      longitude: request.location?.lng ?? null, created_at: request.submittedAt
    });
    return true;
  },
  getRequests: async (): Promise<PickupRequest[]> => {
    const rows = await supabase.get('pickup_requests', 'select=*&order=created_at.desc&limit=50');
    return (rows || []).map((r: any) => ({
      id: r.ticket_code, objectName: r.object_name || undefined, category: r.category,
      address: r.address, instructions: r.instructions, status: r.status,
      submittedAt: r.created_at, estimatedTime: r.estimated_time, imageUrl: r.image_url || '',
      reminderEnabled: r.reminder_enabled,
      location: r.latitude != null && r.longitude != null ? { lat: r.latitude, lng: r.longitude } : undefined
    }));
  },
  listTreasures: async (): Promise<TreasureItem[]> => {
    const rows = await supabase.get('treasures', 'select=*&status=neq.removed&order=created_at.desc&limit=100');
    const ids = [...new Set((rows || []).map((r: any) => r.owner_id))];
    const profiles = ids.length ? await supabase.get('profiles', 'select=id,full_name&id=in.(' + ids.join(',') + ')') : [];
    const names = new Map<string, string>((profiles || []).map((p: any) => [p.id, p.full_name] as [string, string]));
    return (rows || []).map((r: any) => ({
      id: r.id, title: r.title, description: r.description, category: r.category,
      imageUrl: supabase.imageUrl(r.image_path), donorName: names.get(r.owner_id) || 'Community member',
      location: r.locality, isClaimed: r.status !== 'available', ownerId: r.owner_id, status: r.status
    }));
  },
  createTreasure: async (input: { title: string; description: string; category: string; locality: string; file: File }): Promise<void> => {
    const user = dbService.getCurrentUser();
    if (!user) throw new Error('Please sign in before sharing an item.');
    if (!input.file.type.match(/^image\/(jpeg|png|webp)$/)) throw new Error('Please use a JPG, PNG or WebP image.');
    if (input.file.size > 5 * 1024 * 1024) throw new Error('Image must be 5 MB or smaller.');
    const path = user.id + '/' + crypto.randomUUID() + '.' + (input.file.type.split('/')[1] || 'jpg');
    await supabase.upload(path, input.file);
    try {
      await supabase.insert('treasures', {
        owner_id: user.id, title: input.title.trim(), description: input.description.trim(),
        category: input.category, image_path: path, locality: input.locality.trim()
      });
    } catch (error) { throw error; }
  },
  claimTreasure: async (id: string): Promise<void> => { await supabase.rpc('claim_treasure', { p_treasure_id: id }); },
  getMyClaims: async (): Promise<TreasureClaim[]> => {
    const user = dbService.getCurrentUser();
    if (!user) return [];
    const rows = await supabase.get('treasure_claims', 'select=*,treasures(title,locality)&or=(owner_id.eq.' + user.id + ',claimant_id.eq.' + user.id + ')&order=created_at.desc');
    return (rows || []).map((r: any) => ({
      id: r.id, treasureId: r.treasure_id, ownerId: r.owner_id, claimantId: r.claimant_id,
      status: r.status, collectionLocation: r.collection_location, collectionNotes: r.collection_notes,
      treasureTitle: r.treasures?.title || 'Community item', treasureLocality: r.treasures?.locality || ''
    }));
  },
  updateClaimCollection: async (claimId: string, status: string, location: string, notes: string): Promise<void> => {
    await supabase.patch('treasure_claims', 'id=eq.' + claimId, {
      status, collection_location: location.trim() || null, collection_notes: notes.trim() || null, updated_at: new Date().toISOString()
    });
  }
};

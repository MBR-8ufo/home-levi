import { supabase } from './supabase/client.js';

export async function logActivity({ userId, actionType, entityType, entityId, description }) {
  const { error } = await supabase.from('activity_logs').insert({
    user_id: userId,
    action_type: actionType,
    entity_type: entityType,
    entity_id: entityId,
    description,
  });
  if (error) console.error('Failed to log activity:', error);
}

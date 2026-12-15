'use server';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
export async function updateLead(fd: FormData) {
  const s = await createClient();
  await s.from('leads').update({ status: String(fd.get('status')), next_followup: String(fd.get('next_followup') || '') || null,
    notes: String(fd.get('notes') || ''), updated_at: new Date().toISOString() }).eq('id', String(fd.get('id')));
  revalidatePath('/admin');
}
export async function updateDemo(fd: FormData) {
  const s = await createClient();
  await s.from('demo_bookings').update({ status: String(fd.get('status')) }).eq('id', String(fd.get('id')));
  revalidatePath('/admin');
}
export async function signOut() { const s = await createClient(); await s.auth.signOut(); redirect('/login'); }

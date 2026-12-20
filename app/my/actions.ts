'use server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
export async function punch(fd: FormData) {
  const s = await createClient();
  const type = String(fd.get('type'));
  if (type === 'in' || type === 'out') await s.rpc('punch', { p_type: type });
  revalidatePath('/my');
}

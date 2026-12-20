'use server';
import { revalidatePath } from 'next/cache';
import { createClient } from '@/lib/supabase/server';
const R = () => revalidatePath('/demo/retail');
const t = (fd: FormData, k: string, n: number) => String(fd.get(k) ?? '').trim().slice(0, n);
export async function addProduct(fd: FormData) {
  const s = await createClient();
  if (!t(fd, 'name', 150) || !t(fd, 'sku', 40)) return;
  await s.from('retail_products').insert({ name: t(fd, 'name', 150), sku: t(fd, 'sku', 40), barcode: t(fd, 'barcode', 40), category: t(fd, 'category', 60),
    purchase_price: Number(fd.get('purchase_price')) || 0, selling_price: Number(fd.get('selling_price')) || 0,
    stock: Math.max(0, Number(fd.get('stock')) || 0), reorder_level: Number(fd.get('reorder_level')) || 5, supplier: t(fd, 'supplier', 100) });
  R();
}
export async function adjustStock(fd: FormData) {
  const s = await createClient();
  const qty = Math.floor(Number(fd.get('qty')));
  if (!(qty > 0)) return;
  const { data: p } = await s.from('retail_products').select('stock').eq('id', t(fd, 'id', 50)).single();
  if (!p) return;
  const next = t(fd, 'dir', 4) === 'in' ? p.stock + qty : p.stock - qty;
  if (next < 0) return;
  await s.from('retail_products').update({ stock: next }).eq('id', t(fd, 'id', 50));
  R();
}
export async function recordSale(fd: FormData) {
  const s = await createClient();
  await s.rpc('record_sale', { p_product: t(fd, 'product', 50), p_qty: Math.floor(Number(fd.get('qty'))) || 0,
    p_discount: Number(fd.get('discount')) || 0, p_method: t(fd, 'method', 10), p_customer: t(fd, 'customer', 100) });
  R();
}
export async function resetDemo() { const s = await createClient(); await s.rpc('seed_retail_demo'); R(); }

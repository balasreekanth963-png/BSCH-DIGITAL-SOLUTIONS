import { createClient } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';
import { addProduct, adjustStock, recordSale, resetDemo } from './actions';
export const dynamic = 'force-dynamic';
/* eslint-disable @typescript-eslint/no-explicit-any */
const day = (d: Date) => d.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
const inr = (n: number) => '₹' + n.toLocaleString('en-IN');
export default async function Retail() {
  const s = await createClient();
  const { data: { user } } = await s.auth.getUser();
  if (!user) redirect('/login');
  const { data: me } = await s.from('profiles').select('role').eq('id', user.id).single();
  if (!me || !['admin', 'staff'].includes(me.role)) return <main><h1>No access</h1></main>;
  const { data: pp } = await s.from('retail_products').select('*').order('sku');
  const { data: ss } = await s.from('retail_sales').select('*').order('sold_at', { ascending: false }).limit(200);
  const P: any[] = pp ?? [], S: any[] = ss ?? [];
  const today = day(new Date());
  const sum = (a: any[]) => a.reduce((n, x) => n + Number(x.total), 0);
  const low = P.filter((x) => x.stock <= x.reorder_level);
  const stats: [string, string | number][] = [["Today's sales", inr(sum(S.filter((x) => day(new Date(x.sold_at)) === today)))],
    ['This month', inr(sum(S.filter((x) => day(new Date(x.sold_at)).slice(0, 7) === today.slice(0, 7))))], ['Products', P.length], ['Low stock', low.length]];
  return (<main>
    <h1>Retail management demo</h1>
    <p className="err">Demo data: all products and sales are fictional. This tracks sales and stock only. It is not accounting or GST software, and receipts are not tax invoices.</p>
    <form action={resetDemo}><button className="btn">Reset demo data</button></form>
    <div className="stats" style={{ marginTop: 12 }}>{stats.map(([k, v]) => <div className="card" key={k}><b>{v}</b>{k}</div>)}</div>
    {low.length > 0 && <div className="card"><b>Low stock:</b> {low.map((x) => x.name + ' (' + x.stock + ')').join(', ')}</div>}
    <h2>Record a sale</h2>
    <form action={recordSale} className="card"><div className="grid">
      <label>Product<select name="product" required>{P.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.stock} in stock, {inr(Number(x.selling_price))})</option>)}</select></label>
      <label>Quantity<input name="qty" type="number" min="1" defaultValue="1" required /></label>
      <label>Discount (₹)<input name="discount" type="number" min="0" defaultValue="0" /></label>
      <label>Payment<select name="method"><option>Cash</option><option>UPI</option><option>Card</option><option>Credit</option></select></label>
      <label>Customer<input name="customer" /></label></div><button className="btn">Save sale</button></form>
    <h2>Products and stock</h2>{P.length === 0 && <p>No products. Press Reset demo data to load samples.</p>}
    <div className="sc"><table><thead><tr><th>SKU</th><th>Name</th><th>Category</th><th>Buy</th><th>Sell</th><th>Stock</th><th>Reorder</th><th>Supplier</th><th>Adjust stock</th></tr></thead><tbody>
      {P.map((x) => <tr key={x.id}><td>{x.sku}</td><td>{x.name}</td><td>{x.category}</td><td>{inr(Number(x.purchase_price))}</td><td>{inr(Number(x.selling_price))}</td><td>{x.stock}</td><td>{x.reorder_level}</td><td>{x.supplier}</td>
        <td><form action={adjustStock} style={{ display: 'flex', gap: 4 }}><input type="hidden" name="id" value={x.id} /><input name="qty" type="number" min="1" style={{ width: 70 }} /><button name="dir" value="in" className="btn">+</button><button name="dir" value="out" className="btn">-</button></form></td></tr>)}
    </tbody></table></div>
    <h2>Add product</h2>
    <form action={addProduct} className="card"><div className="grid">
      <label>Name<input name="name" required /></label><label>SKU<input name="sku" required /></label><label>Barcode<input name="barcode" /></label><label>Category<input name="category" /></label>
      <label>Purchase price<input name="purchase_price" type="number" min="0" /></label><label>Selling price<input name="selling_price" type="number" min="0" /></label>
      <label>Opening stock<input name="stock" type="number" min="0" /></label><label>Reorder level<input name="reorder_level" type="number" min="0" defaultValue="5" /></label><label>Supplier<input name="supplier" /></label></div>
      <button className="btn">Add product</button></form>
    <h2>Recent sales</h2>{S.length === 0 && <p>No sales yet.</p>}
    <div className="sc"><table><thead><tr><th>Receipt</th><th>Date</th><th>Product</th><th>Qty</th><th>Discount</th><th>Total</th><th>Payment</th><th>Customer</th></tr></thead><tbody>
      {S.slice(0, 30).map((x) => <tr key={x.id}><td>{x.receipt_no}</td><td>{day(new Date(x.sold_at))}</td><td>{x.product_name}</td><td>{x.qty}</td><td>{inr(Number(x.discount))}</td><td>{inr(Number(x.total))}</td><td>{x.payment_method}</td><td>{x.customer_name}</td></tr>)}
    </tbody></table></div>
  </main>);
}

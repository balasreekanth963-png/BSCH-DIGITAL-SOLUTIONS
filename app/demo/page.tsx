import Link from 'next/link';
export default function Demos() {
  return (<main><h1>Demo applications</h1>
    <div className="grid">
      <div className="card"><h3>School management</h3><p>Students, attendance, fees. Fictional data.</p><Link className="btn" href="/demo/school">Open</Link></div>
      <div className="card"><h3>College management</h3><p>Departments, courses, students, faculty. Fictional data.</p><Link className="btn" href="/demo/college">Open</Link></div>
      <div className="card"><h3>Retail management</h3><p>Products, stock, sales. Fictional data.</p><Link className="btn" href="/demo/retail">Open</Link></div>
    </div>
    <h2>Staff, attendance and payroll</h2>
    <p><Link href="/demo/school/staff?unit=School">School</Link> | <Link href="/demo/school/staff?unit=College">College</Link> | <Link href="/demo/school/staff?unit=Retail">Retail</Link></p>
    <p>Demos open for logged-in BSCH staff only for now.</p></main>);
}

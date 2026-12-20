import './globals.css';
import Link from 'next/link';
export const metadata = { title: 'BSCH Digital Solutions', description: 'Customised online applications for schools, colleges, shops and businesses.' };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body>
      <nav><b>BSCH Digital Solutions</b><Link href="/">Home</Link><Link href="/enquiry">Build your application</Link><Link href="/book-demo">Book a demo</Link><Link href="/demo">Demos</Link><Link href="/admin">CRM</Link><Link href="/my">My attendance</Link><Link href="/login">Login</Link></nav>
      {children}
    </body></html>
  );
}

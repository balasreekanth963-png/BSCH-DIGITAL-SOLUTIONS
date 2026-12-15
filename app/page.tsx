import Link from 'next/link';
export default function Home() {
  return (<>
    <div className="hero"><div>
      <h1>Your Business. Your Data. One Smart Online Platform.</h1>
      <p>We help schools, colleges, shops and businesses move from manual records and disconnected spreadsheets to secure, customised online applications.</p>
      <Link className="btn w" href="/book-demo">Book a Free Consultation</Link>{' '}
      <Link className="btn" href="/enquiry">Build your application</Link>
    </div></div>
    <main><p>Contact: bschconsultancy@gmail.com</p></main>
  </>);
}

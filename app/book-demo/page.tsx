import Form from '@/components/Form';
export default function Demo() {
  return (<main><h1>Book a demo</h1>
    <Form rpc="submit_demo" btn="Request demo" done="Request received. We will confirm the time with you." fields={[
      { n:'org_name', l:'Organisation' }, { n:'contact_person', l:'Contact person' }, { n:'phone', l:'Phone', t:'tel' }, { n:'email', l:'Email', t:'email' },
      { n:'demo_type', l:'Demo type', t:'select', o:['School demo','College demo','Retail demo','Custom software demo'] },
      { n:'preferred_date', l:'Preferred date', t:'date' }, { n:'preferred_time', l:'Preferred time', t:'time' },
      { n:'meeting_mode', l:'Meeting mode', t:'select', o:['In person','Online','Phone'] }, { n:'notes', l:'Notes', t:'textarea' }]} /></main>);
}

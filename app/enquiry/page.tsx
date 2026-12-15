import Form from '@/components/Form';
const M = ['Student records','Employee records','Attendance','Inventory','Sales','Purchases','Customer management','Fees','Payments','Reports','Documents','Approvals','Notifications','Other'];
export default function Enquiry() {
  return (<main><h1>Build your business application</h1>
    <Form rpc="submit_lead" btn="Send enquiry" done="Thank you. We will contact you shortly." fields={[
      { n:'org_name', l:'Organisation name' },
      { n:'org_type', l:'Organisation type', t:'select', o:['School','College','Shop','Supermarket','Medical store','Coaching centre','Small business','Other'] },
      { n:'contact_person', l:'Contact person' }, { n:'phone', l:'Phone', t:'tel' }, { n:'email', l:'Email', t:'email' }, { n:'location', l:'Location' },
      { n:'users_count', l:'Number of users', t:'number' },
      { n:'budget', l:'Budget range', t:'select', o:['Under ₹10,000','₹10,000–₹30,000','₹30,000–₹75,000','Above ₹75,000'] },
      { n:'current_method', l:'How do you manage data today?', t:'textarea' },
      { n:'modules', l:'Modules needed', t:'checks', o:M },
      { n:'notes', l:'Additional requirements', t:'textarea' }]} /></main>);
}

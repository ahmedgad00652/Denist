import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import CareBookingPage from '../../src/components/CareBookingPage';
import '../../src/index.css';

function Fixture() {
  const [booked, setBooked] = useState('');
  const followUp = new URLSearchParams(window.location.search).has('followup');
  return <><CareBookingPage patientName="مريض إعادة الحجز" reference="A-1" treatment="متابعة" earliest="2099-01-15" mode={followUp ? 'follow-up' : 'absence'}
    recommendation={followUp ? 'ملاحظة الجلسة القادمة' : undefined}
    absences={followUp ? [] : [{ id: '1', doctorName: 'الطبيب', startDate: '2099-01-16', endDate: '2099-01-16', reason: '', createdAt: '', affectedCount: 1 }]}
    onCancel={() => undefined} onBook={async (date, time) => { setBooked(`${date} ${time}`); }}/>
    <output data-testid="booked">{booked}</output></>;
}
createRoot(document.getElementById('root')!).render(<Fixture/>);

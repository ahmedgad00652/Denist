import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import AppointmentConflictDialog from '../../src/components/AppointmentConflictDialog';
import { addDaysToDateKey, dateKey } from '../../src/lib/clinic-format';
import type { Appointment } from '../../src/lib/clinic-data';
import '../../src/index.css';

const date = addDaysToDateKey(dateKey(), 1);
const source: Appointment = { id: 'A', date, time: '10:00 AM', patient: 'المريض الأول', treatment: 'كشف', status: 'Confirmed', accent: '' };
const target: Appointment = { id: 'B', date, time: '11:00 AM', patient: 'المريض الثاني', treatment: 'حشو', status: 'Confirmed', accent: '' };
function Fixture() {
  const [open, setOpen] = useState(true);
  const [result, setResult] = useState('');
  return <>{open && <AppointmentConflictDialog source={source} target={target} absences={[]} onClose={() => setOpen(false)}
    onResolve={async (day, time) => { setResult(day + ' ' + time); setOpen(false); }}/>}<output data-testid="result">{result}</output></>;
}
createRoot(document.getElementById('root')!).render(<Fixture/>);

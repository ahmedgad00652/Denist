import { createRoot } from 'react-dom/client';
import { useState } from 'react';
import { DoctorWorkspace } from '../../src/App';
import ClinicLiveBoard from '../../src/components/ClinicLiveBoard';
import { EMPTY_SNAPSHOT, type Appointment, type Patient } from '../../src/lib/clinic-data';
import { dateKey } from '../../src/lib/clinic-format';
import '../../src/index.css';

const patients: Patient[] = ['الأول', 'الثاني'].map((name, i) => ({
  id: 'P' + i, name, phone: '01000000000', lastVisit: '', status: 'Active', balance: '', gender: '',
  birthDate: '', email: '', emergencyContact: '', medicalHistory: '', allergies: '',
}));
const appointments: Appointment[] = patients.map((p, i) => ({
  id: 'A' + i, patientId: p.id, patient: p.name, date: dateKey(), time: i ? '10:00 AM' : '09:00 AM',
  treatment: 'كشف', status: 'Confirmed', accent: '',
}));
const noop = () => undefined;
const asyncNoop = async () => undefined;
function Fixture() {
  const [rows, setRows] = useState(appointments);
  const [event, setEvent] = useState('');
  return <><DoctorWorkspace appointments={rows} patients={patients}
    treatmentPlan={EMPTY_SNAPSHOT.treatmentPlan} clinicalVisits={[]} plans={[]} charges={[]} focusedAppointmentId=""
    onClearFocus={noop} draftScope="ui-fixture" draftGuard={{ current: null }} onOpenPatient={noop} onOpenChart={noop}
    onOpenTreatmentPlan={noop} onRecordAnesthesia={async (id, at) => { setEvent('anesthesia:' + id); setRows((items) => items.map((a) => a.id === id ? { ...a, anesthesiaAt: at } : a)); }} onSaveVisit={asyncNoop}
    onPauseVisit={async (visit) => { setEvent('paused:' + visit.appointmentId + ':' + visit.treatmentPerformed); setRows((items) => items.map((a) => a.id === visit.appointmentId ? { ...a, status: 'Awaiting return' } : a)); }}
    onFinishVisit={async (visit, outcome) => { setEvent(outcome + ':' + visit.nextStep); }} onStatusChange={noop}
    onSendPlan={asyncNoop} onNavigate={noop} onAction={noop}/>
    <ClinicLiveBoard appointments={rows} patients={patients} plans={[]} charges={[]} onOpenPatient={noop} onOpenPlan={noop}
      onOpenAccount={noop} onCheckInAppointment={asyncNoop} onReturnToDoctor={async (id) => {
        setEvent('returned:' + id); setRows((items) => items.map((a) => a.id === id ? { ...a, status: 'In consultation' } : a));
      }}/>
    <output data-testid="flow-event">{event}</output></>;
}
createRoot(document.getElementById('root')!).render(<Fixture/>);

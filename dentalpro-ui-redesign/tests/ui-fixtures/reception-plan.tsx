import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import ReceptionPlanInbox from '../../src/components/ReceptionPlanInbox';
import type { ReceptionPlan } from '../../src/lib/clinic-data';
import '../../src/index.css';

function Fixture() {
  const [plan, setPlan] = useState<ReceptionPlan>({ id: 'PLAN-1', patientId: 'PAT-1', patient: 'مريض تجريبي',
    total: 5000, paid: 0, minimum: 200, notes: 'Alternative: Crown — EGP 4000.00\nSelected: Filling — EGP 2000.00',
    items: [
      { id: 'ITEM-1', name: 'Filling', tooth: '11', price: 2000, paid: 0, chargeId: 1, status: 'Planned' },
      { id: 'ITEM-2', name: 'Crown', tooth: '12', price: 3000, paid: 0, chargeId: 2, status: 'Planned' },
    ] });
  const [last, setLast] = useState('');
  return <><ReceptionPlanInbox plans={[plan]} onOpenPatient={() => undefined} onCollect={async (id, amount, method, itemId) => {
    setLast(JSON.stringify({ id, amount, method, itemId }));
    setPlan((p) => ({ ...p, paid: p.paid + amount, items: p.items.map((i) => i.id === itemId ? { ...i, paid: i.paid + amount } : i) }));
  }}/><output data-testid="last-payment">{last}</output></>;
}
createRoot(document.getElementById('root')!).render(<Fixture/>);

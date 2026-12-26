import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { tr } from '../lib/i18n';
import { createUser, deactivateUser, listUsers, type ApiUser } from '../lib/dentalpro-api';

export default function ReceptionAccounts() {
  const [users, setUsers] = useState<ApiUser[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const reload = async () => {
    const response = await listUsers();
    setUsers(response.data.filter((user) => user.role === 'reception'));
  };
  useEffect(() => {
    void listUsers().then((response) => setUsers(response.data.filter((user) => user.role === 'reception')))
      .catch(() => setMessage(tr('Could not load reception accounts.')));
  }, []);
  const create = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true); setMessage('');
    try {
      await createUser({ name: name.trim(), email: email.trim(), password, role: 'reception' });
      setName(''); setEmail(''); setPassword('');
      setMessage(tr('Reception account created.'));
      await reload();
    } catch (error) {
      setMessage(typeof error === 'object' && error && 'message' in error ? String(error.message) : tr('Could not complete the request.'));
    } finally { setBusy(false); }
  };
  const deactivate = async (id: number) => {
    if (!window.confirm(tr('Deactivate this reception account?'))) return;
    setBusy(true); setMessage('');
    try { await deactivateUser(id); await reload(); }
    catch { setMessage(tr('Could not complete the request.')); }
    finally { setBusy(false); }
  };
  return <section className="panel flow-card reception-accounts">
    <div className="flow-title"><Users size={21}/><div><h2>{tr('Reception accounts')}</h2><p>{tr('Create a separate sign-in for each receptionist.')}</p></div></div>
    <form className="flow-actions" onSubmit={(event) => void create(event)}>
      <label>{tr('Full name')}<input required value={name} onChange={(event) => setName(event.target.value)}/></label>
      <label>{tr('Email address')}<input type="email" required value={email} onChange={(event) => setEmail(event.target.value)}/></label>
      <label>{tr('Password')}<input type="password" autoComplete="new-password" required minLength={12} value={password} onChange={(event) => setPassword(event.target.value)}/></label>
      <button className="primary-button" disabled={busy} type="submit">{tr('Create reception account')}</button>
    </form>
    {message && <p role="status">{message}</p>}
    {users.map((user) => <div className="drawer-withdrawal" key={user.id}><span>{user.name} · {user.email}</span>
      {user.is_active && <button disabled={busy} onClick={() => void deactivate(user.id)}>{tr('Deactivate')}</button>}</div>)}
  </section>;
}

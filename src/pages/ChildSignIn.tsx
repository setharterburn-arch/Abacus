import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import styles from '../ui/ui.module.css';

type ChildOption = { id: string; display_name: string; grade_level: number };

export function ChildSignInPage() {
  const [familyCode, setFamilyCode] = useState('');
  const [children, setChildren] = useState<ChildOption[]>([]);
  const [childId, setChildId] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const { setChildSession } = useSession();
  const navigate = useNavigate();

  const loadFamily = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      const data = await api<{ children: ChildOption[] }>('/api/child/family', { body: { familyCode } });
      setChildren(data.children);
      setChildId(data.children[0]?.id ?? '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not find that family');
    }
  };

  const login = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      const data = await api<{ token: string; child: { id: string; displayName: string; gradeLevel: number } }>('/api/child/login', {
        body: { familyCode, childId, pin },
      });
      setChildSession(data.token, data.child);
      navigate('/learn');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in');
    }
  };

  return (
    <div className={styles.stack}>
      <h1>Student sign in</h1>
      <form onSubmit={loadFamily}>
        <div className={styles.field}>
          <label htmlFor="family">Family code</label>
          <input id="family" value={familyCode} onChange={(e) => setFamilyCode(e.target.value.toUpperCase())} required />
        </div>
        <button className={styles.btnSecondary} type="submit">Find profiles</button>
      </form>
      {children.length > 0 && (
        <form onSubmit={login}>
          <div className={styles.field}>
            <label htmlFor="child">Who is working?</label>
            <select id="child" value={childId} onChange={(e) => setChildId(e.target.value)}>
              {children.map((child) => (
                <option key={child.id} value={child.id}>{child.display_name}</option>
              ))}
            </select>
          </div>
          <div className={styles.field}>
            <label htmlFor="pin">PIN</label>
            <input id="pin" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value)} required />
          </div>
          <button className={styles.btn} type="submit">Start</button>
        </form>
      )}
      {error && <p className={styles.error} role="alert">{error}</p>}
    </div>
  );
}

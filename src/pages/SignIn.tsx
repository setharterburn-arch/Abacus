import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase, supabaseConfigured } from '../lib/supabase';
import { useSession } from '../lib/session';
import styles from '../ui/ui.module.css';

export function SignInPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const { refreshParent } = useSession();

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    if (!supabaseConfigured || !supabase) {
      setError('Supabase is not configured in this environment.');
      return;
    }
    setBusy(true);
    try {
      if (mode === 'in') {
        const { error: signError } = await supabase.auth.signInWithPassword({ email, password });
        if (signError) throw signError;
      } else {
        const { error: signError } = await supabase.auth.signUp({ email, password });
        if (signError) throw signError;
      }
      await refreshParent();
      navigate('/parent');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className={styles.stack} onSubmit={onSubmit}>
      <h1>{mode === 'in' ? 'Parent sign in' : 'Create a parent account'}</h1>
      <p>Students sign in separately with a family code and PIN. <Link to="/child-signin">Student sign in</Link></p>
      <div className={styles.field}>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </div>
      <div className={styles.field}>
        <label htmlFor="password">Password</label>
        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} />
      </div>
      {error && <p className={styles.error} role="alert">{error}</p>}
      <button className={styles.btn} disabled={busy} type="submit">{mode === 'in' ? 'Sign in' : 'Create account'}</button>
      <button className={styles.btnSecondary} type="button" onClick={() => setMode(mode === 'in' ? 'up' : 'in')}>
        {mode === 'in' ? 'Need an account?' : 'Have an account?'}
      </button>
    </form>
  );
}

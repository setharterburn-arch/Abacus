import { Link } from 'react-router-dom';
import styles from '../ui/ui.module.css';

export function HomePage() {
  return (
    <div className={styles.stack}>
      <h1>Math practice for homeschool families</h1>
      <p>Parents assign generated homework and their own questions. Students practice by skill, then see worked solutions after a test or assignment is submitted.</p>
      <div className={styles.row}>
        <Link className={styles.btn} to="/try">Try a sample</Link>
        <Link className={styles.btnSecondary} to="/signin">Parent sign in</Link>
        <Link className={styles.btnSecondary} to="/child-signin">Student sign in</Link>
      </div>
    </div>
  );
}

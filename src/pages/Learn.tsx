import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import { GRADES, skillsForGrade, topicsForGrade, getSkill, generateQuestion } from '../engine/catalog';
import { answersEquivalent } from '../engine/equivalence';
import { gradeLabel } from '../engine/helpers';
import { QuestionCard } from '../ui/QuestionCard';
import { MathText } from '../ui/MathText';
import { masteryLabel } from '../progress/feedback';
import styles from '../ui/ui.module.css';
import type { GradeLevel } from '../engine/types';

export function LearnTodayPage() {
  const { child } = useSession();
  return (
    <div className={styles.stack}>
      <h1>Today</h1>
      <p>Continue practice or open assigned homework.</p>
      <div className={styles.row}>
        <Link className={styles.btn} to="/learn/skills">Practice a skill</Link>
        <Link className={styles.btnSecondary} to="/learn/homework">Homework</Link>
      </div>
      {child && <p className={styles.muted}>Working in {gradeLabel(child.gradeLevel)}.</p>}
    </div>
  );
}

export function SkillsPage() {
  const { child } = useSession();
  const [grade, setGrade] = useState<GradeLevel>((child?.gradeLevel ?? 3) as GradeLevel);
  const [topic, setTopic] = useState<string | null>(null);
  const topics = topicsForGrade(grade);
  const skills = skillsForGrade(grade).filter((skill) => !topic || skill.topic === topic);

  return (
    <div className={styles.stack}>
      <h1>Skills</h1>
      <div className={styles.field}>
        <label htmlFor="grade">Grade</label>
        <select id="grade" value={grade} onChange={(e) => { setGrade(Number(e.target.value) as GradeLevel); setTopic(null); }}>
          {GRADES.map((g) => <option key={g} value={g}>{gradeLabel(g)}</option>)}
        </select>
      </div>
      <div className={styles.row}>
        <button className={styles.btnSecondary} type="button" onClick={() => setTopic(null)}>All topics</button>
        {topics.map((item) => (
          <button key={item} className={styles.btnSecondary} type="button" onClick={() => setTopic(item)}>{item}</button>
        ))}
      </div>
      <div className={styles.list}>
        {skills.map((skill) => (
          <Link key={skill.id} to={`/learn/practice/${skill.id}`}>
            <span>{skill.title}</span>
            <span className={styles.muted}>{skill.topic}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}

export function PracticePage({ skillId }: { skillId: string }) {
  const skill = getSkill(skillId);
  const { childToken } = useSession();
  const [seed, setSeed] = useState(1);
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const [windowStats, setWindowStats] = useState({ attempts: 0, correct: 0 });
  if (!skill) return <p>Unknown skill.</p>;
  const question = generateQuestion(skill.id, seed);
  const correct = answersEquivalent(answer, question.answer, question.accepted);
  const target = 80;

  const check = async () => {
    setChecked(true);
    const next = { attempts: windowStats.attempts + 1, correct: windowStats.correct + (correct ? 1 : 0) };
    setWindowStats(next);
    if (childToken) {
      await api('/api/practice/record', { token: childToken, body: { skillId: skill.id, seed, correct } }).catch(() => undefined);
    }
  };

  return (
    <div className={styles.stack}>
      <h1>{skill.title}</h1>
      <p className={styles.muted}>{skill.summary} Target: {target}%.</p>
      <p>{masteryLabel(windowStats.correct, windowStats.attempts, target)}</p>
      <QuestionCard question={question} value={answer} onChange={setAnswer} disabled={checked} />
      {!checked ? (
        <button className={styles.btn} type="button" disabled={!answer} onClick={check}>Check</button>
      ) : (
        <div className={styles.banner}>
          <p className={correct ? styles.success : styles.error}>{correct ? 'Correct.' : `Answer: ${question.answer}`}</p>
          <ol>{question.solutionSteps.map((step) => <li key={step}><MathText text={step} /></li>)}</ol>
          <button className={styles.btn} type="button" onClick={() => { setSeed((s) => s + 1); setAnswer(''); setChecked(false); }}>Next question</button>
        </div>
      )}
    </div>
  );
}

export function HomeworkListPage() {
  const { childToken } = useSession();
  const [rows, setRows] = useState<Array<{ id: string; title: string; kind: string }>>([]);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!childToken) return;
    api<{ assignments: Array<{ id: string; title: string; kind: string }> }>('/api/child/assignments', { token: childToken })
      .then((data) => setRows(data.assignments))
      .catch((err) => setError(err.message));
  }, [childToken]);
  return (
    <div className={styles.stack}>
      <h1>Homework</h1>
      {error && <p className={styles.error}>{error}</p>}
      {rows.length === 0 && <p>No assignments yet.</p>}
      <div className={styles.list}>
        {rows.map((row) => (
          <Link key={row.id} to={`/learn/homework/${row.id}`}>{row.title}<span className={styles.muted}>{row.kind}</span></Link>
        ))}
      </div>
    </div>
  );
}

export function ProgressPage() {
  const { childToken } = useSession();
  const [mastery, setMastery] = useState<Array<{ skill_id: string; attempts: number; correct: number; target_pct: number }>>([]);
  const [history, setHistory] = useState<Array<{ assignmentId: string; title: string; kind: string; score: number | null }>>([]);
  useEffect(() => {
    if (!childToken) return;
    api<{ mastery: typeof mastery; history: typeof history }>('/api/child/progress', { token: childToken })
      .then((data) => {
        setMastery(data.mastery);
        setHistory(data.history ?? []);
      })
      .catch(() => undefined);
  }, [childToken]);
  return (
    <div className={styles.stack}>
      <h1>Progress</h1>
      <h2>Practice</h2>
      {mastery.length === 0 && <p>Practice a skill to start a record.</p>}
      <div className={styles.list}>
        {mastery.map((row) => (
          <div key={row.skill_id} className={styles.card}>
            <strong>{getSkill(row.skill_id)?.title ?? row.skill_id}</strong>
            <p>{masteryLabel(row.correct, row.attempts, row.target_pct)}</p>
          </div>
        ))}
      </div>
      <h2>Homework and tests</h2>
      {history.length === 0 && <p>No submitted assignments yet.</p>}
      <div className={styles.list}>
        {history.map((row) => (
          <div key={row.assignmentId} className={styles.card}>
            <strong>{row.title}</strong>
            <p>{row.kind} · {row.score ?? '—'}%</p>
          </div>
        ))}
      </div>
    </div>
  );
}

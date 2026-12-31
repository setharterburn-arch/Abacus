import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import { supabase } from '../lib/supabase';
import { GRADES, SKILLS, generateQuestion, getSkill, skillsForGrade } from '../engine/catalog';
import { gradeLabel } from '../engine/helpers';
import { MathText } from '../ui/MathText';
import { masteryLabel } from '../progress/feedback';
import styles from '../ui/ui.module.css';
import type { GradeLevel } from '../engine/types';

type ChildRow = { id: string; display_name: string; grade_level: number };

export function ParentChildrenPage() {
  const { parent, parentToken } = useSession();
  const [children, setChildren] = useState<ChildRow[]>([]);
  const [name, setName] = useState('');
  const [grade, setGrade] = useState(1);
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');

  const refreshChildren = async () => {
    if (!parentToken) return;
    const data = await api<{ children: ChildRow[] }>('/api/parent/children', { token: parentToken });
    setChildren(data.children);
  };

  useEffect(() => {
    if (!parentToken) return;
    api<{ children: ChildRow[] }>('/api/parent/children', { token: parentToken })
      .then((data) => setChildren(data.children))
      .catch((err: Error) => setError(err.message));
  }, [parentToken]);

  const create = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    try {
      await api('/api/parent/children', { token: parentToken, body: { displayName: name, gradeLevel: grade, pin } });
      setName('');
      setPin('');
      await refreshChildren();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not add child');
    }
  };

  return (
    <div className={styles.stack}>
      <h1>Children</h1>
      {parent && <p>Family code: <strong>{parent.family_code}</strong></p>}
      <div className={styles.list}>
        {children.map((child) => (
          <div key={child.id} className={styles.card}>{child.display_name} · {gradeLabel(child.grade_level)}</div>
        ))}
      </div>
      <form onSubmit={create} className={styles.card}>
        <h2>Add a child</h2>
        <div className={styles.field}><label htmlFor="child-name">Name</label><input id="child-name" value={name} onChange={(e) => setName(e.target.value)} required /></div>
        <div className={styles.field}>
          <label htmlFor="child-grade">Grade</label>
          <select id="child-grade" value={grade} onChange={(e) => setGrade(Number(e.target.value))}>
            {GRADES.map((g) => <option key={g} value={g}>{gradeLabel(g)}</option>)}
          </select>
        </div>
        <div className={styles.field}><label htmlFor="child-pin">PIN (4-6 digits)</label><input id="child-pin" value={pin} onChange={(e) => setPin(e.target.value)} required /></div>
        <button className={styles.btn} type="submit">Save child</button>
      </form>
      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}

export function ParentAssignmentsPage() {
  const { parent, parentToken } = useSession();
  const [children, setChildren] = useState<ChildRow[]>([]);
  const [childId, setChildId] = useState('');
  const [title, setTitle] = useState('Practice set');
  const [kind, setKind] = useState<'homework' | 'test'>('homework');
  const [skillId, setSkillId] = useState(SKILLS[0].id);
  const [count, setCount] = useState(8);
  const [authored, setAuthored] = useState<Array<{ id: string; prompt: string }>>([]);
  const [selectedAuthored, setSelectedAuthored] = useState<string[]>([]);
  const [existing, setExisting] = useState<Array<{ id: string; title: string; kind: string; child_id: string }>>([]);
  const [message, setMessage] = useState('');

  const loadLists = async () => {
    if (!supabase || !parent) return;
    const questions = await supabase.from('abacus_authored_questions').select('id, prompt').eq('parent_id', parent.id).order('created_at', { ascending: false });
    setAuthored(questions.data ?? []);
    const assignments = await supabase.from('abacus_assignments').select('id, title, kind, child_id').eq('parent_id', parent.id).order('created_at', { ascending: false });
    setExisting(assignments.data ?? []);
  };

  useEffect(() => {
    if (!parentToken) return;
    api<{ children: ChildRow[] }>('/api/parent/children', { token: parentToken }).then((data) => {
      setChildren(data.children);
      setChildId(data.children[0]?.id ?? '');
    });
  }, [parentToken]);

  useEffect(() => { void loadLists(); }, [parent?.id]);

  const create = async (event: FormEvent) => {
    event.preventDefault();
    if (!supabase || !parent || !childId) return;
    const generated = Array.from({ length: count }, (_, i) => ({
      source: 'generator' as const,
      skillId,
      seed: Date.now() % 100000 + i * 17,
    }));
    const custom = selectedAuthored.map((questionId) => ({ source: 'authored' as const, questionId }));
    const items = [...generated, ...custom];
    if (items.length === 0) {
      setMessage('Add generated questions or a saved question.');
      return;
    }
    const { error } = await supabase.from('abacus_assignments').insert({
      parent_id: parent.id,
      child_id: childId,
      title,
      kind,
      items,
    });
    setMessage(error ? error.message : 'Assignment created.');
    if (!error) await loadLists();
  };

  return (
    <div className={styles.stack}>
    <form className={styles.stack} onSubmit={create}>
      <h1>Assignments</h1>
      <div className={styles.field}>
        <label htmlFor="assign-child">Child</label>
        <select id="assign-child" value={childId} onChange={(e) => setChildId(e.target.value)}>
          {children.map((child) => <option key={child.id} value={child.id}>{child.display_name}</option>)}
        </select>
      </div>
      <div className={styles.field}><label htmlFor="assign-title">Title</label><input id="assign-title" value={title} onChange={(e) => setTitle(e.target.value)} /></div>
      <div className={styles.field}>
        <label htmlFor="assign-kind">Type</label>
        <select id="assign-kind" value={kind} onChange={(e) => setKind(e.target.value as 'homework' | 'test')}>
          <option value="homework">Homework</option>
          <option value="test">Test</option>
        </select>
      </div>
      <div className={styles.field}>
        <label htmlFor="assign-skill">Skill</label>
        <select id="assign-skill" value={skillId} onChange={(e) => setSkillId(e.target.value)}>
          {SKILLS.map((skill) => <option key={skill.id} value={skill.id}>{gradeLabel(skill.grade)} · {skill.title}</option>)}
        </select>
      </div>
      <div className={styles.field}><label htmlFor="assign-count">Generated question count</label><input id="assign-count" type="number" min={0} max={30} value={count} onChange={(e) => setCount(Number(e.target.value))} /></div>
      <fieldset className={styles.field}>
        <legend>Include my questions</legend>
        {authored.length === 0 && <p className={styles.muted}>No saved questions yet.</p>}
        {authored.map((question) => (
          <label key={question.id} className={styles.checkRow}>
            <input
              type="checkbox"
              checked={selectedAuthored.includes(question.id)}
              onChange={(event) => {
                setSelectedAuthored((current) => event.target.checked ? [...current, question.id] : current.filter((id) => id !== question.id));
              }}
            />
            <span>{question.prompt}</span>
          </label>
        ))}
      </fieldset>
      <button className={styles.btn} type="submit">Create assignment</button>
      {message && <p>{message}</p>}
    </form>
    <h2>Existing assignments</h2>
    {existing.length === 0 && <p>No assignments yet.</p>}
    <div className={styles.list}>
      {existing.map((row) => (
        <div key={row.id} className={styles.card}>
          <strong>{row.title}</strong>
          <p className={styles.muted}>{row.kind} · {children.find((child) => child.id === row.child_id)?.display_name ?? 'Child'}</p>
        </div>
      ))}
    </div>
    </div>
  );
}

export function ParentQuestionsPage() {
  const { parent } = useSession();
  const [prompt, setPrompt] = useState('');
  const [answer, setAnswer] = useState('');
  const [type, setType] = useState<'input' | 'mc'>('input');
  const [options, setOptions] = useState('A\nB\nC\nD');
  const [solution, setSolution] = useState('');
  const [message, setMessage] = useState('');

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!supabase || !parent) return;
    const { error } = await supabase.from('abacus_authored_questions').insert({
      parent_id: parent.id,
      prompt,
      item_type: type,
      options: type === 'mc' ? options.split('\n').map((line) => line.trim()).filter(Boolean) : null,
      answer_key: answer,
      solution_steps: solution.split('\n').map((line) => line.trim()).filter(Boolean),
    });
    setMessage(error ? error.message : 'Question saved.');
  };

  return (
    <form className={styles.stack} onSubmit={save}>
      <h1>My Questions</h1>
      <div className={styles.field}><label htmlFor="q-prompt">Prompt</label><textarea id="q-prompt" value={prompt} onChange={(e) => setPrompt(e.target.value)} required /></div>
      <div className={styles.field}>
        <label htmlFor="q-type">Type</label>
        <select id="q-type" value={type} onChange={(e) => setType(e.target.value as 'input' | 'mc')}>
          <option value="input">Typed answer</option>
          <option value="mc">Multiple choice</option>
        </select>
      </div>
      {type === 'mc' && (
        <div className={styles.field}><label htmlFor="q-options">Options, one per line</label><textarea id="q-options" value={options} onChange={(e) => setOptions(e.target.value)} /></div>
      )}
      <div className={styles.field}><label htmlFor="q-answer">Answer</label><input id="q-answer" value={answer} onChange={(e) => setAnswer(e.target.value)} required /></div>
      <div className={styles.field}><label htmlFor="q-solution">Worked solution, one step per line</label><textarea id="q-solution" value={solution} onChange={(e) => setSolution(e.target.value)} /></div>
      <button className={styles.btn} type="submit">Save question</button>
      {message && <p>{message}</p>}
    </form>
  );
}

export function WorksheetsPage() {
  const [grade, setGrade] = useState<GradeLevel>(3);
  const [skillId, setSkillId] = useState(skillsForGrade(3)[0]?.id ?? SKILLS[0].id);
  const [count, setCount] = useState(10);
  const [includeKey, setIncludeKey] = useState(true);
  const skills = skillsForGrade(grade);
  const questions = useMemo(
    () => Array.from({ length: count }, (_, i) => generateQuestion(skillId, 100 + i)),
    [skillId, count],
  );

  return (
    <div className={styles.stack}>
      <h1>Worksheets</h1>
      <div className={`${styles.row} no-print`}>
        <div className={styles.field}>
          <label htmlFor="ws-grade">Grade</label>
          <select id="ws-grade" value={grade} onChange={(e) => {
            const next = Number(e.target.value) as GradeLevel;
            setGrade(next);
            setSkillId(skillsForGrade(next)[0].id);
          }}>
            {GRADES.map((g) => <option key={g} value={g}>{gradeLabel(g)}</option>)}
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor="ws-skill">Skill</label>
          <select id="ws-skill" value={skillId} onChange={(e) => setSkillId(e.target.value)}>
            {skills.map((skill) => <option key={skill.id} value={skill.id}>{skill.title}</option>)}
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor="ws-count">Count</label>
          <input id="ws-count" type="number" min={1} max={30} value={count} onChange={(e) => setCount(Number(e.target.value))} />
        </div>
        <label className={styles.checkRow}>
          <input type="checkbox" checked={includeKey} onChange={(e) => setIncludeKey(e.target.checked)} />
          <span>Include answer key</span>
        </label>
        <button className={styles.btn} type="button" onClick={() => window.print()}>Print</button>
      </div>
      <h2>{getSkill(skillId)?.title}</h2>
      <ol>
        {questions.map((question) => (
          <li key={question.seed} style={{ marginBottom: 16 }}>
            <MathText text={question.prompt} />
            {question.options && <p>{question.options.join(' · ')}</p>}
            <p>Answer: _______________________</p>
          </li>
        ))}
      </ol>
      {includeKey && <section className="answer-key">
        <h2>Answer key</h2>
        <ol>
          {questions.map((question) => (
            <li key={`k-${question.seed}`}>
              <strong>{question.answer}</strong>
              <ol>{question.solutionSteps.map((step) => <li key={step}><MathText text={step} /></li>)}</ol>
            </li>
          ))}
        </ol>
      </section>}
    </div>
  );
}

export function ReportsPage() {
  const { parentToken } = useSession();
  const [children, setChildren] = useState<ChildRow[]>([]);
  const [childId, setChildId] = useState('');
  const [mastery, setMastery] = useState<Array<{ skill_id: string; attempts: number; correct: number; target_pct: number }>>([]);
  const [history, setHistory] = useState<Array<{ assignmentId: string; title: string; kind: string; status: string; score: number | null }>>([]);

  useEffect(() => {
    if (!parentToken) return;
    api<{ children: ChildRow[] }>('/api/parent/children', { token: parentToken }).then((data) => {
      setChildren(data.children);
      setChildId(data.children[0]?.id ?? '');
    });
  }, [parentToken]);

  useEffect(() => {
    if (!parentToken || !childId) return;
    api<{ mastery: typeof mastery; history: typeof history }>(`/api/parent/report?childId=${encodeURIComponent(childId)}`, { token: parentToken })
      .then((data) => {
        setMastery(data.mastery);
        setHistory(data.history);
      })
      .catch(() => undefined);
  }, [childId, parentToken]);

  const child = children.find((row) => row.id === childId);

  return (
    <div className={styles.stack}>
      <h1>Progress report</h1>
      <div className={`${styles.field} no-print`}>
        <label htmlFor="report-child">Child</label>
        <select id="report-child" value={childId} onChange={(e) => setChildId(e.target.value)}>
          {children.map((row) => <option key={row.id} value={row.id}>{row.display_name}</option>)}
        </select>
      </div>
      <button className={`${styles.btn} no-print`} type="button" onClick={() => window.print()}>Print report</button>
      <p>{child ? `${child.display_name}, ${gradeLabel(child.grade_level)}` : 'Add a child to print a report.'}</p>
      <h2>Practice</h2>
      {mastery.length === 0 && <p>No practice recorded yet.</p>}
      <div className={styles.reportList}>
        {mastery.map((row) => (
          <article key={row.skill_id} className={styles.reportCard}>
            <strong>{getSkill(row.skill_id)?.title ?? row.skill_id}</strong>
            <p>{masteryLabel(row.correct, row.attempts, row.target_pct)}</p>
          </article>
        ))}
      </div>
      <h2>Homework and tests</h2>
      {history.length === 0 && <p>No assignments yet.</p>}
      <div className={styles.reportList}>
        <div className={styles.reportHead} aria-hidden="true">
          <span>Assignment</span><span>Type</span><span>Status</span><span>Score</span>
        </div>
        {history.map((row) => (
          <article key={row.assignmentId} className={`${styles.reportCard} ${styles.cols4}`}>
            <strong>{row.title}</strong>
            <div className={styles.reportMeta}>
              <span>{row.kind}</span>
              <span>{row.status.replace('_', ' ')}</span>
              <span>{row.score == null ? 'No score yet' : `${row.score}%`}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

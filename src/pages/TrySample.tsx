import { useMemo, useState } from 'react';
import { generateQuestion, SKILLS } from '../engine/catalog';
import { answersEquivalent } from '../engine/equivalence';
import { QuestionCard } from '../ui/QuestionCard';
import { MathText } from '../ui/MathText';
import styles from '../ui/ui.module.css';

const SAMPLE = SKILLS.filter((skill) => skill.grade <= 2 && skill.generate(3).visual).slice(0, 5);

export function TrySamplePage() {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState('');
  const [checked, setChecked] = useState(false);
  const skill = SAMPLE[index];
  const question = useMemo(() => generateQuestion(skill.id, 7 + index), [skill.id, index]);
  const correct = answersEquivalent(answer, question.answer, question.accepted);

  return (
    <div className={styles.stack}>
      <h1>Sample practice</h1>
      <p className={styles.muted}>No account needed. These questions come from the same generators used for homework.</p>
      <p>{skill.title}</p>
      <QuestionCard question={question} value={answer} onChange={setAnswer} disabled={checked} />
      {!checked ? (
        <button className={styles.btn} type="button" onClick={() => setChecked(true)} disabled={!answer}>Check</button>
      ) : (
        <div className={styles.banner}>
          <p className={correct ? styles.success : styles.error}>{correct ? 'Correct.' : 'Not yet.'}</p>
          <ol>
            {question.solutionSteps.map((step) => <li key={step}><MathText text={step} /></li>)}
          </ol>
          <button
            className={styles.btn}
            type="button"
            onClick={() => {
              setIndex((value) => (value + 1) % SAMPLE.length);
              setAnswer('');
              setChecked(false);
            }}
          >
            Next sample
          </button>
        </div>
      )}
    </div>
  );
}

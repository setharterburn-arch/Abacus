import { MathText } from './MathText';
import { VisualFigure } from './VisualFigure';
import styles from './ui.module.css';
import type { PublicQuestion } from '../engine/types';

export function QuestionCard({
  question,
  value,
  onChange,
  disabled,
}: {
  question: PublicQuestion;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className={styles.card}>
      {question.visual ? <VisualFigure spec={question.visual} /> : null}
      <p><MathText text={question.prompt} /></p>
      {question.type === 'mc' ? (
        <div>
          {(question.options ?? []).map((option) => (
            <button
              key={option}
              type="button"
              className={styles.option}
              aria-pressed={value === option}
              disabled={disabled}
              onClick={() => onChange(option)}
            >
              <MathText text={option} />
            </button>
          ))}
        </div>
      ) : (
        <div className={styles.field}>
          <label htmlFor="answer">Your answer</label>
          <input
            id="answer"
            value={value}
            disabled={disabled}
            onChange={(event) => onChange(event.target.value)}
            autoComplete="off"
          />
        </div>
      )}
    </div>
  );
}

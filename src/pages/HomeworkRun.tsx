import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import { QuestionCard } from '../ui/QuestionCard';
import { MathText } from '../ui/MathText';
import styles from '../ui/ui.module.css';
import type { PublicQuestion, ReviewQuestion } from '../engine/types';

export function HomeworkRunPage({ assignmentId }: { assignmentId: string }) {
  const { childToken } = useSession();
  const [questions, setQuestions] = useState<PublicQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [review, setReview] = useState<Array<ReviewQuestion & { response: string; isCorrect: boolean }> | null>(null);
  const [score, setScore] = useState<number | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!childToken) return;
    api<{
      submitted?: boolean;
      score?: number;
      questions?: PublicQuestion[];
      review?: Array<ReviewQuestion & { response: string; isCorrect: boolean }>;
    }>('/api/assignment/start', { token: childToken, body: { assignmentId } })
      .then((data) => {
        if (data.submitted && data.review) {
          setScore(data.score ?? null);
          setReview(data.review);
          return;
        }
        setQuestions(data.questions ?? []);
      })
      .catch((err) => setError(err.message));
  }, [assignmentId, childToken]);

  const submit = async () => {
    if (!childToken) return;
    try {
      const data = await api<{ score: number; review: Array<ReviewQuestion & { response: string; isCorrect: boolean }> }>(
        '/api/assignment/submit',
        { token: childToken, body: { assignmentId, answers } },
      );
      setScore(data.score);
      setReview(data.review);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit');
    }
  };

  if (error) return <p className={styles.error}>{error}</p>;
  if (review) {
    return (
      <div className={styles.stack}>
        <h1>Results: {score}%</h1>
        {review.map((item) => (
          <div key={item.itemIndex} className={styles.card}>
            <p><MathText text={item.prompt} /></p>
            <p>Your answer: {item.response || '(blank)'}</p>
            <p className={item.isCorrect ? styles.success : styles.error}>{item.isCorrect ? 'Correct' : `Correct answer: ${item.answer}`}</p>
            <ol>{item.solutionSteps.map((step) => <li key={step}><MathText text={step} /></li>)}</ol>
          </div>
        ))}
      </div>
    );
  }

  const question = questions[index];
  if (!question) return <p>Loading assignment...</p>;
  return (
    <div className={styles.stack}>
      <h1>Question {index + 1} of {questions.length}</h1>
      <QuestionCard
        question={question}
        value={answers[String(index)] ?? ''}
        onChange={(value) => setAnswers((prev) => ({ ...prev, [String(index)]: value }))}
      />
      <div className={styles.row}>
        <button className={styles.btnSecondary} type="button" disabled={index === 0} onClick={() => setIndex(index - 1)}>Back</button>
        {index < questions.length - 1 ? (
          <button className={styles.btn} type="button" onClick={() => setIndex(index + 1)}>Next</button>
        ) : (
          <button className={styles.btn} type="button" onClick={submit}>Submit</button>
        )}
      </div>
    </div>
  );
}

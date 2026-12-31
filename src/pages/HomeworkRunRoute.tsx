import { useParams } from 'react-router-dom';
import { HomeworkRunPage } from './HomeworkRun';

export default function HomeworkRunRoute() {
  const { assignmentId } = useParams();
  return <HomeworkRunPage assignmentId={assignmentId || ''} />;
}

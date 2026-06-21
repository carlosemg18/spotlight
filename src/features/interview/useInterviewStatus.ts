import { useLiveQuery } from 'dexie-react-hooks';
import {
  db,
  setInterviewStatus,
  type InterviewStatusValue,
} from '../../lib/db';

/** Reactive map of questionId → status, plus a setter. */
export function useInterviewStatus() {
  const rows = useLiveQuery(() => db.interviewStatus.toArray(), [], []);
  const map = new Map(rows.map((r) => [r.questionId, r.status]));

  /** Tap the active status again to clear it. */
  const set = (questionId: string, status: InterviewStatusValue) => {
    const current = map.get(questionId);
    return setInterviewStatus(questionId, current === status ? null : status);
  };

  return {
    statusOf: (id: string) => map.get(id),
    needWorkCount: rows.filter((r) => r.status === 'need-work').length,
    gotItCount: rows.filter((r) => r.status === 'got-it').length,
    set,
  };
}

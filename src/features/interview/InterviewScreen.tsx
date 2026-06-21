import { SectionScreen } from '../../components/SectionScreen';
import { navItem } from '../../app/nav';

export function InterviewScreen() {
  return (
    <SectionScreen
      item={navItem('interview')}
      milestone="Arrives in Milestone 5"
      upcoming={[
        'A question bank for Analytics, Data, and ML Engineer roles.',
        'Each question shows what the interviewer is really evaluating.',
        'STAR outlines and tips for behavioral questions.',
        '"Practice out loud" hands the question straight to the recorder.',
      ]}
    />
  );
}

import { SectionScreen } from '../../components/SectionScreen';
import { navItem } from '../../app/nav';

export function ProgressScreen() {
  return (
    <SectionScreen
      item={navItem('progress')}
      milestone="Arrives in Milestone 8"
      upcoming={[
        'Speaking and vocab streaks, total reps, and words mastered.',
        'A timeline of your weekly two-minute talks — replay any of them.',
        'Legible, high-contrast charts that never rely on color alone.',
        'Hear your progress improve week over week.',
      ]}
    />
  );
}

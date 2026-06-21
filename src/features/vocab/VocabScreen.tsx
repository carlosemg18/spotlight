import { SectionScreen } from '../../components/SectionScreen';
import { navItem } from '../../app/nav';

export function VocabScreen() {
  return (
    <SectionScreen
      item={navItem('vocab')}
      milestone="Arrives in Milestones 2–3"
      upcoming={[
        'Browse words by category, search, and mark favorites.',
        'Big cards with a speaker button on the term and every example.',
        'A daily spaced-repetition session (SM-2) that mixes new + due words.',
        'Rotating activities so practice never feels repetitive.',
      ]}
    />
  );
}

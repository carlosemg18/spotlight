import { SectionScreen } from '../../components/SectionScreen';
import { navItem } from '../../app/nav';

export function SpeakScreen() {
  return (
    <SectionScreen
      item={navItem('speak')}
      milestone="Arrives in Milestone 4"
      upcoming={[
        'Four daily modes: Impromptu, Pitch an idea, Inspire, and Vocab upgrade.',
        'A "Show model answer" reveal, annotated with the technique used.',
        'Speak with a live transcript, or type — your choice.',
        'Read both the prompt and the model answer aloud.',
      ]}
    />
  );
}

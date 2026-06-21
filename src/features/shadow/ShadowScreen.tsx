import { SectionScreen } from '../../components/SectionScreen';
import { navItem } from '../../app/nav';

export function ShadowScreen() {
  return (
    <SectionScreen
      item={navItem('shadow')}
      milestone="Arrives in Milestone 7"
      upcoming={[
        'A library of short, speakable lines grouped by theme.',
        'Hear each line with word-by-word highlighting as it plays.',
        'Adjustable speed: 0.5× / 0.75× / 1.0× — slow practice to full pace.',
        'Listen → repeat → optional record & compare → next.',
      ]}
    />
  );
}

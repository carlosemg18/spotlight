import { Card } from './Card';
import { TTSButton } from './TTSButton';
import type { NavItem } from '../app/nav';

interface SectionScreenProps {
  item: NavItem;
  /** Roadmap milestone that builds this section (SPEC §16). */
  milestone: string;
  /** What this section will do, in plain language. */
  upcoming: string[];
}

/**
 * Foundation placeholder for a feature section. Milestone 1 ships the shell,
 * tokens, navigation and settings; each section's real UI arrives in its
 * roadmap milestone. This screen still demonstrates the type scale, contrast,
 * tap targets and TTS so accessibility can be verified on every tab.
 */
export function SectionScreen({ item, milestone, upcoming }: SectionScreenProps) {
  return (
    <div className="flex flex-col gap-5">
      <Card spotlight>
        <div className="flex items-start gap-3">
          <span aria-hidden="true" className="text-[2rem] leading-none">
            {item.icon}
          </span>
          <div className="flex-1">
            <h2 className="text-h2 text-text">{item.label}</h2>
            <p className="mt-2 text-body text-text-muted">{item.blurb}</p>
          </div>
        </div>
        <div className="mt-4">
          <TTSButton text={item.blurb} label="Read this" describe={`the ${item.label} overview`} />
        </div>
      </Card>

      <Card>
        <h3 className="text-h3 text-text">What's coming</h3>
        <p className="mt-1 text-caption font-bold uppercase tracking-wide text-gold">
          {milestone}
        </p>
        <ul className="mt-3 flex flex-col gap-3">
          {upcoming.map((line) => (
            <li key={line} className="flex gap-3 text-body text-text">
              <span aria-hidden="true" className="text-teal">
                ◆
              </span>
              <span>{line}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

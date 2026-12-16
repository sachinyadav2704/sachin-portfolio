import { useTranslation } from 'react-i18next';
import SectionHeading from '../SectionHeading';
import Reveal from '../Reveal';
import Terminal from '../Terminal';

export default function TerminalSection() {
   const { t } = useTranslation();
   return (
      <section id="terminal" className="mx-auto max-w-7xl px-5 py-24 md:px-8 md:py-32">
         <SectionHeading index="06" eyebrow={t('terminal.eyebrow')} title={t('terminal.title')} subtitle={t('terminal.subtitle')} />
         <Reveal className="mx-auto max-w-4xl">
            <Terminal />
         </Reveal>
      </section>
   );
}

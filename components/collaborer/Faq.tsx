'use client';

import { useState } from 'react';
import type { QuestionFaq } from '@/lib/types';
import { cn } from '@/lib/utils';

/**
 * FAQ en accordéon, reprise de l'ancienne page Contact.
 * Une seule réponse ouverte à la fois, comme avant.
 */
export default function Faq({ questions }: { questions: QuestionFaq[] }) {
  const [ouverte, setOuverte] = useState<number | null>(0);

  return (
    <div id="faq" className="scroll-mt-28">
      <h3 className="font-display text-3xl uppercase tracking-brutal text-f2f-white">
        Questions fréquentes
      </h3>

      <ul className="mt-6 divide-y divide-f2f-white/10 border-y border-f2f-white/10">
        {questions.map((item, index) => {
          const estOuverte = ouverte === index;

          return (
            <li key={item.question}>
              <h4>
                <button
                  type="button"
                  onClick={() => setOuverte(estOuverte ? null : index)}
                  aria-expanded={estOuverte}
                  aria-controls={`faq-reponse-${index}`}
                  data-magnetique
                  className="flex w-full items-center justify-between gap-5 py-5 text-left transition-colors hover:text-f2f-yellow"
                >
                  <span className="font-condensed text-lg uppercase tracking-[0.08em] text-f2f-white">
                    {item.question}
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'shrink-0 text-2xl text-f2f-yellow transition-transform duration-300',
                      estOuverte && 'rotate-45',
                    )}
                  >
                    +
                  </span>
                </button>
              </h4>

              <div
                id={`faq-reponse-${index}`}
                hidden={!estOuverte}
                className="overflow-hidden"
              >
                <p className="pb-5 pr-10 text-sm leading-relaxed text-f2f-mist">
                  {item.reponse}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

import { AnimatePresence, motion } from 'motion/react';
import { useRef, useState } from 'react';
import { easeSwiss } from '@/animations/transitions';
import { rise, stagger } from '@/animations/variants';
import { onEnter, Rule } from '@/components/Reveal/Reveal';
import { SectionHeading } from '@/components/SectionHeading/SectionHeading';
import { TechItem } from '@/components/TechItem/TechItem';
import type { Technology, Usage } from '@/data/technologies';
import { languageTag } from '@/i18n/locale';
import { useContent } from '@/i18n/useContent';
import { Wires } from './Wires';

type Selection = { kind: 'tech' | 'usage'; id: string };

function GroupLabel({ children }: { children: string }) {
  return (
    <motion.h3 variants={stagger} {...onEnter} className="label relative mb-1 pb-2 text-secondary">
      <motion.span variants={rise} className="block">
        {children}
      </motion.span>
      <Rule className="top-auto! bottom-0 bg-border" />
    </motion.h3>
  );
}

const isLinked = (tech: Technology, usage: Usage) => tech.usedIn.includes(usage.id);

export function Expertise() {
  const area = useRef<HTMLDivElement>(null);
  const { locale, technologyGroups, usages, ui } = useContent();
  const technologies = technologyGroups.flatMap((group) => group.items);
  const [selection, setSelection] = useState<Selection>({ kind: 'tech', id: technologies[0]!.id });

  // só um dos dois existe por vez: uma tecnologia ou um lugar onde ela foi usada
  const chosenTech = selection.kind === 'tech' ? technologies.find((tech) => tech.id === selection.id) : undefined;
  const chosenUsage = selection.kind === 'usage' ? usages.find((usage) => usage.id === selection.id) : undefined;
  const usageName = (id: string) => usages.find((usage) => usage.id === id)?.name ?? id;
  const title = (chosenTech ?? chosenUsage)?.name;
  const text = chosenUsage
    ? `${chosenUsage.kind}. ${new Intl.ListFormat(languageTag[locale]).format(technologies.filter((tech) => isLinked(tech, chosenUsage)).map((tech) => tech.name))}.`
    : chosenTech?.description;

  return (
    <section id="expertise" tabIndex={-1} aria-labelledby="titulo-expertise" className="border-t border-border bg-background py-(--space-section) outline-none">
      <div className="shell">
        <SectionHeading index="02" label="TECHNOLOGY STACK" title={ui.expertise.title} id="titulo-expertise" />

        <div ref={area} className="grid-system relative isolate mt-14 desktop:mt-20">
          <div className="col-span-full desktop:col-span-4">
            {technologyGroups.map((group) => (
              <div key={group.label} className="mb-9 last:mb-0">
                <GroupLabel>{group.label}</GroupLabel>
                <ul>
                  {group.items.map((tech) => {
                    const selected = chosenTech?.id === tech.id;
                    const choose = () => setSelection({ kind: 'tech', id: tech.id });
                    return (
                      <li key={tech.id} className="max-desktop:border-b max-desktop:border-border">
                        <TechItem
                          node={`tech-${tech.id}`}
                          selected={selected}
                          linked={Boolean(chosenUsage && isLinked(tech, chosenUsage))}
                          onPreview={choose}
                          onSelect={choose}
                          className="font-display text-h3 font-medium max-desktop:min-h-14"
                        >
                          {tech.name}
                        </TechItem>
                        <AnimatePresence initial={false}>
                          {selected && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.35, ease: easeSwiss }}
                              className="overflow-clip desktop:hidden"
                            >
                              <p className="max-w-[52ch]">{tech.description}</p>
                              <ul className="label flex flex-wrap gap-x-5 gap-y-1.5 pt-3 pb-5 text-secondary">
                                {tech.usedIn.map((id) => (
                                  <li key={id}>{usageName(id)}</li>
                                ))}
                              </ul>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>

          <div className="col-span-4 col-start-9 hidden flex-col desktop:flex">
            <GroupLabel>{ui.expertise.usedIn}</GroupLabel>
            <ul>
              {usages.map((usage) => {
                const choose = () => setSelection({ kind: 'usage', id: usage.id });
                return (
                  <li key={usage.id}>
                    <TechItem
                      node={`usage-${usage.id}`}
                      align="end"
                      meta={usage.kind}
                      selected={chosenUsage?.id === usage.id}
                      linked={Boolean(chosenTech && isLinked(chosenTech, usage))}
                      onPreview={choose}
                      onSelect={choose}
                      className="scroll-mb-48 font-medium whitespace-nowrap wide:min-h-14 wide:text-lg"
                    >
                      {usage.name}
                    </TechItem>
                  </li>
                );
              })}
            </ul>
            <div aria-live="polite" className="sticky bottom-0 mt-auto min-h-40 border-t border-primary bg-background pt-5 pb-4">
              <motion.div key={`${selection.kind}-${selection.id}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: easeSwiss }}>
                <p className="font-display text-h3 font-medium text-accent">{title}</p>
                <p className="mt-2 max-w-[44ch]">{text}</p>
              </motion.div>
            </div>
          </div>

          <Wires
            area={area}
            wires={technologies.flatMap((tech) =>
              usages
                .filter((usage) => isLinked(tech, usage))
                .map((usage) => ({
                  from: `tech-${tech.id}`,
                  to: `usage-${usage.id}`,
                  active: selection.id === (selection.kind === 'tech' ? tech.id : usage.id),
                })),
            )}
          />
        </div>
      </div>
    </section>
  );
}

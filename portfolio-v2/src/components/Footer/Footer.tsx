import { ArrowUp } from 'lucide-react';
import { motion, useMotionTemplate, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { useRef } from 'react';
import { rise, stagger } from '@/animations/variants';
import { Rule } from '@/components/Reveal/Reveal';
import { useGoToSection } from '@/hooks/useGoToSection';
import { useContent } from '@/i18n/useContent';

/** O nome fecha a página do jeito que o retrato abriu: em linhas, que engrossam até o fim da rolagem. */
function Signature() {
  const { personal } = useContent();
  const root = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: root, offset: ['start end', 'end end'] });
  const gap = useTransform(scrollYProgress, [0.15, 1], [4, 0]);
  const lineEnd = useTransform(gap, (value) => 9 - value);
  const mask = useMotionTemplate`repeating-linear-gradient(to bottom, transparent 0 ${gap}px, #000 ${gap}px ${lineEnd}px, transparent ${lineEnd}px 9px)`;
  return (
    <div ref={root} aria-hidden className="shell">
      {/* cqw: o nome ocupa a largura do conteúdo em qualquer tela */}
      <div className="@container">
        <motion.p
        style={reducedMotion ? undefined : { maskImage: mask, WebkitMaskImage: mask }}
        className="-ml-[0.03em] pt-[0.04em] pb-[0.06em] font-display text-[16.1cqw] leading-[0.8] font-bold tracking-[-0.045em] whitespace-nowrap uppercase"
      >
        {personal.firstName} {personal.lastName}
        <span className="text-accent">.</span>
      </motion.p>
      </div>
    </div>
  );
}

export function Footer() {
  const goTo = useGoToSection();
  const { personal, ui } = useContent();
  return (
    <footer className="overflow-clip border-t border-border pt-12 pb-6 desktop:pt-16">
      <Signature />
      <div className="shell mt-10 desktop:mt-14">
        <motion.div
          className="grid-system relative items-center gap-y-4 pt-5"
          variants={stagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
        >
          <Rule />
          <motion.p variants={rise} className="col-span-full text-sm tablet:col-span-3 desktop:col-span-3">
            <span className="font-display text-base font-bold tracking-[-0.05em]">
              {personal.mark}
              <span className="text-accent">.</span>
            </span>{' '}
            © {new Date().getFullYear()} {personal.firstName} {personal.lastName}
          </motion.p>
          <motion.ul variants={rise} className="col-span-full flex flex-wrap gap-x-6 text-sm tablet:col-span-3 desktop:col-span-4">
            {personal.socials.map((social) => (
              <li key={social.label}>
                <a href={social.href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center">
                  <span className="link-line">{social.label}</span>
                </a>
              </li>
            ))}
          </motion.ul>
          <motion.p variants={rise} className="label col-span-2 text-secondary whitespace-nowrap tablet:col-span-4 desktop:col-span-3">
            React, TypeScript
            <br />
            {personal.location.coordinates.join(' ')}
          </motion.p>
          <motion.button
            variants={rise}
            type="button"
            onClick={() => goTo('inicio')}
            className="group col-span-2 flex min-h-11 cursor-pointer items-center gap-2.5 justify-self-end text-sm hover:text-accent"
          >
            {ui.nav.top}
            <ArrowUp aria-hidden strokeWidth={1.75} className="size-4 text-accent transition-transform duration-300 ease-swiss group-hover:-translate-y-1" />
          </motion.button>
        </motion.div>
      </div>
    </footer>
  );
}

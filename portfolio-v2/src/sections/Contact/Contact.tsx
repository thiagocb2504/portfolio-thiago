import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import { rise, stagger } from '@/animations/variants';
import { SectionHeading } from '@/components/SectionHeading/SectionHeading';
import { useCopy } from '@/hooks/useCopy';
import { useContent } from '@/i18n/useContent';
import { ContactForm } from './ContactForm';

export function Contact() {
  const { personal, ui } = useContent();
  const { status, copy } = useCopy();
  return (
    <section id="contato" tabIndex={-1} aria-labelledby="titulo-contato" className="border-t border-border py-(--space-section) outline-none">
      <div className="shell">
        <SectionHeading index="05" label="LET'S CONNECT" title={ui.contact.title} id="titulo-contato" />

        <div className="grid-system mt-14 gap-y-16 desktop:mt-20">
          <motion.div
            className="col-span-full desktop:order-2 desktop:col-span-8 desktop:col-start-5"
            variants={rise}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.15 }}
          >
            <ContactForm />
          </motion.div>

          <motion.div
            className="col-span-full desktop:order-1 desktop:col-span-3 desktop:row-start-1"
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
          >
            <motion.div variants={rise} className="border-b border-border pb-5">
              <p className="text-sm text-secondary">{ui.contact.direct}</p>
              <a href={`mailto:${personal.email}`} className="mt-3 inline-flex min-h-11 items-center">
                <span className="link-line break-all desktop:max-xl:text-sm">{personal.email}</span>
              </a>
              <br />
              <button type="button" onClick={() => copy(personal.email)} className="min-h-11 cursor-pointer text-sm text-secondary hover:text-accent">
                <span role="status">{ui.contact.copy[status]}</span>
              </button>
            </motion.div>
            <ul>
              {personal.socials.map((social) => (
                <motion.li key={social.label} variants={rise} className="border-b border-border">
                  <a
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex min-h-14 items-center justify-between text-lg font-medium transition-colors duration-200 hover:text-accent"
                  >
                    {social.label}
                    <span className="sr-only">{ui.newTab}</span>
                    <ArrowUpRight
                      aria-hidden
                      strokeWidth={1.75}
                      className="size-5 text-muted transition-[transform,color] duration-300 ease-swiss group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent"
                    />
                  </a>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

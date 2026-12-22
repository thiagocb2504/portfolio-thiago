import { motion } from 'motion/react';
import { useEffect } from 'react';
import { Link } from 'react-router';
import { lockScroll } from '@/animations/scroll';
import { panel } from '@/animations/transitions';
import { maskUp, stagger } from '@/animations/variants';
import { useGoToSection } from '@/hooks/useGoToSection';
import { useContent } from '@/i18n/useContent';

interface MobileMenuProps {
  active: string;
  onClose: () => void;
}

/** Menu de tela cheia. O cabeçalho continua por cima, com o botão de fechar. */
export function MobileMenu({ active, onClose }: MobileMenuProps) {
  const goTo = useGoToSection();
  const { home, navigation, personal, ui } = useContent();
  useEffect(() => {
    const page = document.querySelectorAll('main, footer');
    const desktop = matchMedia('(min-width: 64rem)');
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    lockScroll(true);
    page.forEach((part) => part.setAttribute('inert', ''));
    addEventListener('keydown', onKey);
    desktop.addEventListener('change', onClose);
    return () => {
      lockScroll(false);
      page.forEach((part) => part.removeAttribute('inert'));
      removeEventListener('keydown', onKey);
      desktop.removeEventListener('change', onClose);
    };
  }, [onClose]);

  return (
    <motion.div
      id="menu"
      className="fixed inset-0 z-40 overflow-y-auto overscroll-contain bg-surface pt-(--header-height)"
      initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
      animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
      transition={panel}
    >
      <motion.nav aria-label={ui.nav.menu} className="shell flex min-h-full flex-col justify-between gap-10 py-8" variants={stagger} initial="hidden" animate="visible">
        <ul>
          {navigation.map((item, index) => {
            const content = (
              <span className="block overflow-clip">
                <motion.span variants={maskUp} className="flex items-baseline justify-between">
                  {item.label}
                  <span className="font-mono text-sm font-normal tracking-normal text-secondary">
                    {index}
                  </span>
                </motion.span>
              </span>
            );
            const style = 'block py-3.5 font-display text-[clamp(1.9rem,9vw,3.5rem)] leading-[1.1] font-bold tracking-[-0.04em]';
            return (
              <li key={item.id} className="border-b border-border">
                <Link
                  to={`${home}#${item.id}`}
                  aria-current={active === item.id ? 'true' : undefined}
                  className={`${style} aria-[current]:text-accent`}
                  onClick={(event) => {
                    event.preventDefault();
                    onClose();
                    goTo(item.id);
                  }}
                >
                  {content}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="flex flex-wrap gap-x-7 gap-y-4 pb-4">
          {personal.socials.map((social) => (
            <a key={social.label} href={social.href} className="link-line text-lg">
              {social.label}
            </a>
          ))}
          <a href={`mailto:${personal.email}`} className="link-line text-lg">
            {ui.nav.email}
          </a>
        </div>
      </motion.nav>
    </motion.div>
  );
}

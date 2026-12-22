import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import { snap } from '@/animations/transitions';
import { Availability } from '@/components/Availability/Availability';
import { LanguageSwitch } from '@/components/LanguageSwitch/LanguageSwitch';
import { ScrollProgress } from '@/components/ScrollProgress/ScrollProgress';
import { navigation, type NavItem } from '@/data/navigation';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useGoToSection } from '@/hooks/useGoToSection';
import { isHome, isProject } from '@/i18n/locale';
import { useContent } from '@/i18n/useContent';
import { MobileMenu } from './MobileMenu';

const sectionIds = navigation.pt.map((item) => item.id);

function DesktopLink({ item, index, active }: { item: NavItem; index: number; active: boolean }) {
  const goTo = useGoToSection();
  const { home } = useContent();
  const number = <span className="mr-1.5 font-mono text-label text-secondary">{index}</span>;
  return (
    <Link
      to={`${home}#${item.id}`}
      aria-current={active ? 'true' : undefined}
      onClick={(event) => {
        event.preventDefault();
        goTo(item.id);
      }}
      className="relative flex h-full items-center transition-colors duration-200 hover:text-accent"
    >
      {number}
      {item.label}
      {active && (
        <motion.span layoutId="nav-active" transition={snap} aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] bg-accent" />
      )}
    </Link>
  );
}

export function Header() {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const goTo = useGoToSection();
  const { home, navigation: items, personal, ui } = useContent();
  const { pathname } = useLocation();
  const onHome = isHome(pathname);
  const section = useActiveSection(sectionIds, onHome);
  // as páginas de estudo de caso pertencem a Projetos
  const active = onHome ? section : isProject(pathname) ? 'projetos' : '';

  const close = useCallback(() => {
    setOpen(false);
    toggle.current?.focus();
  }, []);

  return (
    <>
      <header
        className="fixed inset-x-0 top-0 z-50 border-b border-border bg-background"
      >
        <div className="shell grid-system h-(--header-height) items-center">
          <Link
            to={`${home}#inicio`}
            onClick={(event) => {
              event.preventDefault();
              if (open) close();
              goTo('inicio');
            }}
            className="col-span-2 w-max font-display text-2xl leading-none font-bold tracking-[-0.05em]"
          >
            {personal.mark}
            <span className="text-accent">.</span>
            <span className="sr-only"> {personal.firstName} {personal.lastName}, {ui.nav.home}</span>
          </Link>

          <nav aria-label={ui.nav.main} className="col-start-4 col-end-11 hidden h-full items-center gap-4 text-sm wide:gap-7 desktop:flex">
            {items.map((item, index) => (
              <DesktopLink key={item.id} item={item} index={index} active={active === item.id} />
            ))}
          </nav>

          <div className="flex items-center justify-self-end [grid-column:-3/-1] max-desktop:gap-1 xl:gap-2 wide:gap-4">
            <Availability className="hidden xl:flex" />
            <LanguageSwitch />
            <button
              ref={toggle}
              type="button"
              aria-expanded={open}
              aria-controls="menu"
              onClick={() => (open ? close() : setOpen(true))}
              className="-mr-3 flex min-h-11 items-center gap-3 px-3 text-sm font-medium desktop:hidden"
            >
              {open ? ui.nav.close : ui.nav.menu}
              <span aria-hidden className="relative block h-2.5 w-5">
                <motion.span animate={open ? { y: 4, rotate: 45 } : { y: 0, rotate: 0 }} transition={snap} className="absolute inset-x-0 top-0 h-0.5 bg-accent" />
                <motion.span animate={open ? { y: -4, rotate: -45 } : { y: 0, rotate: 0 }} transition={snap} className="absolute inset-x-0 bottom-0 h-0.5 bg-accent" />
              </span>
            </button>
          </div>
        </div>
        <ScrollProgress />
      </header>
      <AnimatePresence>{open && <MobileMenu active={active} onClose={close} />}</AnimatePresence>
    </>
  );
}

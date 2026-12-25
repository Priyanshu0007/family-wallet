"use client";
import { useId, useRef, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useIsPresent } from 'framer-motion';
import { useModal } from '../../lib/useModal';
import Icon from './Icon';

interface SheetProps {
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

const WIDE = '(min-width: 768px)';
const subscribe = (onChange: () => void) => {
  const query = matchMedia(WIDE);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
};

/** Slides up from the bottom on a phone and in from the right on a laptop. */
export default function BottomSheet({ isOpen, ...props }: SheetProps & { isOpen: boolean }) {
  return createPortal(<AnimatePresence>{isOpen && <Panel {...props} />}</AnimatePresence>, document.body);
}

function Panel({ onClose, title, subtitle, children }: SheetProps) {
  const wide = useSyncExternalStore(subscribe, () => matchMedia(WIDE).matches);
  const isPresent = useIsPresent();
  const panel = useRef<HTMLElement>(null);
  const titleId = useId();
  useModal(panel, isPresent, onClose);

  const away = wide ? { x: '100%', y: 0 } : { y: '100%', x: 0 };
  return (
    <>
      <motion.div
        className="veil"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
      />
      <motion.section
        ref={panel}
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        initial={away}
        animate={{ x: 0, y: 0 }}
        exit={{ ...away, transition: { duration: 0.26, ease: [0.32, 0.72, 0, 1] } }}
        transition={{ duration: 0.42, ease: [0.32, 0.72, 0, 1] }}
      >
        <div className="sheet-h">
          <div>
            <h2 id={titleId}>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button className="ib" onClick={onClose} aria-label="Close"><Icon name="x" /></button>
        </div>
        {children}
      </motion.section>
    </>
  );
}

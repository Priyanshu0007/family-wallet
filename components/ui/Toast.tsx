"use client";
import { motion, AnimatePresence } from 'framer-motion';
import { useUiStore } from '../../store/uiStore';

export default function Toast() {
  const { toast, dismissToast } = useUiStore();
  return (
    <div className="toasts" role="status">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            className="toast"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, transition: { duration: 0.15 } }}
            transition={{ duration: 0.3, ease: [0.23, 1, 0.32, 1] }}
          >
            <span>{toast.message}</span>
            {toast.action && (
              <button onClick={() => { toast.action?.run(); dismissToast(); }}>{toast.action.label}</button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

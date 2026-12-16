import { AnimatePresence, motion } from 'framer-motion';
import { FiCheck } from 'react-icons/fi';
import { useApp } from '../context/app-context';

export default function Toast() {
   const { toast } = useApp();
   return (
      <div aria-live="polite" className="print:hidden pointer-events-none fixed inset-x-0 bottom-6 z-[90] flex justify-center px-4">
         <AnimatePresence>
            {toast && (
               <motion.div
                  key={toast.id}
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="flex items-center gap-2 rounded-full border border-line bg-surface px-4 py-2.5 text-sm shadow-2xl shadow-black/20"
               >
                  <span className="grid size-5 place-items-center rounded-full bg-accent text-on-accent">
                     <FiCheck className="size-3" />
                  </span>
                  {toast.message}
               </motion.div>
            )}
         </AnimatePresence>
      </div>
   );
}

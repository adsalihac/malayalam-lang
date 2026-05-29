'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Play, Loader2 } from 'lucide-react';
import { usePlaygroundStore } from '@/store/usePlaygroundStore';
import { compileCode, runCompiledCode } from '@/lib/compiler';
import { cn } from '@/lib/utils';

export function RunButton() {
  const {
    code,
    isRunning,
    setIsRunning,
    addLog,
    clearLogs,
    setCompiledJS,
    setCompileErrors,
    setActiveTab,
  } = usePlaygroundStore();

  const handleRun = async () => {
    if (isRunning || !code.trim()) return;

    setIsRunning(true);
    clearLogs();
    setActiveTab('output');
    addLog('system', '⟫ Compiling Malayalam code…');

    try {
      const result = await compileCode(code);

      if (!result.success || !result.code) {
        const errMsg = result.error ?? 'Compilation failed';
        setCompileErrors([{ message: errMsg }]);
        addLog('error', `Compile error: ${errMsg}`);
        setIsRunning(false);
        return;
      }

      setCompiledJS(result.code);
      setCompileErrors([]);
      addLog('system', '⟫ Running program…');

      const { logs, error } = runCompiledCode(result.code);

      for (const entry of logs) {
        addLog(entry.type, entry.message);
      }

      if (error) {
        addLog('error', `Runtime error: ${error}`);
      } else {
        addLog('success', 'Program executed successfully ✓');
      }
    } catch (err) {
      addLog('error', `Unexpected error: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setIsRunning(false);
    }
  };

  const isIdle = isRunning === false;

  return (
    <motion.button
      onClick={handleRun}
      disabled={isRunning || !code.trim()}
      whileHover={isIdle ? { scale: 1.02, y: -1 } : {}}
      whileTap={isIdle ? { scale: 0.97 } : {}}
      className={cn(
        'relative flex items-center gap-2 px-4 py-2 rounded-lg border font-semibold text-sm',
        'border-primary/80 bg-primary text-primary-foreground shadow-sm',
        'hover:bg-primary/90 hover:shadow-md',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:shadow-none',
        'transition-all duration-200'
      )}
    >
      <AnimatePresence mode="wait">
        {isRunning ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex items-center gap-2"
          >
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Running…</span>
          </motion.div>
        ) : (
          <motion.div
            key="idle"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex items-center gap-2"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>Run</span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.button>
  );
}

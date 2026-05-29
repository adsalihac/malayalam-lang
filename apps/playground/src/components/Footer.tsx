'use client';

import { Star, GitFork, Heart } from 'lucide-react';
import { motion } from 'framer-motion';

export function Footer() {
  return (
    <motion.footer
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.5 }}
      className="flex flex-col items-center gap-2 px-6 py-3 border-t border-border/80 bg-card/60 text-xs text-muted-foreground"
    >
      <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            Open Source
            {' '}
            <span className="text-muted-foreground/40 mx-1">•</span>
            {' '}
            Built with TypeScript
            {' '}
            <span className="text-muted-foreground/40 mx-1">•</span>
            {' '}
            Community Driven
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center sm:justify-end gap-2.5">
          <motion.a
            whileHover={{ scale: 1.05 }}
            href="https://github.com/adsalihac/malayalam-lang"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-1 py-0.5 hover:text-foreground transition-colors"
          >
            <Star className="w-3 h-3" />
            Star on GitHub
          </motion.a>
          <span className="text-muted-foreground/40">•</span>
          <motion.a
            whileHover={{ scale: 1.05 }}
            href="https://github.com/adsalihac/malayalam-lang/fork"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-1 py-0.5 hover:text-foreground transition-colors"
          >
            <GitFork className="w-3 h-3" />
            Fork
          </motion.a>
          <span className="text-muted-foreground/40">•</span>
          <motion.a
            whileHover={{ scale: 1.05 }}
            href="https://github.com/adsalihac/malayalam-lang/blob/main/CONTRIBUTING.md"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-1 py-0.5 hover:text-foreground transition-colors"
          >
            <Heart className="w-3 h-3" />
            Contribute
          </motion.a>
          <span className="text-muted-foreground/40">•</span>
          <a
            href="https://github.com/adsalihac/malayalam-lang"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 px-1 py-0.5 hover:text-foreground transition-colors"
          >
            adsalihac/malayalam-lang
          </a>
          <span className="text-muted-foreground/40">•</span>
          <motion.a
            whileHover={{ scale: 1.05 }}
            href="https://buymeacoffee.com/adsalihac"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 px-1 py-0.5 hover:text-foreground transition-colors"
          >
            <span>☕</span>
            <span>Buy me a coffee</span>
          </motion.a>
        </div>
      </div>
    </motion.footer>
  );
}

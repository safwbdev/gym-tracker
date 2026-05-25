import type { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from './ui/button';
import { cn } from '../lib/utils';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
    variant?: 'default' | 'pulse' | 'outline';
  };
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  secondaryAction,
  className,
  size = 'md',
}: EmptyStateProps) {
  const iconSize = { sm: 'h-8 w-8', md: 'h-12 w-12', lg: 'h-16 w-16' }[size];
  const containerSize = { sm: 'h-12 w-12', md: 'h-16 w-16', lg: 'h-20 w-20' }[size];
  const py = { sm: 'py-8', md: 'py-12', lg: 'py-16' }[size];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className={cn(
        'flex flex-col items-center justify-center text-center',
        py,
        className
      )}
    >
      <div className={cn('flex items-center justify-center rounded-2xl bg-muted mb-4', containerSize)}>
        <Icon className={cn(iconSize, 'text-muted-foreground/50')} />
      </div>

      <h3 className="font-semibold text-base mb-1">{title}</h3>

      {description && (
        <p className="text-sm text-muted-foreground max-w-xs mb-5">{description}</p>
      )}

      {action && (
        <div className="flex flex-col items-center gap-2">
          <Button
            variant={(action.variant ?? 'pulse') as 'default' | 'pulse' | 'outline'}
            size="sm"
            onClick={action.onClick}
          >
            {action.label}
          </Button>
          {secondaryAction && (
            <Button variant="ghost" size="sm" onClick={secondaryAction.onClick}>
              {secondaryAction.label}
            </Button>
          )}
        </div>
      )}
    </motion.div>
  );
}

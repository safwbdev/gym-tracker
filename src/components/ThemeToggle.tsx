import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../hooks/use-theme';
import { Button } from './ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from './ui/tooltip';

interface ThemeToggleProps {
  showLabel?: boolean;
}

export function ThemeToggle({ showLabel = false }: ThemeToggleProps) {
  const { isDark, toggleTheme } = useTheme();

  const label = isDark ? 'Light mode' : 'Dark mode';
  const Icon = isDark ? Sun : Moon;

  if (showLabel) {
    return (
      <Button
        variant="ghost"
        size="sm"
        className="w-full justify-start gap-3 px-3 text-muted-foreground hover:text-foreground"
        onClick={toggleTheme}
        aria-label={label}
      >
        <Icon className="h-4 w-4 shrink-0" />
        {label}
      </Button>
    );
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          onClick={toggleTheme}
          aria-label={label}
        >
          <Icon className="h-4 w-4" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

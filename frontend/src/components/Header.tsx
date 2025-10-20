import { Moon, Sun, Cpu, Wifi } from 'lucide-react';
import { Button } from './ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Badge } from './ui/badge';

interface HeaderProps {
  isDark: boolean;
  onToggleTheme: () => void;
}

export function Header({ isDark, onToggleTheme }: HeaderProps) {
  return (
    <header className="flex h-16 items-center justify-between border-b border-border px-6 bg-white/50 backdrop-blur-sm">
      <div className="flex items-center gap-4">
        <Select defaultValue="llama3">
          <SelectTrigger className="w-48">
            <div className="flex items-center gap-2">
              <Cpu className="h-4 w-4" />
              <SelectValue />
            </div>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="llama3">Llama 3.1 70B</SelectItem>
            <SelectItem value="codellama">CodeLlama 34B</SelectItem>
            <SelectItem value="mistral">Mistral 7B</SelectItem>
            <SelectItem value="deepseek">DeepSeek Coder</SelectItem>
          </SelectContent>
        </Select>
        
        <Badge variant="outline" className="gap-2">
          <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
          <Wifi className="h-3 w-3" />
          연결됨
        </Badge>
      </div>

      <div className="flex items-center gap-3">
        <div className="text-sm text-muted-foreground hidden md:block">
          GPU: NVIDIA RTX 4090 • VRAM: 18.2GB / 24GB
        </div>
        
        <Button
          variant="ghost"
          size="icon"
          onClick={onToggleTheme}
          className="h-9 w-9"
        >
          {isDark ? (
            <Sun className="h-5 w-5" />
          ) : (
            <Moon className="h-5 w-5" />
          )}
        </Button>
      </div>
    </header>
  );
}

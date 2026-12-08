import {
  Globe,
  Lock,
  Search,
  Terminal,
  Cpu,
  Shield,
} from 'lucide-react';

export function CategoryIcon({
  icon,
  className = 'h-5 w-5',
}: {
  icon: string;
  className?: string;
}) {
  switch (icon) {
    case 'globe':
      return <Globe className={className} />;
    case 'lock':
      return <Lock className={className} />;
    case 'search':
      return <Search className={className} />;
    case 'terminal':
      return <Terminal className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    default:
      return <Shield className={className} />;
  }
}

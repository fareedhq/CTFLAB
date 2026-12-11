import {
  Award,
  Compass,
  Cpu,
  Flag,
  Flame,
  Globe,
  Lock,
  Network,
  Search,
  Shield,
  Terminal,
  Trophy,
  Zap,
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
    case 'network':
      return <Network className={className} />;
    case 'flag':
      return <Flag className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'award':
      return <Award className={className} />;
    case 'trophy':
      return <Trophy className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'zap':
      return <Zap className={className} />;
    default:
      return <Shield className={className} />;
  }
}

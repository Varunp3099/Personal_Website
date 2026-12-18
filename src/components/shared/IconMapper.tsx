import React from 'react';
import {
  Brain,
  Code2,
  Compass,
  Cpu,
  Database,
  Layers,
  Server,
  Shield,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { CapabilityPillar, SkillCategory } from '../../types/portfolio';

export const PillarIcon: React.FC<{
  icon: CapabilityPillar['icon'];
  className?: string;
}> = ({ icon, className = 'h-5 w-5' }) => {
  switch (icon) {
    case 'brain':
      return <Brain className={className} />;
    case 'cpu':
      return <Cpu className={className} />;
    case 'sparkles':
      return <Sparkles className={className} />;
    case 'layers':
      return <Layers className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'shield':
      return <Shield className={className} />;
    default:
      return <Brain className={className} />;
  }
};

export const SkillCategoryIcon: React.FC<{
  icon: SkillCategory['icon'];
  className?: string;
}> = ({ icon, className = 'h-5 w-5' }) => {
  switch (icon) {
    case 'code':
      return <Code2 className={className} />;
    case 'brain':
      return <Brain className={className} />;
    case 'database':
      return <Database className={className} />;
    case 'server':
      return <Server className={className} />;
    case 'wrench':
      return <Wrench className={className} />;
    default:
      return <Code2 className={className} />;
  }
};

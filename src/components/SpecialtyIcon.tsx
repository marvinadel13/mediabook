import {
  Baby,
  Bone,
  Ear,
  Eye,
  HeartPulse,
  Smile,
  Sparkles,
  Stethoscope,
} from 'lucide-react';
import { Specialty } from '../types';

export function SpecialtyIcon({
  name,
  className = 'w-5 h-5',
}: {
  name: Specialty['iconName'];
  className?: string;
}) {
  switch (name) {
    case 'HeartPulse':
      return <HeartPulse className={className} />;
    case 'Smile':
      return <Smile className={className} />;
    case 'Baby':
      return <Baby className={className} />;
    case 'Eye':
      return <Eye className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    case 'Bone':
      return <Bone className={className} />;
    case 'Stethoscope':
      return <Stethoscope className={className} />;
    case 'Ear':
      return <Ear className={className} />;
  }
}

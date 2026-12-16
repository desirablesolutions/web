import React from 'react';
import { SleekScrollIndicator } from '@/ui/components/scrollrail';

export interface SleekScrollWidgetProps {
  route?: string;
}

export const SleekScrollWidget: React.FC<SleekScrollWidgetProps> = ({ route }) => {
  return <SleekScrollIndicator route={route} />;
};

export default SleekScrollWidget;

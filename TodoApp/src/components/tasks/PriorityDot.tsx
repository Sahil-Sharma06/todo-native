import React from 'react';
import { View } from 'react-native';
import { getPriorityColor } from '@/utils/priorityUtils';
import type { Priority } from '@/types';

/** Small colored dot indicating task priority (red/amber/blue). */
export const PriorityDot: React.FC<{ priority: Priority; size?: number }> = ({
  priority,
  size = 8,
}) => (
  <View
    style={{
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: getPriorityColor(priority),
    }}
  />
);

import React from 'react';
import { Text } from 'react-native';
import { colors } from '../theme';

// React Navigation draws screen titles as <h1>. Pages have their own real <h1>, so the bar
// title is drawn as plain text instead.
export const renderHeaderTitle = ({ children }: { children?: React.ReactNode }) => (
  <Text numberOfLines={1} style={{ fontSize: 17, fontWeight: '800', color: colors.ink }}>{children}</Text>
);

import React from 'react';
import { getScreen } from '@/utils/registry';

export interface ScreenProps {
  /** Route slug: `ui/screens/<slug>/<name>.tsx` holds the screen. */
  slug: string;
  [key: string]: unknown;
}

/** Island that mounts one registry screen; resolves synchronously for instant 3G first paint & hydration. */
export const Screen: React.FC<ScreenProps> = ({ slug, ...rest }) => {
  const ScreenView = getScreen(slug) as React.ComponentType<any>;
  return <ScreenView {...rest} />;
};

export default Screen;

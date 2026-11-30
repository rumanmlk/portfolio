import type { RefObject } from 'react';

import { AvatarSvg } from '@/components/avatar/AvatarSvg';
import { AvatarTile } from '@/components/avatar/AvatarTile';
import { chrome } from '@/content/chrome';

type Props = {
  barRef: RefObject<HTMLDivElement | null>;
  labelRef: RefObject<HTMLSpanElement | null>;
};

/**
 * Screen 1 (B11): avatar tile, name, segmented progress bar. Server rendered.
 * Purely decorative and 0.6s long: hidden from assistive tech, and the word LOADING is drawn by CSS
 * (data-label) so it never becomes page text for crawlers or screen readers.
 */
export function IntroLoading({ barRef, labelRef }: Props) {
  return (
    <div className="intro-screen intro-loading" aria-hidden="true">
      <AvatarTile size={192} shadow={5}>
        <AvatarSvg size={180} label={chrome.ui.avatarAlt} decorative />
      </AvatarTile>
      <p className="intro-loading-name display">{chrome.siteName}</p>
      <div className="intro-progress">
        <div
          ref={barRef}
          className="intro-progress-fill"
          style={{ clipPath: 'inset(0 100% 0 0)' }}
        />
      </div>
      <p className="intro-progress-label mono" data-label={chrome.ui.intro.loading}>
        <span ref={labelRef} />
      </p>
    </div>
  );
}

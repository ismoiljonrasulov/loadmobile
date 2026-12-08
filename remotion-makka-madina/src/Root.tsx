import React from 'react';
import {Composition} from 'remotion';
import {DURATION_SEC, FPS, HEIGHT, WIDTH} from './data';
import {MakkaMadina, Props} from './Video';

const common = {
  durationInFrames: DURATION_SEC * FPS,
  fps: FPS,
  width: WIDTH,
  height: HEIGHT,
};

export const Root: React.FC = () => (
  <>
    {/* To'liq video (vaqtinchalik fon bilan, yoki public/bg.mp4 qo'ysangiz useBackground=true) */}
    <Composition
      id="MakkaMadina"
      component={MakkaMadina}
      {...common}
      defaultProps={{useBackground: false, transparent: false} satisfies Props}
    />
    {/* Faqat yozuvlar, shaffof fon — After Effects / CapCut ustiga qo'yish uchun */}
    <Composition
      id="MakkaMadinaOverlay"
      component={MakkaMadina}
      {...common}
      defaultProps={{useBackground: false, transparent: true} satisfies Props}
    />
  </>
);

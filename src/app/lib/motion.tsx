// Toggle to disable all Framer Motion animations for debugging — motion
// components then render as plain HTML elements with no motion props.
export const DEBUG_DISABLE_MOTION = false;

import * as React from 'react';
import {
  motion as _motion,
  AnimatePresence as _AnimatePresence,
} from 'motion/react';

export {
  useScroll,
  useTransform,
  useMotionValue,
  useInView,
  useAnimationControls,
  useIsPresent,
  useDragControls,
  useReducedMotion,
  MotionConfig,
} from 'motion/react';

const MOTION_KEYS = new Set([
  'initial', 'animate', 'exit',
  'whileHover', 'whileTap', 'whileFocus', 'whileInView', 'whileDrag',
  'layout', 'layoutId', 'layoutDependency', 'layoutScroll',
  'transition', 'variants', 'custom', 'viewport',
  'onAnimationStart', 'onAnimationComplete', 'onAnimationIteration',
  'drag', 'dragConstraints', 'dragDirectionLock', 'dragElastic',
  'dragMomentum', 'dragPropagation', 'onDragStart', 'onDragEnd', 'onDrag',
  'onDirectionLock', 'dragListener', 'dragControls', 'dragSnapToOrigin',
]);

function makeStatic(tag: string) {
  const Static = React.forwardRef(({ children, ...props }: Record<string, any>, ref: any) => {
    const htmlProps: Record<string, any> = { ref };
    for (const [k, v] of Object.entries(props)) {
      if (!MOTION_KEYS.has(k)) htmlProps[k] = v;
    }
    return React.createElement(tag, htmlProps, children);
  });
  Static.displayName = `Static.${tag}`;
  return Static;
}

const staticMotion = new Proxy({} as typeof _motion, {
  get(_, tag: string) {
    return makeStatic(tag);
  },
});

export const motion = DEBUG_DISABLE_MOTION
  ? (staticMotion as unknown as typeof _motion)
  : _motion;

export const AnimatePresence: React.FC<{ children: React.ReactNode; [k: string]: any }> =
  DEBUG_DISABLE_MOTION
    ? ({ children }) => <>{children}</>
    : _AnimatePresence;

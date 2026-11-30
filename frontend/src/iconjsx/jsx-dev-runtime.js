// Ishlab chiqish (dev) rejimi uchun xuddi shu almashtirish — jsx-runtime.js ga qarang.
import * as R from 'react/jsx-dev-runtime';
import { fixProps } from './jsx-runtime.js';

export const Fragment = R.Fragment;
export function jsxDEV(type, props, key, isStatic, source, self) {
  const f = fixProps(type, props);
  return R.jsxDEV(type, f.props, key, isStatic || f.multi, source, self);
}

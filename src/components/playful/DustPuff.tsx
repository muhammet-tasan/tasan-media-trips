// Soft ground dust puff (gradient, no outline): secondary action at every footfall/landing. Playful Style, §12.
import React from 'react';
import { PLAYFUL } from './tokens';

export const DustPuff: React.FC<{ size: number; opacity: number; color?: string }> = ({ size, opacity, color = PLAYFUL.color.gravel }) => (
	<div style={{ width: size, height: size * 0.62, borderRadius: '50%', background: `radial-gradient(ellipse at center, ${color} 0%, rgba(217,201,168,0) 70%)`, opacity }} />
);

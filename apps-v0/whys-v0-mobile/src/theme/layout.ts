// src/theme/layout.ts
import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');
// Adjust these if your Figma base frame is different:
const BASE_WIDTH = 393;   // Figma base width
const BASE_HEIGHT = 852;  // Figma base height

export const s = (size: number) => (width / BASE_WIDTH) * size;     // horizontal scale
export const vs = (size: number) => (height / BASE_HEIGHT) * size;  // vertical scale

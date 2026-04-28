import { useMemo } from 'react';

export default function useThumbnailScale(scale?: number) {
  return useMemo(() => scale ?? 0.2, [scale]);
}

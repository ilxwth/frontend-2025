import { useMemo } from 'react';
export default function useThumbnailScale(scale) {
    return useMemo(() => scale ?? 0.2, [scale]);
}

import { TABLE_GEOMETRY } from './tableGeometry';

interface WindowInput {
  readonly scrollTop: number;
  readonly viewport: number;
  readonly rows: number;
}

export interface ScrollWindow {
  readonly first: number;
  readonly count: number;
  readonly spacer: number;
  readonly shift: number;
}

export const scrollWindow = (input: WindowInput): ScrollWindow => {
  const { rowHeight, overscan, maxSpacer } = TABLE_GEOMETRY;
  const content = input.rows * rowHeight;
  const spacer = Math.min(content, maxSpacer);
  const ratio = (content - input.viewport) / Math.max(1, spacer - input.viewport);
  const virtualTop = input.scrollTop * ratio;
  return {
    first: Math.max(0, Math.floor(virtualTop / rowHeight) - overscan),
    count: Math.ceil(input.viewport / rowHeight) + overscan * 2,
    spacer,
    shift: input.scrollTop - virtualTop
  };
};

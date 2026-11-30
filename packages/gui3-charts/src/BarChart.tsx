import type { BarChartProps } from './types.js';
import { CartesianChart } from './CartesianChart.js';

export function BarChart({ categories, xCategories, ...rest }: BarChartProps) {
  return <CartesianChart {...rest} categories={categories ?? xCategories} kind="bar" />;
}

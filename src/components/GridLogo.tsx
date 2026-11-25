interface GridLogoProps {
  size?: number;
  withSparkle?: boolean;
  className?: string;
}

const TILES = [
  'M12,0H28.3V28.3H0V12A12,12 0 0 1 12,0Z',
  'M33.9,0H62.3A7,7 0 0 1 69.3,7V28.3H33.9Z',
  'M0,34.6H28.3V65.4H0Z',
  'M55.2,35.4H89.4C93.5,35.4 96.9,38.8 96.9,42.9V66.1H72.5L49.8,42.2C49.3,38.6 51.5,35.4 55.2,35.4Z',
  'M0,71.7H28.3V100H12A12,12 0 0 1 0,88Z',
  'M33.9,71.7H63.8V100H33.9Z',
  'M70.1,71.7H96.9V89A11,11 0 0 1 85.9,100H70.1Z',
];

const SPARKLE =
  'M91.7,-9.6C93.9,0.2 93.9,0.2 103.7,2.4C93.9,4.6 93.9,4.6 91.7,14.4C89.5,4.6 89.5,4.6 79.7,2.4C89.5,0.2 89.5,0.2 91.7,-9.6Z';

export function GridLogo({ size = 36, withSparkle = false, className = '' }: GridLogoProps) {
  const height = Math.round(size * (withSparkle ? 1.054 : 1.03));
  return (
    <svg
      viewBox={withSparkle ? '0 -9.6 104 109.6' : '0 0 97 100'}
      width={size}
      height={height}
      className={className}
      aria-hidden="true"
    >
      {TILES.map((d, i) => (
        <path key={i} d={d} fill="#5f71f1" />
      ))}
      {withSparkle && <path d={SPARKLE} fill="#5f71f1" />}
    </svg>
  );
}

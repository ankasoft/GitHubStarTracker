import clsx from 'clsx';

interface LoaderProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function Loader({ size = 'md', className }: LoaderProps) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  return (
    <div data-testid="loader" className={clsx('flex justify-center items-center', className)}>
      <div
        className={clsx(
          'border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin',
          sizeClasses[size]
        )}
      />
    </div>
  );
}

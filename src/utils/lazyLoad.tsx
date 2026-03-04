import { lazy, Suspense, type ComponentType } from 'react';
import { Loader } from '../components/common/Loader';

export function createLazyComponent<T extends ComponentType<any>>(
  importer: () => Promise<{ default: T }>
) {
  const LazyComponent = lazy(importer);

  return function LazyWrapper(props: React.ComponentProps<T>) {
    return (
      <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><Loader size="lg" /></div>}>
        <LazyComponent {...props} />
      </Suspense>
    );
  };
}

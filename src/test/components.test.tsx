import { describe, it, expect } from 'vitest';
import { customRender, screen } from './test-utils';
import { Loader } from '../components/common/Loader';

describe('Loader', () => {
  it('should render loader', () => {
    customRender(<Loader />);
    expect(screen.getByTestId('loader')).toBeInTheDocument();
  });
});

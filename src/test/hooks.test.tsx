import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useTheme } from '../hooks/useTheme';
import { useUIStore } from '../stores/uiStore';

// Mock DB functions
vi.mock('../services/db', () => ({
  getPreferences: vi.fn(),
  updatePreferences: vi.fn(),
}));

describe('useTheme', () => {
  beforeEach(() => {
    useUIStore.setState({ theme: 'system' });
    vi.clearAllMocks();
  });

  it('should initialize with system theme', () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('system');
  });

  it('should update theme', async () => {
    const { updatePreferences } = await import('../services/db');
    const { result } = renderHook(() => useTheme());

    result.current.setTheme('dark');

    await waitFor(() => {
      expect(result.current.theme).toBe('dark');
    });

    expect(updatePreferences).toHaveBeenCalledWith({ theme: 'dark' });
  });
});

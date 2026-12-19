'use client';
import { Component, type ReactNode } from 'react';

/** Keeps the shell alive if a module throws. */
export class ModuleBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null };
  static getDerivedStateFromError(error: Error) {
    return { error };
  }
  componentDidCatch(error: Error) {
    console.error('[module crashed]', error);
  }
  render() {
    return this.state.error ? this.props.fallback : this.props.children;
  }
}

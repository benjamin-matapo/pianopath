"use client";

import { Component, type ReactNode } from "react";

export class PianoErrorBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {}

  render() {
    if (this.state.failed) {
      return (
        <div
          role="alert"
          className="flex min-h-48 items-center justify-center rounded-2xl border border-red-500/20 bg-red-500/[0.06] px-4 text-center text-sm text-red-300"
        >
          The piano could not load. Guest lesson progress is unchanged.
        </div>
      );
    }
    return this.props.children;
  }
}

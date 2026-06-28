import React from 'react'

// Errors don't apologize and aren't vague: tell the user what failed and the
// one thing likely to fix it (WebGL / hardware acceleration).
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { error: null }
  }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    // eslint-disable-next-line no-console
    console.error('Scene crashed:', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-[#05010f] p-8 text-center">
          <div className="max-w-md">
            <p className="font-mono text-xs tracking-[0.3em] text-cyan-400">
              CURSED TECHNIQUE FAILED
            </p>
            <h2 className="mt-3 text-xl font-semibold text-white">
              The 3D scene didn&apos;t load
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/50">
              This page needs WebGL. Turn on hardware acceleration in your
              browser settings, then reload. On older devices, try Chrome or
              Edge.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 rounded-full bg-gradient-to-r from-cyan-400 to-purple-500 px-5 py-2 text-sm font-medium text-black transition hover:brightness-110"
            >
              Reload
            </button>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

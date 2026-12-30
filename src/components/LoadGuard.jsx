import { Component } from 'react'
import { OUTLINE, PANEL } from './ui'

/** A screen that fails to download shows a retry instead of blanking the app. */
export default class LoadGuard extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div role="alert" className={`${PANEL} space-y-3 p-5`}>
        <p className="text-sm text-muted">This screen did not load. Check your connection.</p>
        <button type="button" onClick={() => window.location.reload()} className={OUTLINE}>
          Reload
        </button>
      </div>
    )
  }
}

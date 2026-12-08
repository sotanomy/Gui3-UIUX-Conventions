// N12 ErrorBoundary: contains a render failure to its region, names the failed view, keeps the error text selectable and
// offers Retry, which remounts the children and returns focus to the region.
import { Component, createRef, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '@gui3/primitives';

export interface ErrorBoundaryProps { readonly region: string; readonly children?: ReactNode; readonly onError?: (error: Error, info: ErrorInfo) => void }
interface State { readonly error: Error | null; readonly attempt: number }

export class ErrorBoundary extends Component<ErrorBoundaryProps, State> {
  state: State = { error: null, attempt: 0 };
  private readonly region = createRef<HTMLDivElement>();
  static getDerivedStateFromError(error: Error): Partial<State> { return { error }; }
  componentDidCatch(error: Error, info: ErrorInfo): void { this.props.onError?.(error, info); }
  private retry = () => { this.setState(s => ({ error: null, attempt: s.attempt + 1 }), () => this.region.current?.focus()); };
  render() {
    const { error, attempt } = this.state;
    if (error) {
      return (
        <div ref={this.region} tabIndex={-1} className="gui3-pattern-error" data-gui3-pattern="ErrorBoundary" role="alert">
          <h2><span aria-hidden="true" data-g3i="error" /> Error · {this.props.region} could not render</h2>
          <pre className="gui3-pattern-error__message">{error.message}</pre>
          <Button variant="primary" onCommand={this.retry}>Retry</Button>
        </div>
      );
    }
    return <div ref={this.region} tabIndex={-1} key={attempt} className="gui3-pattern-error-region">{this.props.children}</div>;
  }
}

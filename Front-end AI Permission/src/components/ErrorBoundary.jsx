import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
    console.error('Component Stack:', errorInfo.componentStack);
    
    this.setState({
      error: error,
      errorInfo: errorInfo
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '20px',
          textAlign: 'center',
          backgroundColor: '#fee',
          border: '1px solid #fcc',
          borderRadius: '4px',
          margin: '20px'
        }}>
          <h2 style={{ color: '#c33' }}>Table Rendering Error</h2>
          <p style={{ color: '#666', marginBottom: '15px' }}>
            The data table encountered an error while rendering. This is typically caused by invalid data structure.
          </p>
          
          {/* ROOT ISSUE DIAGNOSTICS - Don't hide the problem */}
          <div style={{ 
            backgroundColor: '#fff3cd', 
            border: '1px solid #ffeaa7', 
            borderRadius: '4px', 
            padding: '10px', 
            marginBottom: '15px',
            textAlign: 'left'
          }}>
            <strong style={{ color: '#856404' }}>Common Causes:</strong>
            <ul style={{ margin: '5px 0', paddingLeft: '20px', color: '#856404' }}>
              <li>Null or undefined rows in data array</li>
              <li>Invalid object structure in data</li>
              <li>React-window virtualization index mismatch</li>
            </ul>
          </div>
          
          <details style={{ marginTop: '10px', textAlign: 'left' }}>
            <summary style={{ cursor: 'pointer', fontWeight: 'bold', color: '#007bff' }}>
              🐛 Technical Details (for debugging)
            </summary>
            <div style={{ marginTop: '10px' }}>
              <strong>Error:</strong>
              <pre style={{ 
                backgroundColor: '#f5f5f5', 
                padding: '10px', 
                borderRadius: '4px',
                overflow: 'auto',
                fontSize: '11px',
                marginTop: '5px',
                color: '#d63384'
              }}>
                {this.state.error && this.state.error.toString()}
              </pre>
              
              <strong style={{ marginTop: '10px', display: 'block' }}>Component Stack:</strong>
              <pre style={{ 
                backgroundColor: '#f5f5f5', 
                padding: '10px', 
                borderRadius: '4px',
                overflow: 'auto',
                fontSize: '10px',
                marginTop: '5px',
                maxHeight: '200px'
              }}>
                {this.state.errorInfo && this.state.errorInfo.componentStack}
              </pre>
            </div>
          </details>
          
          <div style={{ marginTop: '15px', display: 'flex', gap: '10px', justifyContent: 'center' }}>
            <button 
              onClick={() => window.location.reload()}
              style={{
                padding: '8px 16px',
                backgroundColor: '#007bff',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              🔄 Refresh Page
            </button>
            <button 
              onClick={() => this.setState({ hasError: false, error: null, errorInfo: null })}
              style={{
                padding: '8px 16px',
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              🔄 Retry Render
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

import type { ApiResponse } from '../types';
import { format } from 'date-fns';
import './ResponseViewer.css';

interface ResponseViewerProps {
  response: ApiResponse | null;
  error?: string;
}

export function ResponseViewer({ response, error }: ResponseViewerProps) {
  if (!response && !error) {
    return (
      <div className="response-viewer empty">
        <div className="empty-state">
          <p>No response yet</p>
          <p className="empty-hint">Execute a request to see the response here</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="response-viewer error">
        <div className="response-header">
          <div className="status-badge error">Error</div>
          <span className="response-time">{format(new Date(), 'HH:mm:ss')}</span>
        </div>
        <div className="response-content">
          <pre>{error}</pre>
        </div>
      </div>
    );
  }

  if (!response) return null;

  const isClientError = response.status >= 400 && response.status < 500;
  const isServerError = response.status >= 500;

  let statusClass = 'success';
  if (isClientError) statusClass = 'client-error';
  if (isServerError) statusClass = 'server-error';

  const formatJson = (data: any): string => {
    try {
      return JSON.stringify(data, null, 2);
    } catch {
      return String(data);
    }
  };

  return (
    <div className="response-viewer">
      <div className="response-header">
        <div className={`status-badge ${statusClass}`}>
          {response.status} {response.statusText}
        </div>
        <div className="response-meta">
          <span className="response-time">{response.duration}ms</span>
          <span className="response-time">{format(new Date(response.timestamp), 'HH:mm:ss')}</span>
        </div>
      </div>

      <div className="response-tabs">
        <div className="tab-content active">
          <div className="response-section">
            <h4>Response Body</h4>
            <pre className="response-body">{formatJson(response.data)}</pre>
          </div>

          <div className="response-section">
            <h4>Response Headers</h4>
            <div className="headers-list">
              {Object.entries(response.headers).map(([key, value]) => (
                <div key={key} className="header-item">
                  <span className="header-key">{key}:</span>
                  <span className="header-value">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}


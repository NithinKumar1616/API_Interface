import { useState, useEffect } from 'react';
import type { LogEntry } from '../types';
import { logger } from '../services/logger';
import { format } from 'date-fns';
import './LogsViewer.css';

export function LogsViewer() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [filter, setFilter] = useState<LogEntry['type'] | 'all'>('all');
  const [isExpanded, setIsExpanded] = useState(false);

  useEffect(() => {
    setLogs(logger.getLogs());
    logger.loadLogs();
    const unsubscribe = logger.subscribe(setLogs);
    return unsubscribe;
  }, []);

  const filteredLogs = filter === 'all' 
    ? logs 
    : logs.filter(log => log.type === filter);

  const getTypeIcon = (type: LogEntry['type']) => {
    switch (type) {
      case 'request': return '📤';
      case 'response': return '📥';
      case 'error': return '❌';
      case 'info': return 'ℹ️';
      case 'collection': return '📁';
      default: return '📝';
    }
  };

  const getTypeColor = (type: LogEntry['type']) => {
    switch (type) {
      case 'request': return 'var(--color-primary)';
      case 'response': return 'var(--color-success)';
      case 'error': return 'var(--color-error)';
      case 'info': return 'var(--color-info)';
      case 'collection': return 'var(--color-warning)';
      default: return 'var(--color-text)';
    }
  };

  return (
    <div className={`logs-viewer ${isExpanded ? 'expanded' : ''}`}>
      <div className="logs-header" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="logs-title">
          <span>📋 Activity Logs</span>
          <span className="logs-count">{logs.length}</span>
        </div>
        <div className="logs-controls">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as LogEntry['type'] | 'all')}
            onClick={(e) => e.stopPropagation()}
            className="logs-filter"
          >
            <option value="all">All</option>
            <option value="request">Requests</option>
            <option value="response">Responses</option>
            <option value="error">Errors</option>
            <option value="info">Info</option>
            <option value="collection">Collections</option>
          </select>
          <button
            className="btn-icon"
            onClick={(e) => {
              e.stopPropagation();
              if (confirm('Clear all logs?')) {
                logger.clearLogs();
              }
            }}
            title="Clear Logs"
          >
            🗑️
          </button>
          <button
            className="btn-icon"
            onClick={(e) => {
              e.stopPropagation();
              const logsJson = logger.exportLogs();
              const blob = new Blob([logsJson], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `api-logs-${format(new Date(), 'yyyy-MM-dd-HHmmss')}.json`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            title="Export Logs"
          >
            💾
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="logs-content">
          {filteredLogs.length === 0 ? (
            <div className="empty-state">
              <p>No logs to display</p>
            </div>
          ) : (
            <div className="logs-list">
              {filteredLogs.map((log) => (
                <div key={log.id} className="log-entry" style={{ borderLeftColor: getTypeColor(log.type) }}>
                  <div className="log-header">
                    <span className="log-icon">{getTypeIcon(log.type)}</span>
                    <span className="log-type">{log.type.toUpperCase()}</span>
                    <span className="log-time">
                      {format(new Date(log.timestamp), 'HH:mm:ss.SSS')}
                    </span>
                  </div>
                  <div className="log-action">{log.action}</div>
                  {log.details && Object.keys(log.details).length > 0 && (
                    <details className="log-details">
                      <summary>Details</summary>
                      <pre>{JSON.stringify(log.details, null, 2)}</pre>
                    </details>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}


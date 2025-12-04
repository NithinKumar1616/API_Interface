import type { ApiCollection } from '../types';
import './RequestList.css';

interface RequestListProps {
  collection: ApiCollection | null;
  selectedRequestId: string | null;
  onSelectRequest: (requestId: string) => void;
  onDeleteRequest: (requestId: string) => void;
}

export function RequestList({ collection, selectedRequestId, onSelectRequest, onDeleteRequest }: RequestListProps) {
  if (!collection) {
    return (
      <div className="request-list empty">
        <div className="empty-state">
          <p>Select a collection to view requests</p>
        </div>
      </div>
    );
  }

  return (
    <div className="request-list">
      <div className="request-list-header">
        <h3>{collection.name}</h3>
        <span className="request-count">{collection.requests.length} requests</span>
      </div>
      <div className="requests">
        {collection.requests.length === 0 ? (
          <div className="empty-state">
            <p>No requests in this collection</p>
            <p className="empty-hint">Create a new request to get started</p>
          </div>
        ) : (
          collection.requests.map((request) => (
            <div
              key={request.id}
              className={`request-item ${selectedRequestId === request.id ? 'active' : ''}`}
              onClick={() => onSelectRequest(request.id)}
            >
              <div className="request-item-content">
                <div className="request-method">{request.method}</div>
                <div className="request-info">
                  <div className="request-name">{request.name}</div>
                  <div className="request-url">{request.url}</div>
                </div>
              </div>
              <button
                className="btn-icon"
                onClick={(e) => {
                  e.stopPropagation();
                  if (confirm('Delete this request?')) {
                    onDeleteRequest(request.id);
                  }
                }}
                title="Delete Request"
              >
                🗑️
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}


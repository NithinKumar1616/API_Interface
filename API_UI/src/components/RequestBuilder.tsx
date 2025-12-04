import { useState, useEffect } from 'react';
import type { ApiRequest, ApiResponse } from '../types';
import { collectionService } from '../services/collectionService';
import { executeRequest } from '../services/apiService';
import { logger } from '../services/logger';
import './RequestBuilder.css';

interface RequestBuilderProps {
  collectionId: string | null;
  requestId: string | null;
  onResponse: (response: ApiResponse | null, error?: string) => void;
}

export function RequestBuilder({ collectionId, requestId, onResponse }: RequestBuilderProps) {
  const [request, setRequest] = useState<Partial<ApiRequest>>({
    method: 'GET',
    url: '',
    headers: {},
    body: '',
    params: {},
    name: '',
    description: '',
  });

  const [headerKey, setHeaderKey] = useState('');
  const [headerValue, setHeaderValue] = useState('');
  const [paramKey, setParamKey] = useState('');
  const [paramValue, setParamValue] = useState('');
  const [isExecuting, setIsExecuting] = useState(false);
  const [savedRequest, setSavedRequest] = useState<ApiRequest | null>(null);

  useEffect(() => {
    if (collectionId && requestId) {
      const collection = collectionService.getCollection(collectionId);
      const req = collection?.requests.find(r => r.id === requestId);
      if (req) {
        setRequest(req);
        setSavedRequest(req);
      }
    } else {
      setRequest({
        method: 'GET',
        url: '',
        headers: {},
        body: '',
        params: {},
        name: '',
        description: '',
      });
      setSavedRequest(null);
    }
  }, [collectionId, requestId]);

  const handleAddHeader = () => {
    if (headerKey.trim() && headerValue.trim()) {
      setRequest({
        ...request,
        headers: {
          ...request.headers,
          [headerKey.trim()]: headerValue.trim(),
        },
      });
      setHeaderKey('');
      setHeaderValue('');
    }
  };

  const handleRemoveHeader = (key: string) => {
    const newHeaders = { ...request.headers };
    delete newHeaders[key];
    setRequest({ ...request, headers: newHeaders });
  };

  const handleAddParam = () => {
    if (paramKey.trim() && paramValue.trim()) {
      setRequest({
        ...request,
        params: {
          ...request.params,
          [paramKey.trim()]: paramValue.trim(),
        },
      });
      setParamKey('');
      setParamValue('');
    }
  };

  const handleRemoveParam = (key: string) => {
    const newParams = { ...request.params };
    delete newParams[key];
    setRequest({ ...request, params: newParams });
  };

  const handleSave = () => {
    if (!collectionId) {
      alert('Please select a collection first');
      return;
    }
    if (!request.name?.trim()) {
      alert('Please enter a request name');
      return;
    }
    if (!request.url?.trim()) {
      alert('Please enter a URL');
      return;
    }

    if (savedRequest) {
      collectionService.updateRequest(collectionId, savedRequest.id, request as ApiRequest);
      logger.log('info', 'Request Saved', { requestId: savedRequest.id, name: request.name });
    } else {
      const newRequest = collectionService.addRequest(collectionId, request as Omit<ApiRequest, 'id'>);
      if (newRequest) {
        setSavedRequest(newRequest);
        logger.log('info', 'Request Created', { requestId: newRequest.id, name: request.name });
      }
    }
  };

  const handleExecute = async () => {
    if (!request.url?.trim()) {
      alert('Please enter a URL');
      return;
    }

    if (!request.name?.trim()) {
      alert('Please enter a request name');
      return;
    }

    setIsExecuting(true);
    onResponse(null);

    try {
      const fullRequest: ApiRequest = {
        id: savedRequest?.id || `temp-${Date.now()}`,
        name: request.name || 'Untitled Request',
        method: request.method || 'GET',
        url: request.url,
        headers: request.headers || {},
        body: request.body,
        params: request.params,
        description: request.description,
      };

      const response = await executeRequest(fullRequest);
      onResponse(response);
    } catch (error: any) {
      onResponse(null, error.message || 'Request failed');
    } finally {
      setIsExecuting(false);
    }
  };

  const methods = ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'] as const;
  const hasBody = ['POST', 'PUT', 'PATCH'].includes(request.method || 'GET');

  return (
    <div className="request-builder">
      <div className="request-header">
        <input
          type="text"
          className="request-name-input"
          placeholder="Request Name *"
          value={request.name || ''}
          onChange={(e) => setRequest({ ...request, name: e.target.value })}
        />
        <div className="request-actions">
          <button
            className="btn-secondary"
            onClick={handleSave}
            disabled={!collectionId || !request.name?.trim() || !request.url?.trim()}
          >
            💾 Save
          </button>
          <button
            className="btn-primary btn-execute"
            onClick={handleExecute}
            disabled={isExecuting || !request.url?.trim() || !request.name?.trim()}
          >
            {isExecuting ? '⏳ Executing...' : '▶️ Execute'}
          </button>
        </div>
      </div>

      <div className="request-form">
        <div className="form-row">
          <select
            className="method-select"
            value={request.method || 'GET'}
            onChange={(e) => setRequest({ ...request, method: e.target.value as ApiRequest['method'] })}
          >
            {methods.map(m => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
          <input
            type="text"
            className="url-input"
            placeholder="https://api.example.com/endpoint"
            value={request.url || ''}
            onChange={(e) => setRequest({ ...request, url: e.target.value })}
          />
        </div>

        <div className="form-section">
          <label>Description</label>
          <textarea
            placeholder="Optional description for this request"
            value={request.description || ''}
            onChange={(e) => setRequest({ ...request, description: e.target.value })}
            rows={2}
          />
        </div>

        <div className="form-section">
          <label>Query Parameters</label>
          <div className="key-value-input">
            <input
              type="text"
              placeholder="Key"
              value={paramKey}
              onChange={(e) => setParamKey(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddParam()}
            />
            <input
              type="text"
              placeholder="Value"
              value={paramValue}
              onChange={(e) => setParamValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddParam()}
            />
            <button onClick={handleAddParam}>+</button>
          </div>
          <div className="key-value-list">
            {Object.entries(request.params || {}).map(([key, value]) => (
              <div key={key} className="key-value-item">
                <span className="key">{key}</span>
                <span className="value">{value}</span>
                <button onClick={() => handleRemoveParam(key)}>×</button>
              </div>
            ))}
          </div>
        </div>

        <div className="form-section">
          <label>Headers</label>
          <div className="key-value-input">
            <input
              type="text"
              placeholder="Header Name"
              value={headerKey}
              onChange={(e) => setHeaderKey(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddHeader()}
            />
            <input
              type="text"
              placeholder="Header Value"
              value={headerValue}
              onChange={(e) => setHeaderValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddHeader()}
            />
            <button onClick={handleAddHeader}>+</button>
          </div>
          <div className="key-value-list">
            {Object.entries(request.headers || {}).map(([key, value]) => (
              <div key={key} className="key-value-item">
                <span className="key">{key}</span>
                <span className="value">{value}</span>
                <button onClick={() => handleRemoveHeader(key)}>×</button>
              </div>
            ))}
          </div>
        </div>

        {hasBody && (
          <div className="form-section">
            <label>Request Body</label>
            <textarea
              className="body-input"
              placeholder='{"key": "value"}'
              value={request.body || ''}
              onChange={(e) => setRequest({ ...request, body: e.target.value })}
              rows={10}
            />
          </div>
        )}
      </div>
    </div>
  );
}


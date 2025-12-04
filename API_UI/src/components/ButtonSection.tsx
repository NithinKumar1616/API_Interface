import { useState } from 'react';
import type { CurlTemplate, ApiResponse } from '../types';
import { replaceVariables } from '../services/curlParser';
import { executeRequest } from '../services/apiService';
import { logger } from '../services/logger';
import './ButtonSection.css';

interface ButtonSectionProps {
  template: CurlTemplate;
  onResponse: (response: ApiResponse | null, error?: string, templateName?: string) => void;
  onDelete: (id: string) => void;
}

export function ButtonSection({ template, onResponse, onDelete }: ButtonSectionProps) {
  const [values, setValues] = useState<Record<string, string>>({});
  const [isExecuting, setIsExecuting] = useState(false);

  const handleInputChange = (variable: string, value: string) => {
    setValues(prev => ({
      ...prev,
      [variable]: value,
    }));
  };

  const handleExecute = async () => {
    // Check if all required variables are filled
    const missingVars = template.parsedCurl.variables.filter(
      v => !values[v] || values[v].trim() === ''
    );

    if (missingVars.length > 0) {
      alert(`Please fill in: ${missingVars.join(', ')}`);
      return;
    }

    setIsExecuting(true);
    onResponse(null, undefined, template.name);

    try {
      const { url, headers, body, params } = replaceVariables(template.parsedCurl, values);

      const request = {
        id: `exec-${Date.now()}`,
        name: template.name,
        method: template.parsedCurl.method,
        url,
        headers,
        body,
        params,
      };

      logger.log('request', 'Executing Template Request', {
        templateId: template.id,
        templateName: template.name,
        variables: values,
      }, request.id);

      const response = await executeRequest(request);
      onResponse(response, undefined, template.name);
    } catch (error: any) {
      const errorMsg = error.message || 'Request failed';
      onResponse(null, errorMsg, template.name);
      logger.log('error', 'Template Execution Failed', {
        templateId: template.id,
        error: errorMsg,
      });
    } finally {
      setIsExecuting(false);
    }
  };

  const handleClear = () => {
    setValues({});
  };

  const handleDelete = () => {
    if (confirm(`Delete template "${template.name}"?`)) {
      onDelete(template.id);
    }
  };

  return (
    <div className="button-section">
      <div className="button-section-header">
        <div className="button-section-title">
          <h3>{template.name}</h3>
          {template.description && <p className="template-desc">{template.description}</p>}
          <div className="template-meta">
            <span className="method-badge">{template.parsedCurl.method}</span>
            <span className="url-preview">{template.parsedCurl.url}</span>
          </div>
        </div>
        <button className="btn-delete-template" onClick={handleDelete} title="Delete Template">
          🗑️
        </button>
      </div>

      <div className="button-section-form">
        {template.parsedCurl.variables.length === 0 ? (
          <div className="no-variables">
            <p>No variables found in this curl command.</p>
            <p className="hint">You can execute this API directly.</p>
          </div>
        ) : (
          <div className="variables-form">
            {template.parsedCurl.variables.map((variable) => (
              <div key={variable} className="variable-input-group">
                <label>
                  {variable}
                  <span className="required">*</span>
                </label>
                <input
                  type="text"
                  placeholder={`Enter ${variable}`}
                  value={values[variable] || ''}
                  onChange={(e) => handleInputChange(variable, e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !isExecuting) {
                      handleExecute();
                    }
                  }}
                />
              </div>
            ))}
          </div>
        )}

        <div className="button-section-actions">
          {template.parsedCurl.variables.length > 0 && (
            <button className="btn-clear" onClick={handleClear}>
              🗑️ Clear
            </button>
          )}
          <button
            className="btn-execute-template"
            onClick={handleExecute}
            disabled={isExecuting || template.parsedCurl.variables.some(v => !values[v] || values[v].trim() === '')}
          >
            {isExecuting ? '⏳ Executing...' : '▶️ Execute API'}
          </button>
        </div>
      </div>
    </div>
  );
}


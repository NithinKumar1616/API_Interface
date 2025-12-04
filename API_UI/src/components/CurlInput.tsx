import { useState } from 'react';
import { parseCurl } from '../services/curlParser';
import { templateService } from '../services/templateService';
import { logger } from '../services/logger';
import './CurlInput.css';

interface CurlInputProps {
  onTemplateCreated: () => void;
}

export function CurlInput({ onTemplateCreated }: CurlInputProps) {
  const [curlCommand, setCurlCommand] = useState('');
  const [templateName, setTemplateName] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleParse = () => {
    if (!curlCommand.trim()) {
      setError('Please enter a curl command');
      return;
    }

    if (!templateName.trim()) {
      setError('Please enter a template name');
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      const parsed = parseCurl(curlCommand);
      
      if (!parsed) {
        setError('Failed to parse curl command. Please check the format.');
        setIsProcessing(false);
        return;
      }

      templateService.createTemplate(templateName.trim(), parsed, description.trim() || undefined);
      
      // Reset form
      setCurlCommand('');
      setTemplateName('');
      setDescription('');
      setError(null);
      
      logger.log('info', 'Curl Command Parsed and Template Created', {
        templateName,
        method: parsed.method,
        url: parsed.url,
        variables: parsed.variables,
      });
      
      onTemplateCreated();
    } catch (err: any) {
      setError(err.message || 'Failed to parse curl command');
      logger.log('error', 'Curl Parse Failed', { error: err.message });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="curl-input-section">
      <div className="section-header">
        <h2>📥 Add Curl Command</h2>
        <p className="section-subtitle">Paste your curl command here to create a template</p>
      </div>

      <div className="curl-input-container">
        <div className="form-group">
          <label>Template Name *</label>
          <input
            type="text"
            placeholder="e.g., Create User API"
            value={templateName}
            onChange={(e) => setTemplateName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleParse()}
          />
        </div>

        <div className="form-group">
          <label>Description (Optional)</label>
          <input
            type="text"
            placeholder="Brief description of this API"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="form-group">
          <label>Curl Command *</label>
          <textarea
            className="curl-textarea"
            placeholder={'curl -X POST "https://api.example.com/users" -H "Content-Type: application/json" -H "Authorization: Bearer {token}" -d \'{"name": "{userName}", "email": "{email}"}\''}
            value={curlCommand}
            onChange={(e) => setCurlCommand(e.target.value)}
            rows={8}
          />
        </div>

        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}

        <button
          className="btn-parse"
          onClick={handleParse}
          disabled={isProcessing || !curlCommand.trim() || !templateName.trim()}
        >
          {isProcessing ? '⏳ Processing...' : '✨ Parse & Create Template'}
        </button>

        <div className="help-text">
          <p><strong>Tip:</strong> Use <code>{'{variableName}'}</code> in your curl command to create input fields.</p>
          <p>Example: <code>-H "Authorization: Bearer {'{token}'}"</code> or <code>-d {'{"id": "{userId}"}'}</code></p>
        </div>
      </div>
    </div>
  );
}


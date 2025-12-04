import { useState, useEffect } from 'react';
import { Layout } from './components/Layout';
import { CurlInput } from './components/CurlInput';
import { ButtonSection } from './components/ButtonSection';
import { ResponseViewer } from './components/ResponseViewer';
import { LogsViewer } from './components/LogsViewer';
import type { ApiResponse, CurlTemplate } from './types';
import { templateService } from './services/templateService';
import { logger } from './services/logger';
import './App.css';

function App() {
  const [templates, setTemplates] = useState<CurlTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [response, setResponse] = useState<ApiResponse | null>(null);
  const [error, setError] = useState<string | undefined>();
  const [responseTemplateName, setResponseTemplateName] = useState<string | undefined>();

  useEffect(() => {
    // Initialize logger
    logger.loadLogs();
    logger.log('info', 'Application Started', { timestamp: new Date().toISOString() });
    
    // Load templates
    setTemplates(templateService.getTemplates());
    const unsubscribe = templateService.subscribe(setTemplates);
    return unsubscribe;
  }, []);

  const handleTemplateCreated = () => {
    // Refresh templates list
    setTemplates(templateService.getTemplates());
  };

  const handleResponse = (resp: ApiResponse | null, err?: string, templateName?: string) => {
    setResponse(resp);
    setError(err);
    setResponseTemplateName(templateName);
    if (resp || err) {
      setSelectedTemplateId(null);
    }
  };

  const handleDeleteTemplate = (id: string) => {
    templateService.deleteTemplate(id);
    setTemplates(templateService.getTemplates());
    if (selectedTemplateId === id) {
      setSelectedTemplateId(null);
      setResponse(null);
      setError(undefined);
    }
  };

  return (
    <Layout>
      <div className="app-container-new">
        <div className="main-content-area">
          <CurlInput onTemplateCreated={handleTemplateCreated} />

          <div className="templates-section">
            <div className="templates-header">
              <h2>🚀 API Execution Sections</h2>
              <p className="section-subtitle">
                Fill in the data and click Execute to run your APIs
              </p>
              {templates.length === 0 && (
                <div className="empty-state-large">
                  <p>No templates yet. Add a curl command above to get started!</p>
                </div>
              )}
            </div>

            <div className="templates-grid">
              {templates.map((template) => (
                <ButtonSection
                  key={template.id}
                  template={template}
                  onResponse={handleResponse}
                  onDelete={handleDeleteTemplate}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="response-panel">
          <div className="response-panel-header">
            <h3>📊 Response</h3>
            {responseTemplateName && (
              <span className="response-template-name">{responseTemplateName}</span>
            )}
          </div>
          <ResponseViewer response={response} error={error} />
        </div>
      </div>

      <LogsViewer />
    </Layout>
  );
}

export default App;

import type { CurlTemplate, ParsedCurl } from '../types';
import { logger } from './logger';

class TemplateService {
  private templates: CurlTemplate[] = [];
  private listeners: ((templates: CurlTemplate[]) => void)[] = [];

  constructor() {
    this.loadTemplates();
  }

  getTemplates(): CurlTemplate[] {
    return [...this.templates];
  }

  getTemplate(id: string): CurlTemplate | undefined {
    return this.templates.find(t => t.id === id);
  }

  createTemplate(name: string, parsedCurl: ParsedCurl, description?: string): CurlTemplate {
    const template: CurlTemplate = {
      id: `template-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name,
      description,
      parsedCurl,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.templates.push(template);
    this.notifyListeners();
    this.persistTemplates();

    logger.log('info', 'Curl Template Created', {
      templateId: template.id,
      name: template.name,
      variables: parsedCurl.variables,
    }, undefined, undefined);

    return template;
  }

  updateTemplate(id: string, updates: Partial<CurlTemplate>): CurlTemplate | null {
    const index = this.templates.findIndex(t => t.id === id);
    if (index === -1) return null;

    this.templates[index] = {
      ...this.templates[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.notifyListeners();
    this.persistTemplates();

    logger.log('info', 'Curl Template Updated', {
      templateId: id,
      updates,
    }, undefined, undefined);

    return this.templates[index];
  }

  deleteTemplate(id: string): boolean {
    const index = this.templates.findIndex(t => t.id === id);
    if (index === -1) return false;

    const template = this.templates[index];
    this.templates.splice(index, 1);
    this.notifyListeners();
    this.persistTemplates();

    logger.log('info', 'Curl Template Deleted', {
      templateId: id,
      name: template.name,
    }, undefined, undefined);

    return true;
  }

  subscribe(listener: (templates: CurlTemplate[]) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener([...this.templates]));
  }

  private persistTemplates() {
    try {
      localStorage.setItem('api-ui-templates', JSON.stringify(this.templates));
    } catch (error) {
      console.error('Failed to persist templates:', error);
    }
  }

  private loadTemplates() {
    try {
      const saved = localStorage.getItem('api-ui-templates');
      if (saved) {
        this.templates = JSON.parse(saved);
        this.notifyListeners();
      }
    } catch (error) {
      console.error('Failed to load templates:', error);
    }
  }
}

export const templateService = new TemplateService();


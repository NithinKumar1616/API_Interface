import type { ParsedCurl } from '../types';

export function parseCurl(curlCommand: string): ParsedCurl | null {
  try {
    const trimmed = curlCommand.trim();
    if (!trimmed.toLowerCase().startsWith('curl')) {
      return null;
    }

    // Normalize line breaks and clean up the command
    const normalized = curlCommand.replace(/\\\s*\n\s*/g, ' ').replace(/\s+/g, ' ');

    // Extract method (default to GET)
    let method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH' = 'GET';
    const methodMatch = normalized.match(/(?:-X|--request)\s+(\w+)/i);
    if (methodMatch) {
      const m = methodMatch[1].toUpperCase();
      if (['GET', 'POST', 'PUT', 'DELETE', 'PATCH'].includes(m)) {
        method = m as any;
      }
    }

    // Extract URL - look for URL after curl and flags
    // Match URL that starts with http:// or https://
    const urlMatch = normalized.match(/https?:\/\/[^\s'"]+/i);
    if (!urlMatch) {
      return null;
    }
    let url = urlMatch[0].replace(/['"]/g, '');

    // Extract headers - support both -H and --header
    const headers: Record<string, string> = {};
    const headerRegex = /(?:-H|--header)\s+['"]([^'"]+)['"]/gi;
    let headerMatch;
    while ((headerMatch = headerRegex.exec(curlCommand)) !== null) {
      const headerLine = headerMatch[1];
      const colonIndex = headerLine.indexOf(':');
      if (colonIndex > 0) {
        const key = headerLine.substring(0, colonIndex).trim();
        const value = headerLine.substring(colonIndex + 1).trim();
        headers[key] = value;
      }
    }

    // Extract data/body - support both -d and --data, handle multi-line
    let rawBody: string | undefined;
    let body: string | undefined;
    
    // Find the data flag position
    const dataFlagMatch = curlCommand.match(/(?:-d|--data)\s+/i);
    if (dataFlagMatch) {
      const dataStartIndex = dataFlagMatch.index! + dataFlagMatch[0].length;
      const remainingCommand = curlCommand.substring(dataStartIndex);
      
      // Check if it starts with a quote
      const trimmed = remainingCommand.trim();
      const firstChar = trimmed[0];
      if (firstChar === "'" || firstChar === '"') {
        // Find the matching closing quote
        const quoteChar = firstChar;
        let inEscape = false;
        let endIndex = -1;
        const startIndex = remainingCommand.indexOf(quoteChar);
        
        // Start from after the opening quote
        for (let i = startIndex + 1; i < remainingCommand.length; i++) {
          const char = remainingCommand[i];
          if (inEscape) {
            inEscape = false;
            continue;
          }
          if (char === '\\') {
            inEscape = true;
            continue;
          }
          if (char === quoteChar) {
            // Found the closing quote
            endIndex = i;
            break;
          }
        }
        
        if (endIndex > startIndex) {
          rawBody = remainingCommand.substring(startIndex + 1, endIndex);
        }
      } else {
        // No quotes, extract until next flag or end
        const nextFlagMatch = remainingCommand.match(/\s+(?:--|-)/);
        if (nextFlagMatch) {
          rawBody = remainingCommand.substring(0, nextFlagMatch.index);
        } else {
          rawBody = remainingCommand;
        }
      }
    }

    // Save original body for variable extraction (before any processing)
    const originalBody = rawBody ? rawBody.trim() : undefined;

    // Clean up and format body
    if (rawBody) {
      // Remove leading/trailing whitespace but preserve structure
      body = rawBody.trim();
      
      // Try to parse as JSON to format it properly
      try {
        // Replace {{variable}} with placeholder for parsing
        const varMap = new Map<string, string>();
        let varCounter = 0;
        const normalizedBody = body.replace(/\{\{(\w+)\}\}/g, (match) => {
          const placeholder = `"__VAR_${varCounter}__"`;
          varMap.set(placeholder, match);
          varCounter++;
          return placeholder;
        });
        
        const parsed = JSON.parse(normalizedBody);
        // Convert back to string with proper formatting
        body = JSON.stringify(parsed, null, 2);
        
        // Restore {{variable}} format
        varMap.forEach((original, placeholder) => {
          body = body!.replace(new RegExp(placeholder.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), original);
        });
      } catch {
        // If not valid JSON, keep as is but clean up
        body = body.trim();
      }
    }

    // Extract query parameters from URL
    const params: Record<string, string> = {};
    try {
      const urlObj = new URL(url);
      urlObj.searchParams.forEach((value, key) => {
        params[key] = value;
      });
      // Clean URL (remove query params as they're in params)
      url = url.split('?')[0];
    } catch {
      // If URL parsing fails, just use the URL as-is
    }

    // Extract variables/placeholders from URL, headers, and body
    // Use originalBody for variable extraction to catch variables before JSON formatting
    // Support both {{variable}} and {variable} formats
    const variables = extractVariables(url, headers, originalBody || body, params);

    return {
      method,
      url,
      headers,
      body,
      params,
      variables,
      originalCurl: curlCommand,
    };
  } catch (error) {
    console.error('Error parsing curl:', error);
    return null;
  }
}

function extractVariables(
  url: string,
  headers: Record<string, string>,
  body: string | undefined,
  params: Record<string, string>
): string[] {
  const variables = new Set<string>();

  // Extract from URL - support both {{variable}} and {variable}
  const urlVars = url.match(/\{\{?(\w+)\}?\}/g);
  if (urlVars) {
    urlVars.forEach(v => {
      const varName = v.replace(/[{}]/g, '');
      variables.add(varName);
    });
  }

  // Extract from headers
  Object.values(headers).forEach(value => {
    const headerVars = value.match(/\{\{?(\w+)\}?\}/g);
    if (headerVars) {
      headerVars.forEach(v => {
        const varName = v.replace(/[{}]/g, '');
        variables.add(varName);
      });
    }
  });

  // Extract from body - support both {{variable}} and {variable}
  if (body) {
    const bodyVars = body.match(/\{\{?(\w+)\}?\}/g);
    if (bodyVars) {
      bodyVars.forEach(v => {
        const varName = v.replace(/[{}]/g, '');
        variables.add(varName);
      });
    }
  }

  // Extract from params
  Object.values(params).forEach(value => {
    const paramVars = value.match(/\{\{?(\w+)\}?\}/g);
    if (paramVars) {
      paramVars.forEach(v => {
        const varName = v.replace(/[{}]/g, '');
        variables.add(varName);
      });
    }
  });

  return Array.from(variables);
}

export function replaceVariables(
  template: ParsedCurl,
  values: Record<string, string>
): { url: string; headers: Record<string, string>; body?: string; params: Record<string, string> } {
  let url = template.url;
  const headers: Record<string, string> = {};
  let body = template.body;
  const params: Record<string, string> = {};

  // Replace variables in URL - support both {{variable}} and {variable}
  Object.entries(values).forEach(([key, value]) => {
    url = url.replace(new RegExp(`\\{\\{?${key}\\}?\\}`, 'g'), value);
  });

  // Replace variables in headers
  if (template.headers) {
    Object.entries(template.headers).forEach(([key, headerValue]) => {
      let newHeaderValue = headerValue;
      Object.entries(values).forEach(([varKey, varValue]) => {
        newHeaderValue = newHeaderValue.replace(new RegExp(`\\{\\{?${varKey}\\}?\\}`, 'g'), varValue);
      });
      headers[key] = newHeaderValue;
    });
  }

  // Replace variables in body - support both {{variable}} and {variable}
  if (body) {
    Object.entries(values).forEach(([key, value]) => {
      body = body!.replace(new RegExp(`\\{\\{?${key}\\}?\\}`, 'g'), value);
    });
  }

  // Replace variables in params
  if (template.params) {
    Object.entries(template.params).forEach(([key, paramValue]) => {
      let newParamValue = paramValue;
      Object.entries(values).forEach(([varKey, varValue]) => {
        newParamValue = newParamValue.replace(new RegExp(`\\{\\{?${varKey}\\}?\\}`, 'g'), varValue);
      });
      params[key] = newParamValue;
    });
  }

  return { url, headers, body, params };
}

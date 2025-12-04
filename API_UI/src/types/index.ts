export interface ParsedCurl {
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  url: string;
  headers: Record<string, string>;
  body?: string;
  params?: Record<string, string>;
  variables: string[]; // Variables found in the curl (e.g., {userId}, {apiKey})
  originalCurl: string;
}

export interface CurlTemplate {
  id: string;
  name: string;
  description?: string;
  parsedCurl: ParsedCurl;
  createdAt: string;
  updatedAt: string;
}

export interface ApiRequest {
  id: string;
  name: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  url: string;
  headers: Record<string, string>;
  body?: string;
  params?: Record<string, string>;
  description?: string;
}

export interface ApiCollection {
  id: string;
  name: string;
  description?: string;
  requests: ApiRequest[];
  createdAt: string;
  updatedAt: string;
}

export interface ApiResponse {
  status: number;
  statusText: string;
  headers: Record<string, string>;
  data: any;
  duration: number;
  timestamp: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  type: 'request' | 'response' | 'error' | 'info' | 'collection';
  action: string;
  details: any;
  userId?: string;
  requestId?: string;
  collectionId?: string;
}

export interface RequestExecution {
  request: ApiRequest;
  response?: ApiResponse;
  error?: string;
  timestamp: string;
}


import axios from 'axios';
import type { AxiosRequestConfig, AxiosResponse } from 'axios';
import type { ApiRequest, ApiResponse } from '../types';
import { logger } from './logger';

export async function executeRequest(request: ApiRequest): Promise<ApiResponse> {
  const startTime = Date.now();
  
  logger.log('request', 'Executing API Request', {
    method: request.method,
    url: request.url,
    name: request.name,
  }, request.id);

  try {
    const config: AxiosRequestConfig = {
      method: request.method,
      url: request.url,
      headers: request.headers,
      params: request.params,
      data: request.body ? (tryParseJson(request.body) || request.body) : undefined,
      validateStatus: () => true, // Don't throw on any status code
    };

    const response: AxiosResponse = await axios(config);
    const duration = Date.now() - startTime;

    const apiResponse: ApiResponse = {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers as Record<string, string>,
      data: response.data,
      duration,
      timestamp: new Date().toISOString(),
    };

    logger.log('response', 'API Request Completed', {
      method: request.method,
      url: request.url,
      status: response.status,
      duration,
    }, request.id);

    return apiResponse;
  } catch (error: any) {
    const duration = Date.now() - startTime;
    
    logger.log('error', 'API Request Failed', {
      method: request.method,
      url: request.url,
      error: error.message || 'Unknown error',
      duration,
    }, request.id);

    throw {
      message: error.message || 'Request failed',
      code: error.code,
      duration,
      timestamp: new Date().toISOString(),
    };
  }
}

function tryParseJson(str: string): any {
  try {
    return JSON.parse(str);
  } catch {
    return null;
  }
}


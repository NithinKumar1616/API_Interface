import type { ApiCollection, ApiRequest } from '../types';
import { logger } from './logger';

class CollectionService {
  private collections: ApiCollection[] = [];
  private listeners: ((collections: ApiCollection[]) => void)[] = [];

  constructor() {
    this.loadCollections();
  }

  getCollections(): ApiCollection[] {
    return [...this.collections];
  }

  getCollection(id: string): ApiCollection | undefined {
    return this.collections.find(c => c.id === id);
  }

  createCollection(name: string, description?: string): ApiCollection {
    const collection: ApiCollection = {
      id: `collection-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name,
      description,
      requests: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    this.collections.push(collection);
    this.notifyListeners();
    this.persistCollections();

    logger.log('collection', 'Collection Created', {
      collectionId: collection.id,
      name: collection.name,
    }, undefined, collection.id);

    return collection;
  }

  updateCollection(id: string, updates: Partial<ApiCollection>): ApiCollection | null {
    const index = this.collections.findIndex(c => c.id === id);
    if (index === -1) return null;

    this.collections[index] = {
      ...this.collections[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    this.notifyListeners();
    this.persistCollections();

    logger.log('collection', 'Collection Updated', {
      collectionId: id,
      updates,
    }, undefined, id);

    return this.collections[index];
  }

  deleteCollection(id: string): boolean {
    const index = this.collections.findIndex(c => c.id === id);
    if (index === -1) return false;

    const collection = this.collections[index];
    this.collections.splice(index, 1);
    this.notifyListeners();
    this.persistCollections();

    logger.log('collection', 'Collection Deleted', {
      collectionId: id,
      name: collection.name,
    }, undefined, id);

    return true;
  }

  addRequest(collectionId: string, request: Omit<ApiRequest, 'id'>): ApiRequest | null {
    const collection = this.getCollection(collectionId);
    if (!collection) return null;

    const newRequest: ApiRequest = {
      ...request,
      id: `request-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    };

    collection.requests.push(newRequest);
    collection.updatedAt = new Date().toISOString();
    this.notifyListeners();
    this.persistCollections();

    logger.log('request', 'Request Added to Collection', {
      requestId: newRequest.id,
      name: newRequest.name,
    }, newRequest.id, collectionId);

    return newRequest;
  }

  updateRequest(collectionId: string, requestId: string, updates: Partial<ApiRequest>): ApiRequest | null {
    const collection = this.getCollection(collectionId);
    if (!collection) return null;

    const request = collection.requests.find(r => r.id === requestId);
    if (!request) return null;

    Object.assign(request, updates);
    collection.updatedAt = new Date().toISOString();
    this.notifyListeners();
    this.persistCollections();

    logger.log('request', 'Request Updated', {
      requestId,
      updates,
    }, requestId, collectionId);

    return request;
  }

  deleteRequest(collectionId: string, requestId: string): boolean {
    const collection = this.getCollection(collectionId);
    if (!collection) return false;

    const index = collection.requests.findIndex(r => r.id === requestId);
    if (index === -1) return false;

    collection.requests.splice(index, 1);
    collection.updatedAt = new Date().toISOString();
    this.notifyListeners();
    this.persistCollections();

    logger.log('request', 'Request Deleted', {
      requestId,
    }, requestId, collectionId);

    return true;
  }

  subscribe(listener: (collections: ApiCollection[]) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter(l => l !== listener);
    };
  }

  private notifyListeners() {
    this.listeners.forEach(listener => listener([...this.collections]));
  }

  private persistCollections() {
    try {
      localStorage.setItem('api-ui-collections', JSON.stringify(this.collections));
    } catch (error) {
      console.error('Failed to persist collections:', error);
    }
  }

  private loadCollections() {
    try {
      const saved = localStorage.getItem('api-ui-collections');
      if (saved) {
        this.collections = JSON.parse(saved);
        this.notifyListeners();
      }
    } catch (error) {
      console.error('Failed to load collections:', error);
    }
  }
}

export const collectionService = new CollectionService();


import { useState, useEffect } from 'react';
import type { ApiCollection } from '../types';
import { collectionService } from '../services/collectionService';
import './Sidebar.css';

interface SidebarProps {
  selectedCollectionId: string | null;
  onSelectCollection: (id: string | null) => void;
  onNewRequest: () => void;
}

export function Sidebar({ selectedCollectionId, onSelectCollection, onNewRequest }: SidebarProps) {
  const [collections, setCollections] = useState<ApiCollection[]>([]);
  const [showNewCollectionDialog, setShowNewCollectionDialog] = useState(false);
  const [newCollectionName, setNewCollectionName] = useState('');
  const [newCollectionDesc, setNewCollectionDesc] = useState('');

  useEffect(() => {
    setCollections(collectionService.getCollections());
    const unsubscribe = collectionService.subscribe(setCollections);
    return unsubscribe;
  }, []);

  const handleCreateCollection = () => {
    if (newCollectionName.trim()) {
      const collection = collectionService.createCollection(newCollectionName.trim(), newCollectionDesc.trim());
      setNewCollectionName('');
      setNewCollectionDesc('');
      setShowNewCollectionDialog(false);
      onSelectCollection(collection.id);
    }
  };

  const handleDeleteCollection = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this collection?')) {
      collectionService.deleteCollection(id);
      if (selectedCollectionId === id) {
        onSelectCollection(null);
      }
    }
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>Collections</h2>
        <button
          className="btn-primary"
          onClick={() => setShowNewCollectionDialog(true)}
          title="New Collection"
        >
          +
        </button>
      </div>

      {showNewCollectionDialog && (
        <div className="dialog-overlay" onClick={() => setShowNewCollectionDialog(false)}>
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <h3>Create New Collection</h3>
            <input
              type="text"
              placeholder="Collection Name *"
              value={newCollectionName}
              onChange={(e) => setNewCollectionName(e.target.value)}
              autoFocus
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleCreateCollection();
                if (e.key === 'Escape') setShowNewCollectionDialog(false);
              }}
            />
            <textarea
              placeholder="Description (optional)"
              value={newCollectionDesc}
              onChange={(e) => setNewCollectionDesc(e.target.value)}
              rows={3}
            />
            <div className="dialog-actions">
              <button onClick={() => setShowNewCollectionDialog(false)}>Cancel</button>
              <button className="btn-primary" onClick={handleCreateCollection}>
                Create
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="collections-list">
        {collections.length === 0 ? (
          <div className="empty-state">
            <p>No collections yet</p>
            <p className="empty-hint">Create a collection to get started</p>
          </div>
        ) : (
          collections.map((collection) => (
            <div
              key={collection.id}
              className={`collection-item ${selectedCollectionId === collection.id ? 'active' : ''}`}
              onClick={() => onSelectCollection(collection.id)}
            >
              <div className="collection-info">
                <h3>{collection.name}</h3>
                {collection.description && <p className="collection-desc">{collection.description}</p>}
                <span className="collection-meta">
                  {collection.requests.length} request{collection.requests.length !== 1 ? 's' : ''}
                </span>
              </div>
              <button
                className="btn-icon"
                onClick={(e) => handleDeleteCollection(collection.id, e)}
                title="Delete Collection"
              >
                🗑️
              </button>
            </div>
          ))
        )}
      </div>

      {selectedCollectionId && (
        <div className="sidebar-footer">
          <button className="btn-primary btn-full" onClick={onNewRequest}>
            + New Request
          </button>
        </div>
      )}
    </div>
  );
}


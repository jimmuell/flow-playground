import { useState, useEffect, useCallback } from 'react';
import { FlowNode } from '../types/flow.types';
import { Edge } from '@xyflow/react';

export interface SavedFlow {
  id: string;
  name: string;
  folderId: string;
  nodes: FlowNode[];
  edges: Edge[];
  createdAt: string;
  updatedAt: string;
}

export interface Folder {
  id: string;
  name: string;
  createdAt: string;
}

interface FlowLibrary {
  flows: SavedFlow[];
  folders: Folder[];
}

const LIBRARY_STORAGE_KEY = 'react-flow-playground-library';

export const useFlowLibrary = () => {
  const [library, setLibrary] = useState<FlowLibrary>({ flows: [], folders: [] });

  useEffect(() => {
    loadLibrary();
  }, []);

  const loadLibrary = useCallback(() => {
    const stored = localStorage.getItem(LIBRARY_STORAGE_KEY);
    if (stored) {
      try {
        const data = JSON.parse(stored);
        setLibrary(data);
      } catch (error) {
        console.error('Failed to load flow library:', error);
        // Initialize with default folder
        const defaultLibrary: FlowLibrary = {
          flows: [],
          folders: [{ id: 'default', name: 'My Flows', createdAt: new Date().toISOString() }],
        };
        setLibrary(defaultLibrary);
        localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(defaultLibrary));
      }
    } else {
      // Initialize with default folder
      const defaultLibrary: FlowLibrary = {
        flows: [],
        folders: [{ id: 'default', name: 'My Flows', createdAt: new Date().toISOString() }],
      };
      setLibrary(defaultLibrary);
      localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(defaultLibrary));
    }
  }, []);

  const saveLibrary = useCallback((updatedLibrary: FlowLibrary) => {
    setLibrary(updatedLibrary);
    localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(updatedLibrary));
  }, []);

  const createFolder = useCallback((name: string) => {
    const newFolder: Folder = {
      id: `folder-${Date.now()}`,
      name,
      createdAt: new Date().toISOString(),
    };
    const updatedLibrary = {
      ...library,
      folders: [...library.folders, newFolder],
    };
    saveLibrary(updatedLibrary);
    return newFolder;
  }, [library, saveLibrary]);

  const deleteFolder = useCallback((folderId: string) => {
    if (folderId === 'default') {
      return; // Don't allow deleting the default folder
    }
    const updatedLibrary = {
      flows: library.flows.filter(flow => flow.folderId !== folderId),
      folders: library.folders.filter(folder => folder.id !== folderId),
    };
    saveLibrary(updatedLibrary);
  }, [library, saveLibrary]);

  const renameFolder = useCallback((folderId: string, newName: string) => {
    const updatedLibrary = {
      ...library,
      folders: library.folders.map(folder =>
        folder.id === folderId ? { ...folder, name: newName } : folder
      ),
    };
    saveLibrary(updatedLibrary);
  }, [library, saveLibrary]);

  const saveFlow = useCallback((
    name: string,
    folderId: string,
    nodes: FlowNode[],
    edges: Edge[],
    flowId?: string
  ) => {
    const now = new Date().toISOString();
    
    if (flowId) {
      // Update existing flow
      const updatedLibrary = {
        ...library,
        flows: library.flows.map(flow =>
          flow.id === flowId
            ? { ...flow, name, folderId, nodes, edges, updatedAt: now }
            : flow
        ),
      };
      saveLibrary(updatedLibrary);
      return flowId;
    } else {
      // Create new flow
      const newFlow: SavedFlow = {
        id: `flow-${Date.now()}`,
        name,
        folderId,
        nodes,
        edges,
        createdAt: now,
        updatedAt: now,
      };
      const updatedLibrary = {
        ...library,
        flows: [...library.flows, newFlow],
      };
      saveLibrary(updatedLibrary);
      return newFlow.id;
    }
  }, [library, saveLibrary]);

  const deleteFlow = useCallback((flowId: string) => {
    const updatedLibrary = {
      ...library,
      flows: library.flows.filter(flow => flow.id !== flowId),
    };
    saveLibrary(updatedLibrary);
  }, [library, saveLibrary]);

  const getFlow = useCallback((flowId: string): SavedFlow | undefined => {
    return library.flows.find(flow => flow.id === flowId);
  }, [library]);

  const getFlowsByFolder = useCallback((folderId: string): SavedFlow[] => {
    return library.flows.filter(flow => flow.folderId === folderId);
  }, [library]);

  return {
    library,
    folders: library.folders,
    flows: library.flows,
    createFolder,
    deleteFolder,
    renameFolder,
    saveFlow,
    deleteFlow,
    getFlow,
    getFlowsByFolder,
    loadLibrary,
  };
};


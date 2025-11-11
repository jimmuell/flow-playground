import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { Edge, addEdge, applyNodeChanges, applyEdgeChanges, Connection, NodeChange, EdgeChange } from '@xyflow/react';
import { FlowNode, FlowStore, ViewMode, CustomNodeData, NodeType } from '../types/flow.types';

const STORAGE_KEY = 'react-flow-playground-data';

interface FlowContextType extends FlowStore {
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
}

const FlowContext = createContext<FlowContextType | null>(null);

export const FlowProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [nodes, setNodes] = useState<FlowNode[]>([]);
  const [edges, setEdges] = useState<Edge[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>('edit');
  const [currentPreviewNodeId, setCurrentPreviewNodeId] = useState<string | null>(null);
  const [activeFlowId, setActiveFlowId] = useState<string | null>(null);
  const [activeFlowName, setActiveFlowName] = useState<string | null>(null);
  const [activeFlowFolder, setActiveFlowFolder] = useState<string | null>(null);
  const [handlePosition, setHandlePosition] = useState<'top-bottom' | 'left-right' | 'all'>('top-bottom');
  const [animateEdges, setAnimateEdges] = useState<boolean>(false);

  // Load from localStorage on mount
  useEffect(() => {
    loadFromLocalStorage();
  }, []);

  // Save to localStorage whenever nodes or edges change
  useEffect(() => {
    if (nodes.length > 0 || edges.length > 0) {
      saveToLocalStorage();
    }
  }, [nodes, edges]);

  const saveToLocalStorage = useCallback(() => {
    const data = {
      nodes,
      edges,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [nodes, edges]);

  const loadFromLocalStorage = useCallback(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const data = JSON.parse(stored);
        if (data.nodes) setNodes(data.nodes);
        if (data.edges) setEdges(data.edges);
      } catch (error) {
        console.error('Failed to load from localStorage:', error);
      }
    }
  }, []);

  const addNode = useCallback((position: { x: number; y: number }) => {
    const newNode: FlowNode = {
      id: `node-${Date.now()}`,
      type: 'custom',
      position,
      data: {
        label: 'New Node',
        type: 'process' as NodeType,
      },
    };
    setNodes((nds) => [...nds, newNode]);
  }, []);

  const updateNode = useCallback((id: string, data: Partial<CustomNodeData>) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === id
          ? { ...node, data: { ...node.data, ...data } }
          : node
      )
    );
  }, []);

  const deleteNode = useCallback((id: string) => {
    setNodes((nds) => nds.filter((node) => node.id !== id));
    setEdges((eds) => eds.filter((edge) => edge.source !== id && edge.target !== id));
    if (selectedNodeId === id) {
      setSelectedNodeId(null);
    }
  }, [selectedNodeId]);

  const setActiveFlow = useCallback((id: string | null, name: string | null, folderId: string | null) => {
    setActiveFlowId(id);
    setActiveFlowName(name);
    setActiveFlowFolder(folderId);
  }, []);

  const clearFlow = useCallback(() => {
    setNodes([]);
    setEdges([]);
    setSelectedNodeId(null);
    setCurrentPreviewNodeId(null);
    setActiveFlowId(null);
    setActiveFlowName(null);
    setActiveFlowFolder(null);
    localStorage.removeItem(STORAGE_KEY);
  }, []);

  const onNodesChange = useCallback(
    (changes: NodeChange[]) => {
      setNodes((nds) => applyNodeChanges(changes, nds));
    },
    []
  );

  const onEdgesChange = useCallback(
    (changes: EdgeChange[]) => {
      setEdges((eds) => applyEdgeChanges(changes, eds));
    },
    []
  );

  const onConnect = useCallback(
    (connection: Connection) => {
      setEdges((eds) => addEdge({ ...connection, type: 'straight' }, eds));
    },
    []
  );

  const value: FlowContextType = {
    nodes,
    edges,
    selectedNodeId,
    viewMode,
    currentPreviewNodeId,
    activeFlowId,
    activeFlowName,
    activeFlowFolder,
    handlePosition,
    animateEdges,
    setNodes,
    setEdges,
    addNode,
    updateNode,
    deleteNode,
    setSelectedNodeId,
    setViewMode,
    setCurrentPreviewNodeId,
    setActiveFlow,
    setHandlePosition,
    setAnimateEdges,
    clearFlow,
    saveToLocalStorage,
    loadFromLocalStorage,
    onNodesChange,
    onEdgesChange,
    onConnect,
  };

  return <FlowContext.Provider value={value}>{children}</FlowContext.Provider>;
};

export const useFlowStore = (): FlowContextType => {
  const context = useContext(FlowContext);
  if (!context) {
    throw new Error('useFlowStore must be used within a FlowProvider');
  }
  return context;
};


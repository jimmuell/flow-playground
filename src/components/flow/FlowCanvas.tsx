import React, { useCallback, useMemo } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  Connection,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { CustomNode } from './CustomNode';
import { useFlowStore } from '../../hooks/useFlowStore';
import { useToast } from '../ui/Toast';

export const FlowCanvas: React.FC = () => {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect: onConnectStore,
    addNode,
    setSelectedNodeId,
    animateEdges,
  } = useFlowStore();
  const { showToast } = useToast();

  const nodeTypes = useMemo(() => ({ custom: CustomNode }), []);
  
  const defaultEdgeOptions = useMemo(() => ({ type: 'straight' }), []);

  // Add animated property to edges based on animateEdges setting
  const animatedEdges = useMemo(() => {
    return edges.map(edge => ({
      ...edge,
      animated: animateEdges,
    }));
  }, [edges, animateEdges]);

  const onConnect = useCallback(
    (connection: Connection) => {
      onConnectStore(connection);
      showToast('Nodes connected successfully', 'success');
    },
    [onConnectStore, showToast]
  );

  const onPaneClick = useCallback(() => {
    setSelectedNodeId(null);
  }, [setSelectedNodeId]);

  const onPaneContextMenu = useCallback(
    (event: React.MouseEvent) => {
      event.preventDefault();
      
      // Get the position relative to the flow canvas
      const reactFlowBounds = (event.target as HTMLElement)
        .closest('.react-flow')
        ?.getBoundingClientRect();
      
      if (reactFlowBounds) {
        const position = {
          x: event.clientX - reactFlowBounds.left - 75,
          y: event.clientY - reactFlowBounds.top - 20,
        };
        addNode(position);
        showToast('Node added successfully', 'success');
      }
    },
    [addNode, showToast]
  );

  return (
    <div className="w-full h-full bg-gray-50">
      <ReactFlow
        nodes={nodes}
        edges={animatedEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onPaneClick={onPaneClick}
        onPaneContextMenu={onPaneContextMenu}
        nodeTypes={nodeTypes}
        defaultEdgeOptions={defaultEdgeOptions}
        fitView
        className="bg-gray-50"
      >
        <Background variant={BackgroundVariant.Dots} gap={12} size={1} color="#d1d5db" />
        <Controls className="bg-white border border-gray-300 rounded-lg shadow-md" />
        <MiniMap
          className="bg-white border border-gray-300 rounded-lg shadow-md"
          nodeColor={(node) => {
            const colorMap = {
              start: '#10b981',
              process: '#3b82f6',
              decision: '#eab308',
              end: '#ef4444',
            };
            return colorMap[node.data.type as keyof typeof colorMap] || '#3b82f6';
          }}
        />
      </ReactFlow>
    </div>
  );
};


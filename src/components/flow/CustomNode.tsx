import React from 'react';
import { Handle, Position, NodeProps } from '@xyflow/react';
import { CustomNodeData } from '../../types/flow.types';
import { useFlowStore } from '../../hooks/useFlowStore';

export const CustomNode: React.FC<NodeProps<CustomNodeData>> = ({ id, data, selected }) => {
  const { setSelectedNodeId, handlePosition } = useFlowStore();

  const getNodeStyle = () => {
    const baseStyle = 'px-4 py-3 rounded-lg border-2 min-w-[150px] text-center transition-all cursor-pointer';
    
    const typeStyles = {
      start: 'bg-green-50 border-green-500 text-gray-900',
      process: 'bg-blue-50 border-blue-500 text-gray-900',
      decision: 'bg-yellow-50 border-yellow-500 text-gray-900',
      end: 'bg-red-50 border-red-500 text-gray-900',
    };

    const selectedStyle = selected ? 'ring-2 ring-offset-2 ring-blue-400' : '';

    return `${baseStyle} ${typeStyles[data.type]} ${selectedStyle}`;
  };

  const handleClick = () => {
    setSelectedNodeId(id);
  };

  // Determine which handles to show based on handlePosition setting and node type
  const isStartNode = data.type === 'start';
  const isEndNode = data.type === 'end';
  
  const showTopHandle = !isStartNode && (handlePosition === 'top-bottom' || handlePosition === 'all');
  const showBottomHandle = !isEndNode && (handlePosition === 'top-bottom' || handlePosition === 'all');
  const showLeftHandle = (handlePosition === 'left-right' || handlePosition === 'all') && !isStartNode;
  const showRightHandle = (handlePosition === 'left-right' || handlePosition === 'all') && !isEndNode;

  return (
    <div className={getNodeStyle()} onClick={handleClick}>
      {showTopHandle && (
        <Handle
          type="target"
          position={Position.Top}
          className="w-3 h-3 bg-gray-400 border-2 border-white"
        />
      )}
      
      <div className="font-medium text-sm bg-transparent text-gray-900">{data.label}</div>
      
      {data.type && (
        <div className="text-xs text-gray-600 mt-1 bg-transparent capitalize">
          {data.type}
        </div>
      )}

      {showBottomHandle && (
        <Handle
          type="source"
          position={Position.Bottom}
          className="w-3 h-3 bg-gray-400 border-2 border-white"
        />
      )}
      
      {showLeftHandle && (
        <Handle
          type={isStartNode ? 'source' : 'target'}
          position={Position.Left}
          id="left"
          className="w-3 h-3 bg-gray-400 border-2 border-white"
        />
      )}
      
      {showRightHandle && (
        <Handle
          type={isEndNode ? 'target' : 'source'}
          position={Position.Right}
          id="right"
          className="w-3 h-3 bg-gray-400 border-2 border-white"
        />
      )}
    </div>
  );
};


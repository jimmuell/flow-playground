import React from 'react';
import { X, Plus, ChevronDown, ChevronRight } from 'lucide-react';
import { ConditionalBranch, Condition, NodeComponent } from '../../types/flow.types';
import { FlowNode } from '../../types/flow.types';

interface ConditionBuilderProps {
  branch: ConditionalBranch;
  onUpdate: (branch: ConditionalBranch) => void;
  onRemove: () => void;
  availableComponents: NodeComponent[];
  availableNodes: FlowNode[];
  allVariables: string[]; // All variables from the entire flow up to this point
  isExpanded?: boolean;
  onToggleExpand: () => void;
}

export const ConditionBuilder: React.FC<ConditionBuilderProps> = ({
  branch,
  onUpdate,
  onRemove,
  availableComponents,
  availableNodes,
  allVariables,
  isExpanded = false,
  onToggleExpand,
}) => {
  const handleTargetNodeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onUpdate({ ...branch, targetNodeId: e.target.value });
  };

  const handleLogicChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onUpdate({ ...branch, logic: e.target.value as 'AND' | 'OR' });
  };

  const handleAddCondition = () => {
    const newCondition: Condition = {
      id: `condition-${Date.now()}`,
      variableName: allVariables[0] || '',
      operator: '=',
      value: '',
    };
    onUpdate({ ...branch, conditions: [...branch.conditions, newCondition] });
  };

  const handleRemoveCondition = (conditionId: string) => {
    onUpdate({
      ...branch,
      conditions: branch.conditions.filter((c) => c.id !== conditionId),
    });
  };

  const handleConditionUpdate = (conditionId: string, updates: Partial<Condition>) => {
    onUpdate({
      ...branch,
      conditions: branch.conditions.map((c) =>
        c.id === conditionId ? { ...c, ...updates } : c
      ),
    });
  };

  const getOperatorOptions = (operator: string) => {
    return [
      { value: '=', label: 'equals' },
      { value: '!=', label: 'not equals' },
      { value: 'contains', label: 'contains' },
      { value: 'in', label: 'is one of' },
    ];
  };

  const getOperatorLabel = (operator: string) => {
    const option = getOperatorOptions(operator).find(opt => opt.value === operator);
    return option ? option.label : operator;
  };

  const getTargetNodeLabel = () => {
    const targetNode = availableNodes.find(node => node.id === branch.targetNodeId);
    return targetNode ? targetNode.data.label : 'No target';
  };

  const formatConditionSummary = () => {
    if (branch.conditions.length === 0) {
      return 'No conditions set';
    }
    
    return branch.conditions.map((condition, index) => {
      const valueDisplay = Array.isArray(condition.value) 
        ? `[${condition.value.join(', ')}]` 
        : `"${condition.value}"`;
      const logicPrefix = index > 0 ? ` ${branch.logic} ` : '';
      return `${logicPrefix}${condition.variableName} ${getOperatorLabel(condition.operator)} ${valueDisplay}`;
    }).join('');
  };

  // Collapsed view
  if (!isExpanded) {
    return (
      <div className="border border-gray-300 rounded bg-gray-50 hover:bg-gray-100 transition-colors">
        <div className="flex items-center gap-2 p-2">
          <button
            onClick={onToggleExpand}
            className="p-1 hover:bg-gray-200 rounded bg-transparent flex-shrink-0"
            title="Expand to edit"
          >
            <ChevronRight className="w-4 h-4 text-gray-600" />
          </button>
          
          <div className="flex-1 min-w-0 bg-transparent">
            <div className="text-xs text-gray-700 truncate bg-transparent">
              <span className="font-semibold bg-transparent">IF</span>{' '}
              <span className="font-mono bg-transparent">{formatConditionSummary()}</span>
              {branch.targetNodeId && (
                <>
                  {' '}<span className="font-semibold bg-transparent">THEN →</span>{' '}
                  <span className="font-medium bg-transparent">{getTargetNodeLabel()}</span>
                </>
              )}
            </div>
          </div>
          
          <button
            onClick={onRemove}
            className="p-1 text-red-600 hover:bg-red-100 rounded bg-transparent flex-shrink-0"
            title="Remove branch"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // Expanded view
  return (
    <div className="p-3 border border-blue-300 rounded bg-blue-50 space-y-3">
      <div className="flex items-center justify-between bg-transparent">
        <div className="flex items-center gap-2 bg-transparent">
          <button
            onClick={onToggleExpand}
            className="p-1 hover:bg-blue-100 rounded bg-transparent"
            title="Collapse"
          >
            <ChevronDown className="w-4 h-4 text-blue-900" />
          </button>
          <span className="text-xs font-semibold text-blue-900 bg-transparent">
            Conditional Branch
          </span>
        </div>
        <button
          onClick={onRemove}
          className="p-1 text-red-600 hover:bg-red-50 rounded bg-transparent"
          title="Remove branch"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Conditions */}
      <div className="space-y-2 bg-transparent">
        <label className="block text-xs font-medium text-blue-900 bg-transparent">
          Conditions
        </label>
        
        {branch.conditions.map((condition, index) => (
          <div key={condition.id} className="bg-white p-2 rounded border border-blue-200 space-y-2">
            {index > 0 && (
              <div className="flex items-center justify-center bg-transparent">
                <select
                  value={branch.logic}
                  onChange={handleLogicChange}
                  className="px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                >
                  <option value="AND">AND</option>
                  <option value="OR">OR</option>
                </select>
              </div>
            )}
            
            <div className="flex items-start gap-2 bg-transparent">
              <div className="flex-1 space-y-2 bg-transparent">
                {/* Variable selector */}
                <select
                  value={condition.variableName}
                  onChange={(e) => handleConditionUpdate(condition.id, { variableName: e.target.value })}
                  className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                >
                  <option value="">-- Select Variable --</option>
                  {allVariables.map((varName) => (
                    <option key={varName} value={varName}>
                      {varName}
                    </option>
                  ))}
                </select>

                {/* Operator selector */}
                <select
                  value={condition.operator}
                  onChange={(e) => handleConditionUpdate(condition.id, { operator: e.target.value as Condition['operator'] })}
                  className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                >
                  {getOperatorOptions(condition.operator).map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>

                {/* Value input */}
                {condition.operator === 'in' ? (
                  <input
                    type="text"
                    value={Array.isArray(condition.value) ? condition.value.join(', ') : condition.value}
                    onChange={(e) => handleConditionUpdate(condition.id, { 
                      value: e.target.value.split(',').map(v => v.trim()).filter(v => v) 
                    })}
                    placeholder="value1, value2, value3"
                    className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                  />
                ) : (
                  <input
                    type="text"
                    value={Array.isArray(condition.value) ? condition.value[0] || '' : condition.value}
                    onChange={(e) => handleConditionUpdate(condition.id, { value: e.target.value })}
                    placeholder="Enter value"
                    className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                  />
                )}
              </div>

              <button
                onClick={() => handleRemoveCondition(condition.id)}
                className="p-1 text-red-600 hover:bg-red-50 rounded bg-transparent mt-1"
                title="Remove condition"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}

        <button
          onClick={handleAddCondition}
          className="w-full px-2 py-1 text-xs text-blue-600 border border-blue-300 rounded hover:bg-blue-100 transition-colors flex items-center justify-center gap-1 bg-white"
        >
          <Plus className="w-3 h-3" />
          Add Condition
        </button>
      </div>

      {/* Target node selector */}
      <div className="bg-transparent">
        <label className="block text-xs font-medium text-blue-900 mb-1 bg-transparent">
          Then go to:
        </label>
        <select
          value={branch.targetNodeId}
          onChange={handleTargetNodeChange}
          className="w-full px-2 py-1 text-sm border border-blue-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
        >
          <option value="">-- Select Node --</option>
          {availableNodes.map((node) => (
            <option key={node.id} value={node.id}>
              {node.data.label} ({node.data.type})
            </option>
          ))}
        </select>
      </div>

      {/* Summary */}
      {branch.conditions.length > 0 && branch.targetNodeId && (
        <div className="text-xs text-blue-800 bg-blue-100 p-2 rounded border border-blue-200">
          <span className="font-medium bg-transparent">When: </span>
          <span className="bg-transparent">
            {branch.conditions.map((c, i) => (
              <span key={c.id} className="bg-transparent">
                {i > 0 && <span className="bg-transparent"> {branch.logic} </span>}
                <span className="font-mono bg-transparent">
                  {c.variableName} {c.operator} {Array.isArray(c.value) ? `[${c.value.join(', ')}]` : `"${c.value}"`}
                </span>
              </span>
            ))}
          </span>
        </div>
      )}
    </div>
  );
};


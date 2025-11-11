import React, { useState, useEffect } from 'react';
import { Trash2, Plus } from 'lucide-react';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { Dialog } from '../ui/Dialog';
import { useFlowStore } from '../../hooks/useFlowStore';
import { useToast } from '../ui/Toast';
import { NodeType, InputType, Choice, NodeComponent, ConditionalBranch } from '../../types/flow.types';
import { ComponentEditor } from './ComponentEditor';
import { ConditionBuilder } from './ConditionBuilder';
import { generateVariableName } from '../../utils/variableNameGenerator';

export const NodeInspector: React.FC = () => {
  const { nodes, selectedNodeId, updateNode, deleteNode, edges } = useFlowStore();
  const { showToast } = useToast();
  const [label, setLabel] = useState('');
  const [nodeType, setNodeType] = useState<NodeType>('process');
  const [question, setQuestion] = useState('');
  const [inputType, setInputType] = useState<InputType>('text');
  const [choices, setChoices] = useState<Choice[]>([]);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  
  // New state for components and conditional branches
  const [components, setComponents] = useState<NodeComponent[]>([]);
  const [conditionalBranches, setConditionalBranches] = useState<ConditionalBranch[]>([]);
  const [expandedBranches, setExpandedBranches] = useState<Set<string>>(new Set());
  const [expandedComponents, setExpandedComponents] = useState<Set<string>>(new Set());

  const selectedNode = nodes.find((node) => node.id === selectedNodeId);

  useEffect(() => {
    if (selectedNode) {
      setLabel(selectedNode.data.label);
      setNodeType(selectedNode.data.type);
      setQuestion(selectedNode.data.question || '');
      setInputType(selectedNode.data.inputType || 'text');
      setChoices(selectedNode.data.choices || []);
      setComponents(selectedNode.data.components || []);
      setConditionalBranches(selectedNode.data.conditionalBranches || []);
      setExpandedBranches(new Set()); // Reset expanded state when node changes
      setExpandedComponents(new Set()); // Reset expanded components when node changes
    }
  }, [selectedNode]);

  if (!selectedNode) {
    return (
      <div className="w-64 bg-white border-l border-gray-200 p-4">
        <h2 className="text-sm font-semibold text-gray-700 mb-3 bg-white uppercase tracking-wide">
          Node Inspector
        </h2>
        <p className="text-sm text-gray-500 bg-white">
          Select nodes to change their properties
        </p>
      </div>
    );
  }

  const handleLabelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newLabel = e.target.value;
    setLabel(newLabel);
    updateNode(selectedNode.id, { label: newLabel });
  };

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newType = e.target.value as NodeType;
    setNodeType(newType);
    updateNode(selectedNode.id, { type: newType });
  };

  const handleQuestionChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newQuestion = e.target.value;
    setQuestion(newQuestion);
    updateNode(selectedNode.id, { question: newQuestion });
  };

  const handleInputTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newInputType = e.target.value as InputType;
    setInputType(newInputType);
    updateNode(selectedNode.id, { inputType: newInputType });
  };

  const handleAddChoice = () => {
    const newChoice: Choice = {
      id: `choice-${Date.now()}`,
      label: `Option ${choices.length + 1}`,
      value: `option_${choices.length + 1}`,
    };
    const updatedChoices = [...choices, newChoice];
    setChoices(updatedChoices);
    updateNode(selectedNode.id, { choices: updatedChoices });
  };

  const handleRemoveChoice = (choiceId: string) => {
    const updatedChoices = choices.filter((c) => c.id !== choiceId);
    setChoices(updatedChoices);
    updateNode(selectedNode.id, { choices: updatedChoices });
  };

  const handleChoiceLabelChange = (choiceId: string, newLabel: string) => {
    const updatedChoices = choices.map((c) =>
      c.id === choiceId ? { ...c, label: newLabel } : c
    );
    setChoices(updatedChoices);
    updateNode(selectedNode.id, { choices: updatedChoices });
  };

  const handleChoiceTargetChange = (choiceId: string, targetNodeId: string) => {
    const updatedChoices = choices.map((c) =>
      c.id === choiceId ? { ...c, targetNodeId } : c
    );
    setChoices(updatedChoices);
    updateNode(selectedNode.id, { choices: updatedChoices });
    
    if (targetNodeId) {
      const targetNode = nodes.find((n) => n.id === targetNodeId);
      const choice = choices.find((c) => c.id === choiceId);
      if (targetNode && choice) {
        showToast(`"${choice.label}" → "${targetNode.data.label}"`, 'success');
      }
    }
  };

  // New system handlers
  const handleAddComponent = () => {
    const existingVarNames = components.map(c => c.variableName);
    const newComponent: NodeComponent = {
      id: `component-${Date.now()}`,
      type: 'text',
      variableName: generateVariableName('New Component', existingVarNames),
      label: 'New Component',
    };
    const updatedComponents = [...components, newComponent];
    setComponents(updatedComponents);
    updateNode(selectedNode.id, { components: updatedComponents });
  };

  const handleUpdateComponent = (componentId: string, updatedComponent: NodeComponent) => {
    const updatedComponents = components.map((c) =>
      c.id === componentId ? updatedComponent : c
    );
    setComponents(updatedComponents);
    updateNode(selectedNode.id, { components: updatedComponents });
    
    // Auto-collapse after update
    setExpandedComponents((prev) => {
      const next = new Set(prev);
      next.delete(componentId);
      return next;
    });
  };

  const handleRemoveComponent = (componentId: string) => {
    const updatedComponents = components.filter((c) => c.id !== componentId);
    setComponents(updatedComponents);
    updateNode(selectedNode.id, { components: updatedComponents });
    
    // Remove from expanded set
    setExpandedComponents((prev) => {
      const next = new Set(prev);
      next.delete(componentId);
      return next;
    });
  };

  const handleToggleComponentExpand = (componentId: string) => {
    setExpandedComponents((prev) => {
      const next = new Set(prev);
      if (next.has(componentId)) {
        next.delete(componentId);
      } else {
        next.add(componentId);
      }
      return next;
    });
  };

  const handleAddBranch = () => {
    const newBranch: ConditionalBranch = {
      id: `branch-${Date.now()}`,
      targetNodeId: '',
      conditions: [],
      logic: 'AND',
    };
    const updatedBranches = [...conditionalBranches, newBranch];
    setConditionalBranches(updatedBranches);
    updateNode(selectedNode.id, { conditionalBranches: updatedBranches });
  };

  const handleUpdateBranch = (branchId: string, updatedBranch: ConditionalBranch) => {
    const updatedBranches = conditionalBranches.map((b) =>
      b.id === branchId ? updatedBranch : b
    );
    setConditionalBranches(updatedBranches);
    updateNode(selectedNode.id, { conditionalBranches: updatedBranches });
    
    // Auto-collapse after update
    setExpandedBranches((prev) => {
      const next = new Set(prev);
      next.delete(branchId);
      return next;
    });
  };

  const handleRemoveBranch = (branchId: string) => {
    const updatedBranches = conditionalBranches.filter((b) => b.id !== branchId);
    setConditionalBranches(updatedBranches);
    updateNode(selectedNode.id, { conditionalBranches: updatedBranches });
    
    // Remove from expanded set
    setExpandedBranches((prev) => {
      const next = new Set(prev);
      next.delete(branchId);
      return next;
    });
  };

  const handleToggleExpand = (branchId: string) => {
    setExpandedBranches((prev) => {
      const next = new Set(prev);
      if (next.has(branchId)) {
        next.delete(branchId);
      } else {
        next.add(branchId);
      }
      return next;
    });
  };

  // Get available target nodes (exclude current node and start nodes)
  const availableTargetNodes = nodes.filter(
    (node) => node.id !== selectedNode?.id && node.data.type !== 'start'
  );

  const handleDelete = () => {
    setShowDeleteDialog(true);
  };

  const confirmDelete = () => {
    if (selectedNode) {
      deleteNode(selectedNode.id);
      showToast('Node deleted successfully', 'success');
    }
  };

  // Get edges connected to this node
  const connectedEdges = edges.filter(
    (edge) => edge.source === selectedNode.id || edge.target === selectedNode.id
  );

  // Get all variable names for condition builder
  const allVariableNames = components.map(c => c.variableName);

  // Get all variables from the entire flow (for condition evaluation)
  const getAllFlowVariables = (): string[] => {
    const variables: string[] = [];
    nodes.forEach(node => {
      if (node.data.components) {
        node.data.components.forEach(comp => {
          if (!variables.includes(comp.variableName)) {
            variables.push(comp.variableName);
          }
        });
      }
    });
    return variables;
  };

  return (
    <div className="w-64 bg-white border-l border-gray-200 p-4 overflow-y-auto">
      <h2 className="text-sm font-semibold text-gray-700 mb-4 bg-white uppercase tracking-wide">
        Node Inspector
      </h2>

      <div className="space-y-4">
        <div>
          <Input
            label="Label"
            value={label}
            onChange={handleLabelChange}
            placeholder="Enter node label"
          />
        </div>

        <div>
          <Select
            label="Type"
            value={nodeType}
            onChange={handleTypeChange}
            options={[
              { value: 'start', label: 'Start' },
              { value: 'process', label: 'Process' },
              { value: 'decision', label: 'Decision' },
              { value: 'end', label: 'End' },
            ]}
          />
        </div>

        {/* Multi-Component System - Always Available */}
        {(nodeType === 'process' || nodeType === 'decision') && (
          <>
            <div className="pt-2 border-t border-gray-200 bg-white">
              <h3 className="text-xs font-semibold text-gray-600 mb-2 bg-white uppercase">
                Components
              </h3>
              <p className="text-xs text-gray-500 mb-3 bg-white">
                Add multiple input components to this node.
              </p>
              
              <div className="space-y-3 bg-white">
                {components.map((component) => (
                  <ComponentEditor
                    key={component.id}
                    component={component}
                    onUpdate={(updated) => handleUpdateComponent(component.id, updated)}
                    onRemove={() => handleRemoveComponent(component.id)}
                    existingVariableNames={allVariableNames}
                    isExpanded={expandedComponents.has(component.id)}
                    onToggleExpand={() => handleToggleComponentExpand(component.id)}
                  />
                ))}
                
                <button
                  onClick={handleAddComponent}
                  className="w-full px-3 py-2 text-sm text-blue-600 border border-blue-300 rounded hover:bg-blue-50 transition-colors flex items-center justify-center gap-2 bg-white"
                >
                  <Plus className="w-4 h-4" />
                  Add Component
                </button>
              </div>
            </div>

            {/* Conditional Branches */}
            <div className="pt-2 border-t border-gray-200 bg-white">
              <h3 className="text-xs font-semibold text-gray-600 mb-2 bg-white uppercase">
                Conditional Branches
              </h3>
              <p className="text-xs text-gray-500 mb-3 bg-white">
                Define conditions for routing to different nodes.
              </p>
              
              <div className="space-y-3 bg-white">
                {conditionalBranches.map((branch) => (
                  <ConditionBuilder
                    key={branch.id}
                    branch={branch}
                    onUpdate={(updated) => handleUpdateBranch(branch.id, updated)}
                    onRemove={() => handleRemoveBranch(branch.id)}
                    availableComponents={components}
                    availableNodes={availableTargetNodes}
                    allVariables={getAllFlowVariables()}
                    isExpanded={expandedBranches.has(branch.id)}
                    onToggleExpand={() => handleToggleExpand(branch.id)}
                  />
                ))}
                
                <button
                  onClick={handleAddBranch}
                  className="w-full px-3 py-2 text-sm text-green-600 border border-green-300 rounded hover:bg-green-50 transition-colors flex items-center justify-center gap-2 bg-white"
                >
                  <Plus className="w-4 h-4" />
                  Add Branch
                </button>
              </div>
            </div>
          </>
        )}

        <div className="pt-2 border-t border-gray-200 bg-white">
          <h3 className="text-xs font-semibold text-gray-600 mb-2 bg-white uppercase">
            Node Info
          </h3>
          <div className="text-xs text-gray-600 space-y-1 bg-white">
            <div className="bg-white">
              <span className="font-medium bg-white">ID:</span> {selectedNode.id}
            </div>
            <div className="bg-white">
              <span className="font-medium bg-white">Position:</span> ({Math.round(selectedNode.position.x)}, {Math.round(selectedNode.position.y)})
            </div>
            <div className="bg-white">
              <span className="font-medium bg-white">Connections:</span> {connectedEdges.length}
            </div>
          </div>
        </div>

        <div className="pt-4">
          <Button
            onClick={handleDelete}
            variant="danger"
            className="w-full flex items-center justify-center gap-2"
            size="sm"
          >
            <Trash2 className="w-4 h-4" />
            Delete Node
          </Button>
        </div>
      </div>

      {/* Delete Node Dialog */}
      <Dialog
        isOpen={showDeleteDialog}
        onClose={() => setShowDeleteDialog(false)}
        onConfirm={confirmDelete}
        title="Delete Node"
        message="Are you sure you want to delete this node? All connections will be removed."
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
};

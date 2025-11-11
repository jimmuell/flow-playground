import React, { useState, useEffect } from 'react';
import { ArrowRight, ArrowLeft, CheckCircle, X } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { useFlowStore } from '../../hooks/useFlowStore';
import { FlowNode, NodeComponent, ConditionalBranch, Condition } from '../../types/flow.types';
import { useToast } from '../ui/Toast';

interface UserResponse {
  nodeId: string;
  question: string;
  answer: string;
  variables?: { [key: string]: string }; // For multi-component nodes
}

export const PreviewMode: React.FC = () => {
  const { nodes, edges, currentPreviewNodeId, setCurrentPreviewNodeId, setViewMode } = useFlowStore();
  const { showToast } = useToast();
  const [userInput, setUserInput] = useState('');
  const [selectedChoice, setSelectedChoice] = useState('');
  const [selectedCheckboxes, setSelectedCheckboxes] = useState<string[]>([]);
  const [visitedNodes, setVisitedNodes] = useState<string[]>([]);
  const [responses, setResponses] = useState<UserResponse[]>([]);
  
  // For multi-component system
  const [componentValues, setComponentValues] = useState<{ [componentId: string]: string | string[] }>({});
  const [sessionVariables, setSessionVariables] = useState<{ [variableName: string]: string | string[] }>({});

  // Find the start node
  const startNode = nodes.find((node) => node.data.type === 'start');

  useEffect(() => {
    // ALWAYS reset to start node when entering preview mode
    if (startNode) {
      setCurrentPreviewNodeId(startNode.id);
      setVisitedNodes([startNode.id]);
      setComponentValues({});
      setSessionVariables({});
      setResponses([]);
    } else {
      console.error('❌ No start node found! Add a node with type="start"');
    }
    
    // Only run on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentNode = nodes.find((node) => node.id === currentPreviewNodeId);

  useEffect(() => {
    // Track current node changes if needed
  }, [currentNode]);

  const handleExitPreview = () => {
    setViewMode('edit');
    showToast('Switched to Edit Mode', 'info');
  };

  if (!currentNode) {
    return (
      <div className="flex items-center justify-center h-full bg-gray-50 relative">
        {/* Exit Preview Button */}
        <button
          onClick={handleExitPreview}
          className="absolute top-4 right-4 px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2 shadow-sm"
          title="Exit Preview Mode"
        >
          <X className="w-4 h-4" />
          Exit Preview
        </button>

        <div className="text-center p-8 bg-white rounded-lg shadow-md border border-gray-200">
          <p className="text-gray-600 mb-4">No start node found</p>
          <p className="text-sm text-gray-500 bg-white">
            Add a node and set its type to "Start" to begin
          </p>
        </div>
      </div>
    );
  }

  // Get outgoing edges from current node
  const outgoingEdges = edges.filter((edge) => edge.source === currentPreviewNodeId);

  const saveResponse = (answer: string, variables?: { [key: string]: string | string[] }) => {
    if (currentNode && currentNode.data.question) {
      const response: UserResponse = {
        nodeId: currentNode.id,
        question: currentNode.data.question,
        answer,
        variables,
      };
      setResponses([...responses, response]);
    }
  };

  // Evaluate a single condition
  const evaluateCondition = (condition: Condition, variables: { [key: string]: string | string[] }): boolean => {
    const value = variables[condition.variableName];
    
    // For != operator, undefined/missing variables should be treated as "not equal" (returns true)
    if (value === undefined) {
      if (condition.operator === '!=') {
        return true;
      }
      return false;
    }

    const valueStr = Array.isArray(value) ? value.join(', ') : value;
    const conditionValue = condition.value;

    let result = false;
    switch (condition.operator) {
      case '=':
        // Case-insensitive comparison for strings
        result = typeof conditionValue === 'string' 
          ? valueStr.toLowerCase() === conditionValue.toLowerCase()
          : valueStr === conditionValue;
        return result;
      case '!=':
        // Case-insensitive comparison for strings
        result = typeof conditionValue === 'string'
          ? valueStr.toLowerCase() !== conditionValue.toLowerCase()
          : valueStr !== conditionValue;
        return result;
      case 'contains':
        result = valueStr.toLowerCase().includes((conditionValue as string).toLowerCase());
        return result;
      case 'in':
        if (Array.isArray(conditionValue)) {
          result = conditionValue.some(v => valueStr === v);
          return result;
        }
        return false;
      default:
        return false;
    }
  };

  // Evaluate a conditional branch
  const evaluateBranch = (branch: ConditionalBranch, variables: { [key: string]: string | string[] }): boolean => {
    if (branch.conditions.length === 0) return false;

    if (branch.logic === 'AND') {
      return branch.conditions.every(condition => evaluateCondition(condition, variables));
    } else {
      // OR logic
      return branch.conditions.some(condition => evaluateCondition(condition, variables));
    }
  };

  // Find the next node based on conditional branches or legacy system
  const findNextNode = (choiceValue?: string): string | undefined => {
    // NEW SYSTEM: Check if using multi-component system with conditional branches
    if (currentNode.data.components && currentNode.data.components.length > 0) {
      // Collect all component values into variables
      const currentVariables: { [key: string]: string | string[] } = {};
      currentNode.data.components.forEach(component => {
        const value = componentValues[component.id];
        if (value !== undefined && value !== '') {
          currentVariables[component.variableName] = value;
        }
      });

      // Merge with session variables
      const allVariables = { ...sessionVariables, ...currentVariables };

      // Evaluate conditional branches in order
      if (currentNode.data.conditionalBranches && currentNode.data.conditionalBranches.length > 0) {
        for (const branch of currentNode.data.conditionalBranches) {
          const result = evaluateBranch(branch, allVariables);
          if (result) {
            return branch.targetNodeId;
          }
        }
      }

      // Fallback to first outgoing edge
      const fallbackTarget = outgoingEdges[0]?.target;
      return fallbackTarget;
    }

    // LEGACY SYSTEM: Use old choice-based navigation
    if (currentNode.data.type === 'decision' && currentNode.data.choices) {
      const selectedChoiceObj = currentNode.data.choices.find(
        (c) => c.value === (choiceValue || selectedChoice)
      );
      
      if (selectedChoiceObj?.targetNodeId) {
        return selectedChoiceObj.targetNodeId;
      } else {
        const choiceIndex = currentNode.data.choices.findIndex(
          (c) => c.value === (choiceValue || selectedChoice)
        );
        const nextEdge = outgoingEdges[choiceIndex] || outgoingEdges[0];
        return nextEdge?.target;
      }
    }

    // Default: first outgoing edge
    return outgoingEdges[0]?.target;
  };

  const handleNext = (choiceValue?: string) => {
    // Determine if using new or legacy system
    const usingNewSystem = currentNode.data.components && currentNode.data.components.length > 0;

    let answer = '';
    let variables: { [key: string]: string | string[] } = {};

    if (usingNewSystem) {
      // NEW SYSTEM: Collect all component values
      currentNode.data.components!.forEach(component => {
        const value = componentValues[component.id];
        if (value !== undefined && value !== '') {
          variables[component.variableName] = value;
          // Add to session variables for future condition evaluation
          sessionVariables[component.variableName] = value;
        }
      });
      setSessionVariables({ ...sessionVariables, ...variables });

      // Create answer summary
      answer = Object.entries(variables)
        .map(([key, val]) => `${key}: ${Array.isArray(val) ? val.join(', ') : val}`)
        .join('; ');
    } else {
      // LEGACY SYSTEM
      if (currentNode.data.type === 'decision') {
        answer = choiceValue || selectedChoice;
      } else if (currentNode.data.inputType === 'checkbox') {
        answer = selectedCheckboxes.join(', ');
      } else {
        answer = userInput;
      }
    }
    
    if (answer) {
      saveResponse(answer, usingNewSystem ? variables : undefined);
    }

    const nextNodeId = findNextNode(choiceValue);

    if (nextNodeId) {
      setCurrentPreviewNodeId(nextNodeId);
      setVisitedNodes([...visitedNodes, nextNodeId]);
      setUserInput('');
      setSelectedChoice('');
      setSelectedCheckboxes([]);
      setComponentValues({});
    }
  };

  const handleBack = () => {
    if (visitedNodes.length > 1) {
      const newVisited = [...visitedNodes];
      newVisited.pop(); // Remove current node
      const previousNodeId = newVisited[newVisited.length - 1];
      setVisitedNodes(newVisited);
      setCurrentPreviewNodeId(previousNodeId);
      setUserInput('');
      setComponentValues({});
    }
  };

  const handleReset = () => {
    if (startNode) {
      setCurrentPreviewNodeId(startNode.id);
      setVisitedNodes([startNode.id]);
      setUserInput('');
      setSelectedChoice('');
      setSelectedCheckboxes([]);
      setResponses([]);
      setComponentValues({});
      setSessionVariables({});
    }
  };

  const handleCheckboxChange = (value: string) => {
    setSelectedCheckboxes((prev) =>
      prev.includes(value)
        ? prev.filter((v) => v !== value)
        : [...prev, value]
    );
  };

  const handleComponentCheckboxChange = (componentId: string, value: string) => {
    const currentValues = componentValues[componentId] as string[] || [];
    const newValues = currentValues.includes(value)
      ? currentValues.filter((v) => v !== value)
      : [...currentValues, value];
    setComponentValues({ ...componentValues, [componentId]: newValues });
  };

  // Render a single component
  const renderComponent = (component: NodeComponent) => {
    switch (component.type) {
      case 'text':
        return (
          <div key={component.id} className="mb-4 bg-white">
            <label className="block text-sm font-medium text-gray-700 mb-2 bg-white">
              {component.label}
            </label>
            <Input
              value={(componentValues[component.id] as string) || ''}
              onChange={(e) => setComponentValues({ ...componentValues, [component.id]: e.target.value })}
              placeholder="Enter your answer"
            />
          </div>
        );

      case 'select':
        return (
          <div key={component.id} className="mb-4 bg-white">
            <label className="block text-sm font-medium text-gray-700 mb-2 bg-white">
              {component.label}
            </label>
            <Select
              value={(componentValues[component.id] as string) || ''}
              onChange={(e) => setComponentValues({ ...componentValues, [component.id]: e.target.value })}
              options={[
                { value: '', label: 'Select an option...' },
                ...(component.choices || []).map((c) => ({ value: c.value, label: c.label })),
              ]}
            />
          </div>
        );

      case 'radio':
        return (
          <div key={component.id} className="mb-4 bg-white">
            <label className="block text-sm font-medium text-gray-700 mb-2 bg-white">
              {component.label}
            </label>
            <div className="space-y-2 bg-white">
              {(component.choices || []).map((choice) => (
                <label
                  key={choice.id}
                  className="flex items-center gap-2 p-3 border border-gray-300 rounded cursor-pointer hover:bg-gray-50 bg-white text-gray-900"
                >
                  <input
                    type="radio"
                    name={`radio-${component.id}`}
                    value={choice.value}
                    checked={(componentValues[component.id] as string) === choice.value}
                    onChange={(e) => setComponentValues({ ...componentValues, [component.id]: e.target.value })}
                    className="w-4 h-4 text-blue-600 bg-white"
                  />
                  <span className="bg-transparent text-gray-900">{choice.label}</span>
                </label>
              ))}
            </div>
          </div>
        );

      case 'checkbox':
        return (
          <div key={component.id} className="mb-4 bg-white">
            <label className="block text-sm font-medium text-gray-700 mb-2 bg-white">
              {component.label}
            </label>
            <div className="space-y-2 bg-white">
              {(component.choices || []).map((choice) => (
                <label
                  key={choice.id}
                  className="flex items-center gap-2 p-3 border border-gray-300 rounded cursor-pointer hover:bg-gray-50 bg-white text-gray-900"
                >
                  <input
                    type="checkbox"
                    value={choice.value}
                    checked={((componentValues[component.id] as string[]) || []).includes(choice.value)}
                    onChange={() => handleComponentCheckboxChange(component.id, choice.value)}
                    className="w-4 h-4 text-blue-600 rounded bg-white"
                  />
                  <span className="bg-transparent text-gray-900">{choice.label}</span>
                </label>
              ))}
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  // Legacy input field rendering
  const renderInputField = () => {
    const inputType = currentNode.data.inputType || 'text';
    const choices = currentNode.data.choices || [];

    switch (inputType) {
      case 'text':
        return (
          <Input
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Enter your answer"
          />
        );

      case 'select':
        return (
          <Select
            value={selectedChoice}
            onChange={(e) => setSelectedChoice(e.target.value)}
            options={[
              { value: '', label: 'Select an option...' },
              ...choices.map((c) => ({ value: c.value, label: c.label })),
            ]}
          />
        );

      case 'radio':
        return (
          <div className="space-y-2 bg-white">
            {choices.map((choice) => (
              <label
                key={choice.id}
                className="flex items-center gap-2 p-3 border border-gray-300 rounded cursor-pointer hover:bg-gray-50 bg-white text-gray-900"
              >
                <input
                  type="radio"
                  name="radio-choice"
                  value={choice.value}
                  checked={selectedChoice === choice.value}
                  onChange={(e) => setSelectedChoice(e.target.value)}
                  className="w-4 h-4 text-blue-600 bg-white"
                />
                <span className="bg-transparent text-gray-900">{choice.label}</span>
              </label>
            ))}
          </div>
        );

      case 'checkbox':
        return (
          <div className="space-y-2 bg-white">
            {choices.map((choice) => (
              <label
                key={choice.id}
                className="flex items-center gap-2 p-3 border border-gray-300 rounded cursor-pointer hover:bg-gray-50 bg-white text-gray-900"
              >
                <input
                  type="checkbox"
                  value={choice.value}
                  checked={selectedCheckboxes.includes(choice.value)}
                  onChange={() => handleCheckboxChange(choice.value)}
                  className="w-4 h-4 text-blue-600 rounded bg-white"
                />
                <span className="bg-transparent text-gray-900">{choice.label}</span>
              </label>
            ))}
          </div>
        );

      default:
        return (
          <Input
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Enter your answer"
          />
        );
    }
  };

  const isEndNode = currentNode.data.type === 'end' || outgoingEdges.length === 0;
  const canGoBack = visitedNodes.length > 1;
  const usingNewSystem = currentNode.data.components && currentNode.data.components.length > 0;

  return (
    <div className="flex items-center justify-center h-full bg-gray-50 p-8 relative">
      {/* Exit Preview Button */}
      <button
        onClick={handleExitPreview}
        className="absolute top-4 right-4 px-4 py-2 bg-white text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center gap-2 shadow-sm"
        title="Exit Preview Mode"
      >
        <X className="w-4 h-4" />
        Exit Preview
      </button>

      <div className="max-w-2xl w-full bg-white rounded-lg shadow-lg border border-gray-200 p-8">
        {/* Progress indicator */}
        <div className="mb-6 bg-white">
          <div className="flex items-center justify-between mb-2 bg-white">
            <span className="text-sm font-medium text-gray-600 bg-white">Progress</span>
            <span className="text-sm text-gray-500 bg-white">
              Step {visitedNodes.length}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{
                width: `${Math.min((visitedNodes.length / nodes.length) * 100, 100)}%`,
              }}
            />
          </div>
        </div>

        {/* Current Node Display */}
        <div className="mb-6 bg-white">
          <div className="flex items-center gap-2 mb-4 bg-white">
            <div
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                currentNode.data.type === 'start'
                  ? 'bg-green-100 text-green-800'
                  : currentNode.data.type === 'decision'
                  ? 'bg-yellow-100 text-yellow-800'
                  : currentNode.data.type === 'end'
                  ? 'bg-red-100 text-red-800'
                  : 'bg-blue-100 text-blue-800'
              }`}
            >
              {currentNode.data.type}
            </div>
            {usingNewSystem && (
              <div className="px-2 py-1 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                Multi-Component
              </div>
            )}
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-4 bg-white">
            {currentNode.data.question || currentNode.data.label}
          </h2>

          {/* Multi-component rendering */}
          {usingNewSystem && !isEndNode && (
            <div className="space-y-4 bg-white">
              {currentNode.data.components!.map((component) => renderComponent(component))}
            </div>
          )}

          {/* Legacy input field for process and decision nodes */}
          {!usingNewSystem && (currentNode.data.type === 'process' || currentNode.data.type === 'decision') && !isEndNode && (
            <div className="mb-4">
              {renderInputField()}
            </div>
          )}

          {/* Completion message for end node */}
          {isEndNode && (
            <div className="flex items-center gap-2 p-4 bg-green-50 border border-green-200 rounded-md">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="text-green-800 font-medium bg-transparent">Flow completed!</span>
            </div>
          )}
        </div>

        {/* Navigation buttons */}
        <div className="flex gap-3 bg-white">
          <Button
            onClick={handleBack}
            disabled={!canGoBack}
            variant="secondary"
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>

          {!isEndNode && (
            <Button
              onClick={() => handleNext()}
              disabled={outgoingEdges.length === 0}
              variant="primary"
              className="flex-1 flex items-center justify-center gap-2"
            >
              Next
              <ArrowRight className="w-4 h-4" />
            </Button>
          )}

          {isEndNode && (
            <Button
              onClick={handleReset}
              variant="primary"
              className="flex-1"
            >
              Start Over
            </Button>
          )}
        </div>

        {/* Response Summary for completed flows */}
        {isEndNode && responses.length > 0 && (
          <div className="mt-6 pt-6 border-t border-gray-200 bg-white">
            <p className="text-xs font-medium text-gray-600 mb-3 bg-white uppercase">Your Responses</p>
            <div className="space-y-2 bg-white">
              {responses.map((response, index) => (
                <div key={index} className="p-3 bg-gray-50 rounded border border-gray-200">
                  <p className="text-xs font-medium text-gray-700 mb-1 bg-transparent">
                    {response.question}
                  </p>
                  <p className="text-sm text-gray-900 bg-transparent">
                    {response.answer}
                  </p>
                  {response.variables && (
                    <div className="mt-2 text-xs text-gray-600 bg-transparent space-y-1">
                      {Object.entries(response.variables).map(([key, val]) => (
                        <div key={key} className="bg-transparent">
                          <span className="font-mono bg-transparent">{key}:</span>{' '}
                          <span className="bg-transparent">{Array.isArray(val) ? val.join(', ') : val}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Path visualization */}
        {!isEndNode && (
          <div className="mt-6 pt-6 border-t border-gray-200 bg-white">
            <p className="text-xs font-medium text-gray-600 mb-2 bg-white uppercase">Path Taken</p>
            <div className="flex flex-wrap gap-2 bg-white">
              {visitedNodes.map((nodeId, index) => {
                const node = nodes.find((n) => n.id === nodeId);
                return (
                  <div
                    key={nodeId}
                    className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded border border-gray-300"
                  >
                    {index + 1}. {node?.data.label}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

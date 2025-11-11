import React from 'react';
import { X, Plus, ChevronDown, ChevronRight } from 'lucide-react';
import { NodeComponent, ComponentType, Choice } from '../../types/flow.types';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';

interface ComponentEditorProps {
  component: NodeComponent;
  onUpdate: (component: NodeComponent) => void;
  onRemove: () => void;
  existingVariableNames: string[];
  isExpanded?: boolean;
  onToggleExpand: () => void;
}

export const ComponentEditor: React.FC<ComponentEditorProps> = ({
  component,
  onUpdate,
  onRemove,
  existingVariableNames,
  isExpanded = false,
  onToggleExpand,
}) => {
  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newType = e.target.value as ComponentType;
    const updatedComponent: NodeComponent = {
      ...component,
      type: newType,
      // Initialize choices for non-text types
      choices: newType !== 'text' ? (component.choices || []) : undefined,
    };
    onUpdate(updatedComponent);
  };

  const handleVariableNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newName = e.target.value;
    onUpdate({ ...component, variableName: newName });
  };

  const handleLabelChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newLabel = e.target.value;
    onUpdate({ ...component, label: newLabel });
  };

  const handleAddChoice = () => {
    const choices = component.choices || [];
    const newChoice: Choice = {
      id: `choice-${Date.now()}`,
      label: `Option ${choices.length + 1}`,
      value: `option_${choices.length + 1}`,
    };
    onUpdate({ ...component, choices: [...choices, newChoice] });
  };

  const handleRemoveChoice = (choiceId: string) => {
    const updatedChoices = (component.choices || []).filter((c) => c.id !== choiceId);
    onUpdate({ ...component, choices: updatedChoices });
  };

  const handleChoiceLabelChange = (choiceId: string, newLabel: string) => {
    const updatedChoices = (component.choices || []).map((c) =>
      c.id === choiceId ? { ...c, label: newLabel, value: newLabel.toLowerCase().replace(/\s+/g, '_') } : c
    );
    onUpdate({ ...component, choices: updatedChoices });
  };

  const isVariableNameDuplicate = existingVariableNames.filter(
    (name) => name === component.variableName
  ).length > 1;

  const getTypeLabel = (type: ComponentType): string => {
    const typeLabels: Record<ComponentType, string> = {
      text: 'Text Input',
      radio: 'Radio Buttons',
      checkbox: 'Checkboxes',
      select: 'Dropdown',
    };
    return typeLabels[type];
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
            <div className="text-xs text-gray-700 bg-transparent">
              <span className="font-semibold bg-transparent">{getTypeLabel(component.type)}</span>
              {' · '}
              <span className="font-mono text-blue-600 bg-transparent">{component.variableName}</span>
              {component.label && (
                <>
                  {' · '}
                  <span className="text-gray-600 bg-transparent truncate">{component.label}</span>
                </>
              )}
            </div>
          </div>
          
          <button
            onClick={onRemove}
            className="p-1 text-red-600 hover:bg-red-100 rounded bg-transparent flex-shrink-0"
            title="Remove component"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // Expanded view
  return (
    <div className="p-3 border border-gray-300 rounded bg-gray-50 space-y-3">
      <div className="flex items-center justify-between bg-transparent">
        <div className="flex items-center gap-2 bg-transparent">
          <button
            onClick={onToggleExpand}
            className="p-1 hover:bg-gray-200 rounded bg-transparent"
            title="Collapse"
          >
            <ChevronDown className="w-4 h-4 text-gray-700" />
          </button>
          <span className="text-xs font-semibold text-gray-700 bg-transparent">
            Component
          </span>
        </div>
        <button
          onClick={onRemove}
          className="p-1 text-red-600 hover:bg-red-50 rounded bg-transparent"
          title="Remove component"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="bg-transparent">
        <Select
          label="Type"
          value={component.type}
          onChange={handleTypeChange}
          options={[
            { value: 'text', label: 'Text Input' },
            { value: 'radio', label: 'Radio Buttons' },
            { value: 'checkbox', label: 'Checkboxes' },
            { value: 'select', label: 'Dropdown' },
          ]}
        />
      </div>

      <div className="bg-transparent">
        <Input
          label="Variable Name"
          value={component.variableName}
          onChange={handleVariableNameChange}
          placeholder="e.g., userName, favoriteColor"
        />
        {isVariableNameDuplicate && (
          <p className="text-xs text-red-600 mt-1 bg-transparent">
            ⚠️ Duplicate variable name
          </p>
        )}
      </div>

      <div className="bg-transparent">
        <Input
          label="Label/Question"
          value={component.label}
          onChange={handleLabelChange}
          placeholder="What question should be asked?"
        />
      </div>

      {/* Choices section for non-text types */}
      {component.type !== 'text' && (
        <div className="bg-transparent">
          <label className="block text-xs font-medium text-gray-700 mb-2 bg-transparent">
            Choices
          </label>
          <div className="space-y-2 bg-transparent">
            {(component.choices || []).map((choice, index) => (
              <div key={choice.id} className="flex items-center gap-2 bg-transparent">
                <input
                  type="text"
                  value={choice.label}
                  onChange={(e) => handleChoiceLabelChange(choice.id, e.target.value)}
                  placeholder={`Option ${index + 1}`}
                  className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-gray-900"
                />
                <button
                  onClick={() => handleRemoveChoice(choice.id)}
                  className="p-1 text-red-600 hover:bg-red-50 rounded bg-transparent"
                  title="Remove choice"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            <button
              onClick={handleAddChoice}
              className="w-full px-2 py-1 text-xs text-blue-600 border border-blue-300 rounded hover:bg-blue-50 transition-colors flex items-center justify-center gap-1 bg-white"
            >
              <Plus className="w-3 h-3" />
              Add Choice
            </button>
          </div>
        </div>
      )}
    </div>
  );
};


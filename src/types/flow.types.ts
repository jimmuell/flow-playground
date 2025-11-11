import { Node, Edge } from '@xyflow/react';

export type NodeType = 'start' | 'process' | 'decision' | 'end';

export type ViewMode = 'edit' | 'preview';

export type InputType = 'text' | 'radio' | 'checkbox' | 'select';

export type ComponentType = 'text' | 'radio' | 'checkbox' | 'select';

export interface Choice {
  id: string;
  label: string;
  value: string;
  targetNodeId?: string; // The node to navigate to when this choice is selected
}

// New component type for individual inputs within a node
export interface NodeComponent {
  id: string;
  type: ComponentType;
  variableName: string; // e.g., "userName", "favoriteColor" 
  label: string; // The question/prompt for this component
  choices?: Choice[]; // For radio, checkbox, select types
}

// Conditional expression for branching
export interface Condition {
  id: string;
  variableName: string; // References a component's variableName
  operator: '=' | '!=' | 'contains' | 'in';
  value: string | string[]; // string for =, !=, contains; array for 'in'
}

// Conditional branch with multiple conditions
export interface ConditionalBranch {
  id: string;
  targetNodeId: string;
  conditions: Condition[];
  logic: 'AND' | 'OR'; // How to combine conditions
}

export interface CustomNodeData {
  label: string;
  type: NodeType;
  // Question/prompt to display in preview mode
  question?: string;
  // Input type for process/decision nodes (LEGACY - use components instead)
  inputType?: InputType;
  // Choices for decision nodes (LEGACY - use components instead)
  choices?: Choice[];
  // Labels for outgoing edges
  edgeLabels?: {
    [edgeId: string]: string;
  };
  // For decision nodes - conditions for each output edge (deprecated, use edgeLabels)
  conditions?: {
    [edgeId: string]: string;
  };
  // For preview mode - store user input (LEGACY)
  userInput?: string;
  // NEW: Multiple components per node
  components?: NodeComponent[];
  // NEW: Conditional branches for routing
  conditionalBranches?: ConditionalBranch[];
}

export type FlowNode = Node<CustomNodeData>;

export type HandlePosition = 'top-bottom' | 'left-right' | 'all';

export interface FlowState {
  nodes: FlowNode[];
  edges: Edge[];
  selectedNodeId: string | null;
  viewMode: ViewMode;
  currentPreviewNodeId: string | null; // For preview mode navigation
  activeFlowId: string | null; // ID of the currently loaded/saved flow
  activeFlowName: string | null; // Name of the currently loaded/saved flow
  activeFlowFolder: string | null; // Folder ID of the currently loaded/saved flow
  handlePosition: HandlePosition; // Handle position setting for nodes
  animateEdges: boolean; // Whether edges should be animated
}

export interface FlowActions {
  setNodes: (nodes: FlowNode[]) => void;
  setEdges: (edges: Edge[]) => void;
  addNode: (position: { x: number; y: number }) => void;
  updateNode: (id: string, data: Partial<CustomNodeData>) => void;
  deleteNode: (id: string) => void;
  setSelectedNodeId: (id: string | null) => void;
  setViewMode: (mode: ViewMode) => void;
  setCurrentPreviewNodeId: (id: string | null) => void;
  setActiveFlow: (id: string | null, name: string | null, folderId: string | null) => void;
  setHandlePosition: (position: HandlePosition) => void;
  setAnimateEdges: (animate: boolean) => void;
  clearFlow: () => void;
  saveToLocalStorage: () => void;
  loadFromLocalStorage: () => void;
}

export type FlowStore = FlowState & FlowActions;


# React Flow Playground

A powerful and intuitive flow diagram builder with conditional branching and interactive preview mode.

## Features

- **Visual Flow Builder**: Drag-and-drop interface for creating flow diagrams
- **Node Types**: 
  - Start nodes (entry points)
  - Process nodes (actions/steps)
  - Decision nodes (conditional branching)
  - End nodes (completion points)
- **Interactive Preview Mode**: Walk through your flow like a multi-step form
- **Conditional Branching**: Decision nodes support multiple output paths
- **Auto-Save**: Flows are automatically saved to localStorage
- **Node Inspector**: Edit node properties in real-time
- **Minimap & Controls**: Navigate large flows easily

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Build for Production

```bash
npm run build
```

## Usage

### Creating a Flow

1. **Add Nodes**: 
   - Click "Add new node" button in the sidebar
   - Or right-click on the canvas to add a node at that position

2. **Connect Nodes**: 
   - Drag from one node's handle to another node's handle
   - Decision nodes have multiple handles for branching

3. **Edit Nodes**: 
   - Click on a node to select it
   - Use the Node Inspector panel to change label and type
   - Delete nodes using the delete button in the inspector

### Preview Mode

1. Click "Preview Mode" in the sidebar
2. Navigate through your flow step-by-step
3. For decision nodes, choose which path to take
4. See your progress and path taken
5. Click "Edit Mode" to return to editing

### Tips

- **Start Node**: Always begin your flow with a Start node
- **End Node**: Mark completion points with End nodes
- **Decision Nodes**: Use for conditional branching (Yes/No, multiple choices)
- **Process Nodes**: Regular steps in your flow
- **Auto-Save**: Your flow is automatically saved to browser localStorage

## Tech Stack

- **React 18**: UI framework
- **TypeScript**: Type safety
- **Vite**: Build tool and dev server
- **React Flow (@xyflow/react)**: Flow diagram engine
- **Tailwind CSS**: Styling
- **Lucide React**: Icons

## Project Structure

```
src/
├── components/
│   ├── ui/              # Reusable UI components
│   │   ├── Button.tsx
│   │   ├── Input.tsx
│   │   └── Select.tsx
│   ├── flow/            # Flow-related components
│   │   ├── FlowCanvas.tsx
│   │   ├── CustomNode.tsx
│   │   ├── Sidebar.tsx
│   │   └── NodeInspector.tsx
│   └── preview/         # Preview mode
│       └── PreviewMode.tsx
├── hooks/
│   └── useFlowStore.tsx # State management
├── types/
│   └── flow.types.ts    # TypeScript types
├── App.tsx
├── main.tsx
└── index.css
```

## License

MIT


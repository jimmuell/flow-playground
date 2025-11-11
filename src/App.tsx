import React from 'react';
import { FlowProvider, useFlowStore } from './hooks/useFlowStore';
import { ToastProvider } from './components/ui/Toast';
import { Sidebar } from './components/flow/Sidebar';
import { FlowCanvas } from './components/flow/FlowCanvas';
import { NodeInspector } from './components/flow/NodeInspector';
import { PreviewMode } from './components/preview/PreviewMode';

const AppContent: React.FC = () => {
  const { viewMode } = useFlowStore();

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-gray-100">
      {viewMode === 'edit' ? (
        <>
          {/* Sidebar */}
          <Sidebar />

          {/* Main Canvas */}
          <div className="flex-1 relative">
            <FlowCanvas />
          </div>

          {/* Node Inspector */}
          <NodeInspector />
        </>
      ) : (
        <>
          {/* Preview Mode - Full Screen */}
          <div className="flex-1 relative">
            <PreviewMode />
          </div>
        </>
      )}
    </div>
  );
};

function App() {
  return (
    <ToastProvider>
      <FlowProvider>
        <AppContent />
      </FlowProvider>
    </ToastProvider>
  );
}

export default App;


import React, { useState, useRef } from 'react';
import { 
  Share2, 
  Save, 
  FolderOpen,
  Network,
  MessageSquare,
  Plus,
  Eye,
  Edit,
  Trash2,
  Upload
} from 'lucide-react';
import { Button } from '../ui/Button';
import { Select } from '../ui/Select';
import { Dialog } from '../ui/Dialog';
import { FlowLibrary } from './FlowLibrary';
import { useFlowStore } from '../../hooks/useFlowStore';
import { useToast } from '../ui/Toast';
import { SavedFlow } from '../../hooks/useFlowLibrary';

type SidebarTab = 'nodes' | 'save' | 'share' | 'feedback';

export const Sidebar: React.FC = () => {
  const { 
    nodes, 
    edges, 
    setNodes, 
    setEdges, 
    addNode, 
    viewMode, 
    setViewMode, 
    clearFlow,
    activeFlowId,
    activeFlowName,
    activeFlowFolder,
    setActiveFlow,
    handlePosition,
    setHandlePosition,
    animateEdges,
    setAnimateEdges
  } = useFlowStore();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<SidebarTab>('nodes');
  const [showLibrary, setShowLibrary] = useState(false);
  const [showClearDialog, setShowClearDialog] = useState(false);
  const [saveMode, setSaveMode] = useState<'save' | 'browse'>('save');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportJSON = () => {
    const data = {
      nodes,
      edges,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `flow-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Flow exported as JSON', 'success');
  };

  const handleImportJSON = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result as string;
        const data = JSON.parse(content);
        
        if (data.nodes && data.edges) {
          setNodes(data.nodes);
          setEdges(data.edges);
          showToast('Flow imported successfully', 'success');
        } else {
          showToast('Invalid JSON format', 'error');
        }
      } catch (error) {
        showToast('Failed to import JSON file', 'error');
        console.error('Import error:', error);
      }
    };
    reader.readAsText(file);
    
    // Reset the input so the same file can be selected again
    if (event.target) {
      event.target.value = '';
    }
  };

  const handleLoadFlowFromLibrary = (flow: SavedFlow) => {
    setNodes(flow.nodes);
    setEdges(flow.edges);
    setActiveFlow(flow.id, flow.name, flow.folderId);
    showToast(`Loaded "${flow.name}" successfully`, 'success');
  };

  const handleSaveFlow = () => {
    setSaveMode('save');
    setShowLibrary(true);
  };

  const handleBrowseLibrary = () => {
    setSaveMode('browse');
    setShowLibrary(true);
  };

  const handleAddNode = () => {
    addNode({ x: 250, y: 150 });
    showToast('Node added successfully', 'success');
  };

  const toggleViewMode = () => {
    const newMode = viewMode === 'edit' ? 'preview' : 'edit';
    setViewMode(newMode);
    showToast(
      newMode === 'preview' ? 'Switched to Preview Mode' : 'Switched to Edit Mode',
      'info'
    );
  };

  const handleClearFlow = () => {
    setShowClearDialog(true);
  };

  const confirmClearFlow = () => {
    clearFlow();
    setShowClearDialog(false);
    showToast('Flow cleared successfully', 'success');
  };

  const tabs = [
    { id: 'nodes' as SidebarTab, icon: Network, label: 'Nodes & Edges' },
    { id: 'save' as SidebarTab, icon: Save, label: 'Save & Load' },
    { id: 'share' as SidebarTab, icon: Share2, label: 'Share & Export' },
    { id: 'feedback' as SidebarTab, icon: MessageSquare, label: 'Feedback' },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'nodes':
        return (
          <div className="bg-white">
            {/* OPTIONS Section */}
            <div className="p-4 border-b border-gray-200 bg-white">
              <h2 className="text-xs font-semibold text-gray-500 mb-3 bg-white uppercase tracking-wide">
                OPTIONS
              </h2>
              
              <div className="space-y-3">
                <Select
                  label="Handle Positions"
                  value={handlePosition}
                  onChange={(e) => setHandlePosition(e.target.value as any)}
                  options={[
                    { value: 'top-bottom', label: 'top-bottom' },
                    { value: 'left-right', label: 'left-right' },
                    { value: 'all', label: 'all' },
                  ]}
                />

                <div className="flex items-center justify-between bg-white">
                  <label className="text-sm font-medium text-gray-700 bg-white">
                    Animate Edges
                  </label>
                  <input
                    type="checkbox"
                    checked={animateEdges}
                    onChange={(e) => setAnimateEdges(e.target.checked)}
                    className="w-5 h-5 text-pink-600 border-gray-300 rounded focus:ring-pink-500 bg-white"
                  />
                </div>
              </div>
            </div>

            {/* NODES & EDGES Section */}
            <div className="p-4 border-b border-gray-200 bg-white">
              <h2 className="text-xs font-semibold text-gray-500 mb-3 bg-white uppercase tracking-wide">
                NODES & EDGES
              </h2>

              <button
                onClick={handleAddNode}
                className="w-full px-4 py-2 text-sm text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 flex items-center justify-center gap-2 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Add new node
              </button>
            </div>

            {/* NODE INSPECTOR Section */}
            <div className="p-4 bg-white">
              <h2 className="text-xs font-semibold text-gray-500 mb-2 bg-white uppercase tracking-wide">
                NODE INSPECTOR
              </h2>
              <p className="text-sm text-gray-500 bg-white">
                Select nodes to change their properties
              </p>
            </div>
          </div>
        );

      case 'feedback':
        return (
          <div className="p-4 bg-white">
            <p className="text-sm text-gray-600 bg-white mb-4">
              Thanks for testing the React Flow playground.
              <br /><br />
              Whether you encountered issues, have feature suggestions, or just want to tell us what you're building with React Flow, we'd love to hear from you.
            </p>
            <Button 
              variant="primary" 
              className="w-full"
              onClick={() => window.open('https://github.com/xyflow/xyflow/discussions', '_blank')}
            >
              Open Feedback Form
            </Button>
          </div>
        );

      case 'share':
        return (
          <div className="p-4 bg-white space-y-6">
            {/* SHARE Section */}
            <div>
              <h2 className="text-xs font-semibold text-gray-500 mb-3 bg-white uppercase tracking-wide">
                SHARE
              </h2>
              <Button 
                variant="primary" 
                className="w-full"
                onClick={() => showToast('Shareable link feature coming soon!', 'info')}
              >
                Create Shareable Link
              </Button>
              <p className="text-xs text-gray-500 bg-white mt-2">
                Changes require generating a new link
              </p>
            </div>

            {/* EXPORT Section */}
            <div>
              <h2 className="text-xs font-semibold text-gray-500 mb-3 bg-white uppercase tracking-wide">
                EXPORT
              </h2>
              <div className="space-y-2">
                <Button 
                  variant="secondary" 
                  className="w-full"
                  onClick={handleExportJSON}
                >
                  Download as JSON
                </Button>
                <Button 
                  variant="secondary" 
                  className="w-full"
                  onClick={() => showToast('PNG export coming soon!', 'info')}
                >
                  Download as PNG
                </Button>
                <Button 
                  variant="secondary" 
                  className="w-full"
                  onClick={() => showToast('SVG export coming soon!', 'info')}
                >
                  Download as SVG
                </Button>
              </div>
            </div>

            {/* OPEN IN Section */}
            <div>
              <h2 className="text-xs font-semibold text-gray-500 mb-3 bg-white uppercase tracking-wide">
                OPEN IN
              </h2>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm text-gray-600 bg-white">
                  <input type="checkbox" className="w-4 h-4 rounded border-gray-300 bg-white" disabled />
                  CodeSandbox
                </label>
                <label className="flex items-center gap-2 text-sm text-gray-600 bg-white">
                  <input type="checkbox" className="w-4 h-4 rounded border-gray-300 bg-white" disabled />
                  Stackblitz
                </label>
              </div>
              <p className="text-sm text-gray-500 bg-white mt-3">
                Coming soon...
              </p>
            </div>
          </div>
        );

      case 'save':
        return (
          <div className="p-4 bg-white space-y-6">
            {/* SAVE Section */}
            <div>
              <h2 className="text-xs font-semibold text-gray-500 mb-3 bg-white uppercase tracking-wide">
                SAVE
              </h2>
              <Button 
                variant="primary" 
                className="w-full flex items-center justify-center gap-2"
                onClick={handleSaveFlow}
              >
                <Save className="w-4 h-4" />
                {activeFlowName ? `Save "${activeFlowName}"` : 'Save Flow'}
              </Button>
              <p className="text-xs text-gray-500 bg-white mt-2">
                {activeFlowName 
                  ? 'Save changes to the current flow' 
                  : 'Save your current flow to the library'}
              </p>
            </div>

            {/* FLOW LIBRARY Section */}
            <div>
            <h2 className="text-xs font-semibold text-gray-500 mb-3 bg-white uppercase tracking-wide">
                FLOW LIBRARY
            </h2>
              <Button 
                variant="secondary" 
                className="w-full flex items-center justify-center gap-2"
                onClick={handleBrowseLibrary}
              >
                <FolderOpen className="w-4 h-4" />
                Open Flow Library
              </Button>
              <p className="text-xs text-gray-500 bg-white mt-2">
                Browse and manage saved flows
              </p>
            </div>

            {/* IMPORT/EXPORT Section */}
            <div>
              <h2 className="text-xs font-semibold text-gray-500 mb-3 bg-white uppercase tracking-wide">
                IMPORT / EXPORT
              </h2>
              <div className="space-y-2">
                <Button 
                  variant="secondary" 
                  className="w-full flex items-center justify-center gap-2"
                  onClick={handleImportJSON}
                >
                  <Upload className="w-4 h-4" />
                  Import JSON
                </Button>
                <Button 
                  variant="secondary" 
                  className="w-full"
                  onClick={handleExportJSON}
                >
                  Export as JSON
                </Button>
              </div>
              <p className="text-xs text-gray-500 bg-white mt-3">
                Import or export your flow as a JSON file for backup or sharing.
              </p>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <>
      {/* Hidden file input for JSON import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      <FlowLibrary
        isOpen={showLibrary}
        onClose={() => setShowLibrary(false)}
        onLoadFlow={handleLoadFlowFromLibrary}
        onSaveFlow={(flowId, flowName, folderId) => {
          setActiveFlow(flowId, flowName, folderId);
          showToast(`Saved "${flowName}" successfully`, 'success');
        }}
        currentNodes={nodes}
        currentEdges={edges}
        activeFlowId={activeFlowId}
        activeFlowName={activeFlowName}
        activeFlowFolder={activeFlowFolder}
        mode={saveMode}
      />
      
      <div className="flex h-full w-80 bg-white border-r border-gray-200">
      {/* Icon Tabs */}
      <div className="w-14 bg-gray-50 border-r border-gray-200 flex flex-col items-center py-4 gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-600 hover:bg-gray-200 bg-gray-50'
              }`}
              title={tab.label}
            >
              <Icon className="w-5 h-5" />
            </button>
          );
        })}
      </div>

      {/* Content Panel */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200 bg-white">
          <h1 className="text-lg font-semibold text-gray-900 bg-white">
            {tabs.find((tab) => tab.id === activeTab)?.label}
          </h1>
        </div>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto bg-white">
          {renderTabContent()}
        </div>

        {/* Bottom Actions */}
        <div className="p-4 bg-white border-t border-gray-200 space-y-2">
          <Button
            onClick={toggleViewMode}
            variant={viewMode === 'edit' ? 'primary' : 'secondary'}
            className="w-full flex items-center justify-center gap-2"
          >
            {viewMode === 'edit' ? (
              <>
                <Eye className="w-4 h-4" />
                Preview
              </>
            ) : (
              <>
                <Edit className="w-4 h-4" />
                Edit Mode
              </>
            )}
          </Button>

          <Button
            onClick={handleClearFlow}
            variant="danger"
            className="w-full flex items-center justify-center gap-2"
          >
            <Trash2 className="w-4 h-4" />
            Clear All
          </Button>
        </div>
      </div>
    </div>

    {/* Clear Flow Dialog */}
    <Dialog
      isOpen={showClearDialog}
      onClose={() => setShowClearDialog(false)}
      onConfirm={confirmClearFlow}
      title="Clear All"
      message="Are you sure you want to clear the entire flow? This action cannot be undone."
      confirmText="Clear All"
      cancelText="Cancel"
      variant="danger"
    />
    </>
  );
};


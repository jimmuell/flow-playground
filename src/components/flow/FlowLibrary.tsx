import React, { useState, useEffect } from 'react';
import { Folder, FolderPlus, Trash2, Edit2, File, X, ChevronRight, ChevronDown } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { useFlowLibrary, SavedFlow } from '../../hooks/useFlowLibrary';
import { useToast } from '../ui/Toast';

interface FlowLibraryProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadFlow: (flow: SavedFlow) => void;
  onSaveFlow: (flowId: string, flowName: string, folderId: string) => void;
  currentNodes: any[];
  currentEdges: any[];
  activeFlowId: string | null;
  activeFlowName: string | null;
  activeFlowFolder: string | null;
  mode: 'save' | 'browse';
}

export const FlowLibrary: React.FC<FlowLibraryProps> = ({
  isOpen,
  onClose,
  onLoadFlow,
  onSaveFlow,
  currentNodes,
  currentEdges,
  activeFlowId,
  activeFlowName,
  activeFlowFolder,
  mode,
}) => {
  const {
    folders,
    flows,
    createFolder,
    deleteFolder,
    renameFolder,
    saveFlow,
    deleteFlow,
    getFlowsByFolder,
  } = useFlowLibrary();
  const { showToast } = useToast();

  const [newFolderName, setNewFolderName] = useState('');
  const [showNewFolderInput, setShowNewFolderInput] = useState(false);
  const [editingFolderId, setEditingFolderId] = useState<string | null>(null);
  const [editingFolderName, setEditingFolderName] = useState('');
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set(['default']));
  const [saveFlowName, setSaveFlowName] = useState('');
  const [selectedFolderId, setSelectedFolderId] = useState('default');
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [hasHandledOpen, setHasHandledOpen] = useState(false);

  // Handle quick save when opening in save mode with an active flow
  useEffect(() => {
    if (!isOpen) {
      setHasHandledOpen(false);
      setShowSaveDialog(false);
      setSaveFlowName('');
      return;
    }

    if (hasHandledOpen) return;

    if (mode === 'save' && activeFlowId && activeFlowName && activeFlowFolder) {
      // Quick save to existing flow - do it immediately
      const flowId = saveFlow(activeFlowName, activeFlowFolder, currentNodes, currentEdges, activeFlowId);
      onSaveFlow(flowId, activeFlowName, activeFlowFolder);
      setHasHandledOpen(true);
      // Close immediately without showing modal
      setTimeout(() => onClose(), 0);
    } else if (mode === 'save' && !activeFlowId) {
      // Show save dialog for new flow
      setShowSaveDialog(true);
      setSelectedFolderId(activeFlowFolder || 'default');
      setSaveFlowName('');
      setHasHandledOpen(true);
    } else if (mode === 'browse') {
      // Just browsing, no automatic save
      setShowSaveDialog(false);
      setHasHandledOpen(true);
    }
  }, [isOpen, mode, activeFlowId, activeFlowName, activeFlowFolder, hasHandledOpen, saveFlow, currentNodes, currentEdges, onSaveFlow, onClose]);

  // Don't render modal at all when doing a quick save
  if (!isOpen) return null;
  if (mode === 'save' && activeFlowId && activeFlowName && activeFlowFolder && !hasHandledOpen) {
    return null; // Quick save in progress, don't show modal
  }

  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      createFolder(newFolderName.trim());
      setNewFolderName('');
      setShowNewFolderInput(false);
      showToast('Folder created successfully', 'success');
    }
  };

  const handleDeleteFolder = (folderId: string) => {
    if (folderId === 'default') {
      showToast('Cannot delete the default folder', 'error');
      return;
    }
    const folderFlows = getFlowsByFolder(folderId);
    if (folderFlows.length > 0) {
      showToast(`Cannot delete folder with ${folderFlows.length} flow(s)`, 'error');
      return;
    }
    deleteFolder(folderId);
    showToast('Folder deleted successfully', 'success');
  };

  const handleRenameFolder = (folderId: string) => {
    if (editingFolderName.trim()) {
      renameFolder(folderId, editingFolderName.trim());
      setEditingFolderId(null);
      setEditingFolderName('');
      showToast('Folder renamed successfully', 'success');
    }
  };

  const handleDeleteFlow = (flowId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deleteFlow(flowId);
    showToast('Flow deleted successfully', 'success');
  };

  const handleSaveCurrentFlow = () => {
    if (saveFlowName.trim()) {
      const flowId = saveFlow(saveFlowName.trim(), selectedFolderId, currentNodes, currentEdges);
      onSaveFlow(flowId, saveFlowName.trim(), selectedFolderId);
      setSaveFlowName('');
      setShowSaveDialog(false);
      onClose();
    }
  };

  const toggleFolder = (folderId: string) => {
    const newExpanded = new Set(expandedFolders);
    if (newExpanded.has(folderId)) {
      newExpanded.delete(folderId);
    } else {
      newExpanded.add(folderId);
    }
    setExpandedFolders(newExpanded);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
          <h2 className="text-xl font-semibold text-gray-900 bg-white">Flow Library</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 bg-white"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 bg-white">
          {/* Save Current Flow - Only show in browse mode or when saving new flow */}
          {mode === 'browse' && !showSaveDialog ? (
            <div className="mb-4">
              <Button
                variant="primary"
                className="w-full"
                onClick={() => setShowSaveDialog(true)}
              >
                Save Current Flow
              </Button>
            </div>
          ) : showSaveDialog && !(mode === 'save' && activeFlowId) ? (
            <div className="mb-4 p-4 border border-blue-200 rounded-lg bg-blue-50">
              <h3 className="text-sm font-semibold text-gray-900 mb-3 bg-blue-50">
                Save Current Flow
              </h3>
              <Input
                placeholder="Flow name"
                value={saveFlowName}
                onChange={(e) => setSaveFlowName(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') handleSaveCurrentFlow();
                }}
                className="mb-2"
                autoFocus
              />
              <select
                value={selectedFolderId}
                onChange={(e) => setSelectedFolderId(e.target.value)}
                className="w-full mb-3 px-3 py-2 border border-gray-300 rounded-md bg-white text-gray-900"
              >
                {folders.map((folder) => (
                  <option key={folder.id} value={folder.id}>
                    {folder.name}
                  </option>
                ))}
              </select>
              <div className="flex gap-2">
                <Button
                  variant="primary"
                  className="flex-1"
                  onClick={handleSaveCurrentFlow}
                >
                  Save
                </Button>
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => {
                    setShowSaveDialog(false);
                    setSaveFlowName('');
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          ) : null}

          {/* New Folder Input */}
          {showNewFolderInput && (
            <div className="mb-4 p-3 border border-gray-200 rounded-lg bg-gray-50">
              <Input
                placeholder="Folder name"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') handleCreateFolder();
                }}
                className="mb-2"
              />
              <div className="flex gap-2">
                <Button
                  variant="primary"
                  className="flex-1"
                  onClick={handleCreateFolder}
                >
                  Create
                </Button>
                <Button
                  variant="secondary"
                  className="flex-1"
                  onClick={() => {
                    setShowNewFolderInput(false);
                    setNewFolderName('');
                  }}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}

          {/* Create Folder Button */}
          {!showNewFolderInput && (
            <button
              onClick={() => setShowNewFolderInput(true)}
              className="mb-4 w-full px-4 py-2 text-sm text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 flex items-center justify-center gap-2 transition-colors"
            >
              <FolderPlus className="w-4 h-4" />
              New Folder
            </button>
          )}

          {/* Folders and Flows */}
          <div className="space-y-2">
            {folders.map((folder) => {
              const folderFlows = getFlowsByFolder(folder.id);
              const isExpanded = expandedFolders.has(folder.id);
              const isEditing = editingFolderId === folder.id;

              return (
                <div key={folder.id} className="border border-gray-200 rounded-lg bg-white">
                  {/* Folder Header */}
                  <div className="flex items-center justify-between p-3 bg-gray-50">
                    <div className="flex items-center gap-2 flex-1">
                      <button
                        onClick={() => toggleFolder(folder.id)}
                        className="text-gray-600 hover:text-gray-900 bg-gray-50"
                      >
                        {isExpanded ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>
                      <Folder className="w-4 h-4 text-blue-600" />
                      {isEditing ? (
                        <input
                          type="text"
                          value={editingFolderName}
                          onChange={(e) => setEditingFolderName(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') handleRenameFolder(folder.id);
                          }}
                          onBlur={() => handleRenameFolder(folder.id)}
                          className="flex-1 px-2 py-1 text-sm border border-gray-300 rounded bg-white text-gray-900"
                          autoFocus
                        />
                      ) : (
                        <span className="text-sm font-medium text-gray-900 bg-gray-50">
                          {folder.name}
                        </span>
                      )}
                      <span className="text-xs text-gray-500 bg-gray-50">
                        ({folderFlows.length})
                      </span>
                    </div>
                    {folder.id !== 'default' && (
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => {
                            setEditingFolderId(folder.id);
                            setEditingFolderName(folder.name);
                          }}
                          className="p-1 text-gray-500 hover:text-blue-600 bg-gray-50"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteFolder(folder.id)}
                          className="p-1 text-gray-500 hover:text-red-600 bg-gray-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Folder Contents */}
                  {isExpanded && (
                    <div className="p-2 space-y-1 bg-white">
                      {folderFlows.length === 0 ? (
                        <p className="text-sm text-gray-500 text-center py-4 bg-white">
                          No flows in this folder
                        </p>
                      ) : (
                        folderFlows.map((flow) => (
                          <div
                            key={flow.id}
                            className="flex items-center justify-between p-2 hover:bg-gray-50 rounded cursor-pointer bg-white group"
                            onClick={() => {
                              onLoadFlow(flow);
                              onClose();
                            }}
                          >
                            <div className="flex items-center gap-2 flex-1">
                              <File className="w-4 h-4 text-gray-500" />
                              <div className="flex-1">
                                <div className="text-sm font-medium text-gray-900 bg-white group-hover:bg-gray-50">
                                  {flow.name}
                                </div>
                                <div className="text-xs text-gray-500 bg-white group-hover:bg-gray-50">
                                  {flow.nodes.length} nodes, {flow.edges.length} edges
                                </div>
                              </div>
                            </div>
                            <button
                              onClick={(e) => handleDeleteFlow(flow.id, e)}
                              className="p-1 text-gray-400 hover:text-red-600 bg-white group-hover:bg-gray-50 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 bg-white">
          <p className="text-xs text-gray-500 bg-white">
            Total: {flows.length} flow(s) in {folders.length} folder(s)
          </p>
        </div>
      </div>
    </div>
  );
};


import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useWorkspacesStore, useBoardsStore, useNotificationsStore } from '../stores/appStore';
import { Button } from '../components/common';

export function DashboardPage() {
  const { workspaces, fetchWorkspaces, isLoading } = useWorkspacesStore();
  const { fetchNotifications } = useNotificationsStore();
  const [showCreateWorkspace, setShowCreateWorkspace] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');

  useEffect(() => {
    fetchWorkspaces();
    fetchNotifications();
  }, []);

  const handleCreateWorkspace = async () => {
    // Would call createWorkspace from store in real app
    setShowCreateWorkspace(false);
    setNewWorkspaceName('');
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <Button onClick={() => setShowCreateWorkspace(true)}>
          <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Workspace
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {isLoading ? (
          <div className="col-span-full flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : workspaces.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-white rounded-lg border border-gray-200">
            <svg className="h-12 w-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No workspaces yet</h3>
            <p className="text-gray-500 mb-4">Create your first workspace to get started</p>
            <Button onClick={() => setShowCreateWorkspace(true)}>
              Create Workspace
            </Button>
          </div>
        ) : (
          workspaces.map((workspace) => (
            <Link
              key={workspace.id}
              to={`/workspace/${workspace.id}`}
              className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md hover:border-primary-300 transition-all"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{workspace.name}</h3>
              {workspace.description && (
                <p className="text-sm text-gray-500 mb-4">{workspace.description}</p>
              )}
              <div className="flex items-center text-sm text-gray-500">
                <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                View Boards
              </div>
            </Link>
          ))
        )}
      </div>

      {showCreateWorkspace && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Create Workspace</h3>
            <input
              type="text"
              value={newWorkspaceName}
              onChange={(e) => setNewWorkspaceName(e.target.value)}
              placeholder="Workspace name"
              className="w-full px-3 py-2 border border-gray-300 rounded-md mb-4 focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <div className="flex justify-end space-x-3">
              <Button variant="secondary" onClick={() => setShowCreateWorkspace(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateWorkspace}>
                Create
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
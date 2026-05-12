import React from 'react';
import { NavLink } from 'react-router-dom';
import { useWorkspacesStore } from '../../stores/appStore';

export function Sidebar() {
  const { workspaces, currentWorkspace } = useWorkspacesStore();

  return (
    <div className="p-4">
      <div className="mb-6">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
          Workspaces
        </h3>
        <NavLink
          to="/workspaces"
          className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-gray-100"
        >
          <svg className="h-5 w-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          All Workspaces
        </NavLink>
      </div>

      <div className="mb-6">
        <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">
          Recent Boards
        </h3>
        {currentWorkspace ? (
          <NavLink
            to={`/workspace/${currentWorkspace.id}`}
            className="block px-3 py-2 text-sm text-gray-700 rounded-md hover:bg-gray-100"
          >
            {currentWorkspace.name}
          </NavLink>
        ) : (
          <p className="px-3 py-2 text-sm text-gray-500">No recent boards</p>
        )}
      </div>

      <div>
        <button className="flex items-center w-full px-3 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-gray-100">
          <svg className="h-5 w-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Create Board
        </button>
      </div>
    </div>
  );
}
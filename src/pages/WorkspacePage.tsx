import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useWorkspacesStore, useBoardsStore } from '../stores/appStore';
import { Button } from '../components/common';

export function WorkspacePage() {
  const { id } = useParams<{ id: string }>();
  const { currentWorkspace, isLoading: wsLoading } = useWorkspacesStore();
  const { boards, fetchBoards, isLoading: boardsLoading } = useBoardsStore();

  useEffect(() => {
    if (id) {
      fetchBoards(id);
    }
  }, [id]);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{currentWorkspace?.name || 'Workspace'}</h1>
          {currentWorkspace?.description && (
            <p className="text-gray-500 mt-1">{currentWorkspace.description}</p>
          )}
        </div>
        <Button>
          <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          New Board
        </Button>
      </div>

      {boardsLoading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
        </div>
      ) : boards.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
          <svg className="h-12 w-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No boards yet</h3>
          <p className="text-gray-500 mb-4">Create your first board to organize tasks</p>
          <Button>Create Board</Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {boards.map((board) => (
            <Link
              key={board.id}
              to={`/board/${board.id}`}
              className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-md hover:border-primary-300 transition-all"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-2">{board.name}</h3>
              {board.description && (
                <p className="text-sm text-gray-500 mb-4">{board.description}</p>
              )}
              <div className="flex items-center text-sm text-gray-500">
                <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                Open Board
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
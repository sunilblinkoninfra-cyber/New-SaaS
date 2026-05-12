import { useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useBoardsStore, useListsStore, useTasksStore } from '../stores/appStore';
import { BoardView } from '../components/board/BoardView';

export function BoardPage() {
  const { id } = useParams<{ id: string }>();
  const { currentBoard } = useBoardsStore();
  const { lists, fetchLists } = useListsStore();
  const { tasks, fetchTasks } = useTasksStore();

  useEffect(() => {
    if (id) {
      fetchLists(id);
    }
  }, [id]);

  // Fetch tasks for all lists
  useEffect(() => {
    lists.forEach(list => {
      fetchTasks(list.id);
    });
  }, [lists]);

  const handleCreateTask = (listId: string) => {
    // Would open modal to create task
  };

  const handleCreateList = () => {
    // Would open modal to create list
  };

  return (
    <div className="h-[calc(100vh-8rem)]">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center">
          <Link to="/dashboard" className="text-gray-500 hover:text-gray-700 mr-2">
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">{currentBoard?.name || 'Board'}</h1>
        </div>
      </div>

      {lists.length === 0 ? (
        <div className="flex items-center justify-center h-64 bg-white rounded-lg border border-gray-200">
          <div className="text-center">
            <svg className="h-12 w-12 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No lists yet</h3>
            <p className="text-gray-500 mb-4">Create your first list to organize tasks</p>
          </div>
        </div>
      ) : (
        <BoardView
          lists={lists}
          tasks={tasks}
          onCreateTask={handleCreateTask}
          onCreateList={handleCreateList}
        />
      )}
    </div>
  );
}
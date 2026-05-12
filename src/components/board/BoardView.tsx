import React from 'react';
import type { List as ListType, Task as TaskType } from '../../types';
import { TaskCard } from '../task/TaskCard';

interface BoardViewProps {
  lists: ListType[];
  tasks: Map<string, TaskType[]>;
  onCreateTask: (listId: string) => void;
  onCreateList: () => void;
}

export function BoardView({ lists, tasks, onCreateTask, onCreateList }: BoardViewProps) {
  return (
    <div className="flex h-full overflow-x-auto gap-4 pb-4">
      {lists.map((list) => (
        <div key={list.id} className="flex-shrink-0 w-72">
          <div className="bg-gray-100 rounded-lg p-3">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900">{list.name}</h3>
              <span className="text-xs text-gray-500">{tasks.get(list.id)?.length || 0}</span>
            </div>
            <div className="space-y-2 min-h-[100px]">
              {tasks.get(list.id)?.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
            <button
              onClick={() => onCreateTask(list.id)}
              className="w-full mt-2 flex items-center justify-center px-3 py-2 text-sm text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded-md transition-colors"
            >
              <svg className="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              Add Task
            </button>
          </div>
        </div>
      ))}
      <button
        onClick={onCreateList}
        className="flex-shrink-0 w-72 flex items-center justify-center h-12 bg-gray-100 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-200 transition-colors"
      >
        <svg className="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
        </svg>
        Add List
      </button>
    </div>
  );
}
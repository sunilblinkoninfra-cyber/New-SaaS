import type { Task } from '../../types';
import { PriorityBadge } from '../common/Badge';
import { Avatar } from '../common/Avatar';
import { formatRelativeDate, cn } from '../../lib/utils';

interface TaskCardProps {
  task: Task;
  onClick?: () => void;
}

export function TaskCard({ task, onClick }: TaskCardProps) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-white rounded-md shadow-sm border border-gray-200 p-3 cursor-pointer',
        'hover:shadow-md hover:border-primary-300 transition-all'
      )}
    >
      <div className="flex items-start justify-between mb-2">
        <h4 className="text-sm font-medium text-gray-900 line-clamp-2">
          {task.title}
        </h4>
      </div>
      
      {task.description && (
        <p className="text-xs text-gray-500 mb-2 line-clamp-2">
          {task.description}
        </p>
      )}
      
      <div className="flex items-center justify-between mt-3">
        <PriorityBadge priority={task.priority} />
        <div className="flex items-center">
          {task.assignee && (
            <Avatar name={task.assignee.fullName} src={task.assignee.avatarUrl} size="sm" />
          )}
        </div>
      </div>
      
      {task.dueDate && (
        <div className="mt-2 flex items-center text-xs text-gray-500">
          <svg className="h-3 w-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          {formatRelativeDate(task.dueDate)}
        </div>
      )}
    </div>
  );
}
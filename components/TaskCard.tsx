import React from 'react';
import { Trash2, Clock } from 'lucide-react';
import { Task } from '../types';

interface TaskCardProps {
  task: Task;
  onDelete: (id: string) => void;
  onUpdateDuration: (id: string, minutes: number) => void;
}

const TaskCard: React.FC<TaskCardProps> = ({ task, onDelete, onUpdateDuration }) => {
  return (
    <div className="group flex items-center justify-between p-4 bg-white border border-gray-100 rounded-xl shadow-sm transition-all hover:shadow-md">
      <div className="flex items-center gap-3 flex-1">
        <span className="font-medium text-gray-800">
          {task.title}
        </span>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center text-sm text-gray-500 bg-gray-50 px-2 py-1 rounded-md border border-gray-200">
          <Clock size={14} className="mr-1.5 text-gray-400" />
          <input
            type="number"
            min="1"
            max="180"
            value={task.durationMinutes}
            onChange={(e) => onUpdateDuration(task.id, parseInt(e.target.value) || 5)}
            className="w-8 bg-transparent text-right outline-none font-medium text-gray-700"
          />
          <span className="ml-1 text-xs">分</span>
        </div>

        <button
          onClick={() => onDelete(task.id)}
          className="text-gray-400 hover:text-red-500 transition-colors p-2 rounded-full hover:bg-red-50"
          title="删除任务"
        >
          <Trash2 size={18} />
        </button>
      </div>
    </div>
  );
};

export default TaskCard;
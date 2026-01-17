import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Shuffle, Wand2, Loader2, Repeat } from 'lucide-react';
import { Task, AppState } from './types';
import Timer from './components/Timer';
import TaskCard from './components/TaskCard';
import { generateTaskSuggestions } from './services/geminiService';

const App: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('randomfocus-tasks');
    return saved ? JSON.parse(saved) : [];
  });
  
  const [appState, setAppState] = useState<AppState>(AppState.PLANNING);
  const [currentTask, setCurrentTask] = useState<Task | null>(null);
  
  // Input states
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskDuration, setNewTaskDuration] = useState(25);
  
  // AI states
  const [aiPrompt, setAiPrompt] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [showAiModal, setShowAiModal] = useState(false);

  useEffect(() => {
    localStorage.setItem('randomfocus-tasks', JSON.stringify(tasks));
  }, [tasks]);

  const addTask = (title: string, duration: number) => {
    if (!title.trim()) return;
    const task: Task = {
      id: crypto.randomUUID(),
      title,
      durationMinutes: duration,
    };
    setTasks(prev => [...prev, task]);
    setNewTaskTitle('');
  };

  const handleGenerateTasks = async () => {
    if (!aiPrompt.trim()) return;
    setIsGenerating(true);
    const suggestions = await generateTaskSuggestions(aiPrompt);
    
    const newTasks = suggestions.map(s => ({
      id: crypto.randomUUID(),
      title: s.title,
      durationMinutes: s.duration,
    }));

    setTasks(prev => [...prev, ...newTasks]);
    setIsGenerating(false);
    setShowAiModal(false);
    setAiPrompt('');
  };

  const startLoop = useCallback(() => {
    if (tasks.length === 0) {
      alert("请先添加一些任务！");
      return;
    }

    setAppState(AppState.RANDOMIZING);

    // Visual shuffle effect
    let count = 0;
    const maxCount = 15;
    // Faster spin for loop feeling
    const interval = setInterval(() => {
      const randomIndex = Math.floor(Math.random() * tasks.length);
      setCurrentTask(tasks[randomIndex]);
      count++;
      
      if (count >= maxCount) {
        clearInterval(interval);
        setTimeout(() => {
          setAppState(AppState.FOCUSING);
        }, 300);
      }
    }, 80);
  }, [tasks]);

  const handleNextTask = () => {
    // Immediately trigger the randomizer again for the next task
    // keeping the user in the "Loop"
    startLoop();
  };

  const handleExitLoop = () => {
    setAppState(AppState.PLANNING);
    setCurrentTask(null);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Repeat size={18} className="text-white" />
            </div>
            <h1 className="font-bold text-xl tracking-tight text-gray-900">RandomFocus 循环</h1>
          </div>
          <div className="text-sm font-medium text-gray-500">
            任务池: {tasks.length}
          </div>
        </div>
      </header>

      <main className="max-w-xl mx-auto px-4 py-8">
        {/* VIEW: PLANNING */}
        {appState === AppState.PLANNING && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            
            {/* Action Bar */}
            <div className="flex flex-col gap-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="添加循环任务..."
                  className="flex-1 px-4 py-3 rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none transition-all shadow-sm"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addTask(newTaskTitle, newTaskDuration)}
                />
                <div className="relative w-20">
                    <input
                        type="number"
                        title="时长 (分钟)"
                        value={newTaskDuration}
                        onChange={(e) => setNewTaskDuration(parseInt(e.target.value) || 5)}
                        className="w-full h-full text-center rounded-xl border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 outline-none font-medium text-gray-600"
                    />
                    <span className="absolute right-1 bottom-1 text-[10px] text-gray-400">分</span>
                </div>
                <button
                  onClick={() => addTask(newTaskTitle, newTaskDuration)}
                  className="bg-gray-900 text-white p-3 rounded-xl hover:bg-gray-800 transition-colors shadow-sm"
                  title="添加任务"
                >
                  <Plus size={24} />
                </button>
              </div>

              <div className="flex gap-3">
                 <button
                  onClick={() => setShowAiModal(!showAiModal)}
                  className="flex-1 py-3 px-4 bg-indigo-50 text-indigo-700 rounded-xl hover:bg-indigo-100 transition-colors flex items-center justify-center gap-2 font-medium text-sm"
                >
                  <Wand2 size={16} />
                  AI 建议
                </button>
                <button
                  onClick={startLoop}
                  disabled={tasks.length === 0}
                  className={`flex-[2] py-3 px-4 rounded-xl flex items-center justify-center gap-2 font-bold text-white shadow-lg shadow-indigo-200 transition-all ${
                    tasks.length > 0 
                    ? 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:opacity-90 hover:scale-[1.02]' 
                    : 'bg-gray-300 cursor-not-allowed'
                  }`}
                >
                  <Shuffle size={18} />
                  开始随机循环
                </button>
              </div>
            </div>

            {/* AI Modal/Area */}
            {showAiModal && (
              <div className="bg-white p-4 rounded-xl border border-indigo-100 shadow-sm space-y-3">
                 <p className="text-sm text-gray-500">描述你的目标 (例如：“高强度间歇训练” 或 “番茄工作法”)</p>
                 <div className="flex gap-2">
                   <input 
                      className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-indigo-500"
                      value={aiPrompt}
                      onChange={(e) => setAiPrompt(e.target.value)}
                      placeholder="输入主题..."
                   />
                   <button 
                    onClick={handleGenerateTasks}
                    disabled={isGenerating}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50"
                   >
                     {isGenerating ? <Loader2 className="animate-spin" size={16}/> : '生成'}
                   </button>
                 </div>
              </div>
            )}

            {/* Task List */}
            <div className="space-y-3 pb-20">
              {tasks.length === 0 && (
                <div className="text-center py-20 px-6">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 mb-4">
                        <Plus size={32} className="text-gray-400" />
                    </div>
                    <h3 className="text-lg font-medium text-gray-900">任务池为空</h3>
                    <p className="text-gray-500 mt-1">添加任务以构建你的循环系统。</p>
                </div>
              )}
              
              {tasks.map(task => (
                <TaskCard
                  key={task.id}
                  task={task}
                  onDelete={(id) => setTasks(tasks.filter(t => t.id !== id))}
                  onUpdateDuration={(id, min) => setTasks(tasks.map(t => t.id === id ? { ...t, durationMinutes: min } : t))}
                />
              ))}
            </div>
          </div>
        )}

        {/* VIEW: RANDOMIZING */}
        {appState === AppState.RANDOMIZING && (
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            <h2 className="text-xl text-gray-500 mb-8 font-medium animate-pulse">正在抽取下一个任务...</h2>
            {currentTask && (
              <div className="text-4xl font-bold text-center px-4 py-12 bg-white rounded-3xl shadow-xl border border-indigo-50 w-full max-w-sm transform scale-110 transition-all text-indigo-600">
                {currentTask.title}
              </div>
            )}
          </div>
        )}

        {/* VIEW: FOCUSING */}
        {appState === AppState.FOCUSING && currentTask && (
          <Timer 
            task={currentTask} 
            onNext={handleNextTask}
            onExit={handleExitLoop}
          />
        )}
      </main>
    </div>
  );
};

export default App;
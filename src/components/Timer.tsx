'use client';

import { useState } from 'react';
import { useTimer } from '@/hooks/useTimer';
import { formatDuration } from '@/lib/time';

export function Timer() {
  const {
    projects,
    timerState,
    isLoaded,
    startTimer,
    pauseTimer,
    resumeTimer,
    stopTimer,
    getCurrentLog,
    getElapsedTime,
  } = useTimer();

  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [taskName, setTaskName] = useState('');

  const currentLog = getCurrentLog();
  const currentProject = currentLog
    ? projects.find((p) => p.id === currentLog.projectId)
    : null;

  const handleStart = () => {
    if (!selectedProjectId || !taskName.trim()) return;
    startTimer(selectedProjectId, taskName.trim());
    setTaskName('');
  };

  if (!isLoaded) {
    return <div className="p-8 text-center text-gray-500">読み込み中...</div>;
  }

  return (
    <div className="max-w-md mx-auto">
      {timerState.status === 'idle' ? (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              プロジェクト
            </label>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">選択してください</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
            {projects.length === 0 && (
              <p className="text-sm text-gray-500 mt-1">
                プロジェクトがありません。先にプロジェクトを追加してください。
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              タスク名
            </label>
            <input
              type="text"
              value={taskName}
              onChange={(e) => setTaskName(e.target.value)}
              placeholder="作業内容を入力"
              className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <button
            onClick={handleStart}
            disabled={!selectedProjectId || !taskName.trim()}
            className="w-full bg-green-600 text-white py-3 rounded-md font-medium hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
          >
            開始
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="text-center">
            <div className="text-6xl font-mono font-bold text-gray-800 mb-2">
              {formatDuration(getElapsedTime())}
            </div>
            <div className="text-sm text-gray-500">
              {timerState.status === 'paused' && '(一時停止中)'}
            </div>
          </div>

          <div className="bg-gray-100 rounded-lg p-4">
            <div className="text-sm text-gray-500">プロジェクト</div>
            <div className="font-medium">{currentProject?.name}</div>
            <div className="text-sm text-gray-500 mt-2">タスク</div>
            <div className="font-medium">{currentLog?.taskName}</div>
          </div>

          <div className="flex gap-2">
            {timerState.status === 'running' ? (
              <button
                onClick={pauseTimer}
                className="flex-1 bg-yellow-500 text-white py-3 rounded-md font-medium hover:bg-yellow-600 transition-colors"
              >
                一時停止
              </button>
            ) : (
              <button
                onClick={resumeTimer}
                className="flex-1 bg-green-600 text-white py-3 rounded-md font-medium hover:bg-green-700 transition-colors"
              >
                再開
              </button>
            )}
            <button
              onClick={stopTimer}
              className="flex-1 bg-red-600 text-white py-3 rounded-md font-medium hover:bg-red-700 transition-colors"
            >
              停止
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

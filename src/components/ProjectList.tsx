'use client';

import { useState, useSyncExternalStore, useCallback } from 'react';
import { Project } from '@/types';
import { getProjects, saveProjects, generateId } from '@/lib/storage';
import { format } from 'date-fns';

function subscribeToStorage(callback: () => void) {
  window.addEventListener('storage', callback);
  return () => window.removeEventListener('storage', callback);
}

function getProjectsSnapshot() {
  return JSON.stringify(getProjects());
}

function getServerSnapshot() {
  return '[]';
}

export function ProjectList() {
  const projectsJson = useSyncExternalStore(
    subscribeToStorage,
    getProjectsSnapshot,
    getServerSnapshot
  );
  const projects: Project[] = JSON.parse(projectsJson);

  const [newProjectName, setNewProjectName] = useState('');

  const updateProjects = useCallback((newProjects: Project[]) => {
    saveProjects(newProjects);
    window.dispatchEvent(new Event('storage'));
  }, []);

  const handleAdd = () => {
    if (!newProjectName.trim()) return;

    const newProject: Project = {
      id: generateId(),
      name: newProjectName.trim(),
      createdAt: new Date().toISOString(),
    };
    updateProjects([...projects, newProject]);
    setNewProjectName('');
  };

  const handleDelete = (id: string) => {
    if (!confirm('このプロジェクトを削除しますか？')) return;
    updateProjects(projects.filter((p) => p.id !== id));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleAdd();
    }
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="flex gap-2 mb-6">
        <input
          type="text"
          value={newProjectName}
          onChange={(e) => setNewProjectName(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="プロジェクト名を入力"
          className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={handleAdd}
          disabled={!newProjectName.trim()}
          className="bg-blue-600 text-white px-4 py-2 rounded-md font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
        >
          追加
        </button>
      </div>

      {projects.length === 0 ? (
        <p className="text-center text-gray-500">プロジェクトがありません</p>
      ) : (
        <ul className="space-y-2">
          {projects.map((project) => (
            <li
              key={project.id}
              className="flex items-center justify-between bg-white border border-gray-200 rounded-md px-4 py-3"
            >
              <div>
                <div className="font-medium">{project.name}</div>
                <div className="text-sm text-gray-500">
                  {format(new Date(project.createdAt), 'yyyy/MM/dd')} 作成
                </div>
              </div>
              <button
                onClick={() => handleDelete(project.id)}
                className="text-red-600 hover:text-red-800 text-sm"
              >
                削除
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

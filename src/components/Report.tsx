'use client';

import { useState, useMemo, useSyncExternalStore } from 'react';
import { Project, WorkLog } from '@/types';
import { getProjects, getWorkLogs } from '@/lib/storage';
import { formatDurationHM, calculateLogDuration } from '@/lib/time';
import { format, subDays, isSameDay } from 'date-fns';
import { ja } from 'date-fns/locale';

type ViewMode = 'daily' | 'weekly';

function subscribeToStorage(callback: () => void) {
  window.addEventListener('storage', callback);
  return () => window.removeEventListener('storage', callback);
}

function getProjectsSnapshot() {
  return JSON.stringify(getProjects());
}

function getWorkLogsSnapshot() {
  return JSON.stringify(getWorkLogs());
}

function getServerSnapshot() {
  return '[]';
}

export function Report() {
  const projectsJson = useSyncExternalStore(
    subscribeToStorage,
    getProjectsSnapshot,
    getServerSnapshot
  );
  const workLogsJson = useSyncExternalStore(
    subscribeToStorage,
    getWorkLogsSnapshot,
    getServerSnapshot
  );

  const projects: Project[] = JSON.parse(projectsJson);
  const workLogs: WorkLog[] = JSON.parse(workLogsJson);

  const [viewMode, setViewMode] = useState<ViewMode>('daily');
  const [selectedDate, setSelectedDate] = useState(() =>
    format(new Date(), 'yyyy-MM-dd')
  );

  const completedLogs = useMemo(() => {
    return workLogs.filter((log) => log.endTime !== null);
  }, [workLogs]);

  const dailyLogs = useMemo(() => {
    const date = new Date(selectedDate);
    return completedLogs.filter((log) =>
      isSameDay(new Date(log.startTime), date)
    );
  }, [completedLogs, selectedDate]);

  const weeklyData = useMemo(() => {
    const today = new Date();
    const days: { date: Date; logs: WorkLog[] }[] = [];

    for (let i = 6; i >= 0; i--) {
      const date = subDays(today, i);
      const dayLogs = completedLogs.filter((log) =>
        isSameDay(new Date(log.startTime), date)
      );
      days.push({ date, logs: dayLogs });
    }

    return days;
  }, [completedLogs]);

  const projectMap = useMemo(() => {
    return new Map(projects.map((p) => [p.id, p]));
  }, [projects]);

  const getDailyTotal = (logs: WorkLog[]) => {
    return logs.reduce((sum, log) => sum + calculateLogDuration(log), 0);
  };

  const getProjectTotals = (logs: WorkLog[]) => {
    const totals = new Map<string, number>();
    logs.forEach((log) => {
      const current = totals.get(log.projectId) || 0;
      totals.set(log.projectId, current + calculateLogDuration(log));
    });
    return totals;
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex gap-2 mb-6 justify-center">
        <button
          onClick={() => setViewMode('daily')}
          className={`px-4 py-2 rounded-md font-medium transition-colors ${
            viewMode === 'daily'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          日別
        </button>
        <button
          onClick={() => setViewMode('weekly')}
          className={`px-4 py-2 rounded-md font-medium transition-colors ${
            viewMode === 'weekly'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          週別
        </button>
      </div>

      {viewMode === 'daily' ? (
        <div>
          <div className="mb-4">
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-md px-4 py-3 mb-4">
            <div className="text-sm text-blue-600">合計</div>
            <div className="text-2xl font-bold text-blue-800">
              {formatDurationHM(getDailyTotal(dailyLogs))}
            </div>
          </div>

          {dailyLogs.length === 0 ? (
            <p className="text-center text-gray-500">この日の記録はありません</p>
          ) : (
            <ul className="space-y-2">
              {dailyLogs.map((log) => (
                <li
                  key={log.id}
                  className="bg-white border border-gray-200 rounded-md px-4 py-3"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-sm text-gray-500">
                        {projectMap.get(log.projectId)?.name || '不明なプロジェクト'}
                      </div>
                      <div className="font-medium">{log.taskName}</div>
                      <div className="text-sm text-gray-500">
                        {format(new Date(log.startTime), 'HH:mm')} -{' '}
                        {log.endTime && format(new Date(log.endTime), 'HH:mm')}
                      </div>
                    </div>
                    <div className="text-lg font-medium text-gray-700">
                      {formatDurationHM(calculateLogDuration(log))}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : (
        <div>
          <h3 className="text-lg font-medium mb-4 text-center">過去7日間の集計</h3>

          <div className="space-y-4">
            {weeklyData.map(({ date, logs }) => {
              const projectTotals = getProjectTotals(logs);
              const dayTotal = getDailyTotal(logs);

              return (
                <div
                  key={date.toISOString()}
                  className="bg-white border border-gray-200 rounded-md px-4 py-3"
                >
                  <div className="flex justify-between items-center mb-2">
                    <div className="font-medium">
                      {format(date, 'M/d (E)', { locale: ja })}
                    </div>
                    <div className="text-lg font-bold text-blue-600">
                      {formatDurationHM(dayTotal)}
                    </div>
                  </div>

                  {projectTotals.size > 0 && (
                    <div className="space-y-1">
                      {Array.from(projectTotals.entries()).map(([projectId, duration]) => (
                        <div
                          key={projectId}
                          className="flex justify-between text-sm text-gray-600"
                        >
                          <span>{projectMap.get(projectId)?.name || '不明'}</span>
                          <span>{formatDurationHM(duration)}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {logs.length === 0 && (
                    <div className="text-sm text-gray-400">記録なし</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

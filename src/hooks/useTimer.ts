'use client';

import { useCallback, useSyncExternalStore, useRef, useEffect } from 'react';
import { Project, WorkLog, TimerState } from '@/types';
import {
  getProjects,
  saveProjects,
  getWorkLogs,
  saveWorkLogs,
  getTimerState,
  saveTimerState,
  generateId,
} from '@/lib/storage';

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

function getTimerStateSnapshot() {
  return JSON.stringify(getTimerState());
}

function getServerSnapshot() {
  return '[]';
}

function getTimerServerSnapshot() {
  return JSON.stringify({ status: 'idle', currentLogId: null, pauseStartTime: null });
}

// Custom hook for current time with interval
function useCurrentTime(isRunning: boolean) {
  const timeRef = useRef(0);
  const listenersRef = useRef(new Set<() => void>());

  useEffect(() => {
    timeRef.current = Date.now();
    listenersRef.current.forEach((l) => l());

    if (isRunning) {
      const interval = setInterval(() => {
        timeRef.current = Date.now();
        listenersRef.current.forEach((l) => l());
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [isRunning]);

  return useSyncExternalStore(
    (callback) => {
      listenersRef.current.add(callback);
      return () => listenersRef.current.delete(callback);
    },
    () => timeRef.current,
    () => 0
  );
}

export function useTimer() {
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
  const timerStateJson = useSyncExternalStore(
    subscribeToStorage,
    getTimerStateSnapshot,
    getTimerServerSnapshot
  );

  const projects: Project[] = JSON.parse(projectsJson);
  const workLogs: WorkLog[] = JSON.parse(workLogsJson);
  const timerState: TimerState = JSON.parse(timerStateJson);

  const currentTime = useCurrentTime(timerState.status === 'running');
  const isLoaded = currentTime > 0;

  const updateProjects = useCallback((newProjects: Project[]) => {
    saveProjects(newProjects);
    window.dispatchEvent(new Event('storage'));
  }, []);

  const updateWorkLogs = useCallback((newLogs: WorkLog[]) => {
    saveWorkLogs(newLogs);
    window.dispatchEvent(new Event('storage'));
  }, []);

  const updateTimerState = useCallback((newState: TimerState) => {
    saveTimerState(newState);
    window.dispatchEvent(new Event('storage'));
  }, []);

  const addProject = useCallback((name: string) => {
    const newProject: Project = {
      id: generateId(),
      name,
      createdAt: new Date().toISOString(),
    };
    updateProjects([...projects, newProject]);
    return newProject;
  }, [projects, updateProjects]);

  const deleteProject = useCallback((id: string) => {
    updateProjects(projects.filter((p) => p.id !== id));
  }, [projects, updateProjects]);

  const startTimer = useCallback((projectId: string, taskName: string) => {
    const newLog: WorkLog = {
      id: generateId(),
      projectId,
      taskName,
      startTime: new Date().toISOString(),
      endTime: null,
      pausedDuration: 0,
    };
    updateWorkLogs([...workLogs, newLog]);
    updateTimerState({
      status: 'running',
      currentLogId: newLog.id,
      pauseStartTime: null,
    });
  }, [workLogs, updateWorkLogs, updateTimerState]);

  const pauseTimer = useCallback(() => {
    updateTimerState({
      ...timerState,
      status: 'paused',
      pauseStartTime: new Date().toISOString(),
    });
  }, [timerState, updateTimerState]);

  const resumeTimer = useCallback(() => {
    if (!timerState.currentLogId || !timerState.pauseStartTime) return;

    const pauseDuration = Date.now() - new Date(timerState.pauseStartTime).getTime();
    const updatedLogs = workLogs.map((log) => {
      if (log.id === timerState.currentLogId) {
        return {
          ...log,
          pausedDuration: log.pausedDuration + pauseDuration,
        };
      }
      return log;
    });
    updateWorkLogs(updatedLogs);
    updateTimerState({
      status: 'running',
      currentLogId: timerState.currentLogId,
      pauseStartTime: null,
    });
  }, [timerState, workLogs, updateWorkLogs, updateTimerState]);

  const stopTimer = useCallback(() => {
    if (!timerState.currentLogId) return;

    let additionalPause = 0;
    if (timerState.status === 'paused' && timerState.pauseStartTime) {
      additionalPause = Date.now() - new Date(timerState.pauseStartTime).getTime();
    }

    const updatedLogs = workLogs.map((log) => {
      if (log.id === timerState.currentLogId) {
        return {
          ...log,
          endTime: new Date().toISOString(),
          pausedDuration: log.pausedDuration + additionalPause,
        };
      }
      return log;
    });
    updateWorkLogs(updatedLogs);
    updateTimerState({
      status: 'idle',
      currentLogId: null,
      pauseStartTime: null,
    });
  }, [timerState, workLogs, updateWorkLogs, updateTimerState]);

  const getCurrentLog = useCallback((): WorkLog | null => {
    if (!timerState.currentLogId) return null;
    return workLogs.find((log) => log.id === timerState.currentLogId) || null;
  }, [timerState.currentLogId, workLogs]);

  const getElapsedTime = useCallback((): number => {
    const currentLog = getCurrentLog();
    if (!currentLog || currentTime === 0) return 0;

    const startTime = new Date(currentLog.startTime).getTime();
    let elapsed = currentTime - startTime - currentLog.pausedDuration;

    if (timerState.status === 'paused' && timerState.pauseStartTime) {
      const currentPause = currentTime - new Date(timerState.pauseStartTime).getTime();
      elapsed -= currentPause;
    }

    return Math.max(0, elapsed);
  }, [getCurrentLog, currentTime, timerState]);

  return {
    projects,
    workLogs,
    timerState,
    isLoaded,
    addProject,
    deleteProject,
    startTimer,
    pauseTimer,
    resumeTimer,
    stopTimer,
    getCurrentLog,
    getElapsedTime,
  };
}

import { Project, WorkLog, TimerState } from '@/types';

const KEYS = {
  projects: 'time-tracker-projects',
  workLogs: 'time-tracker-worklogs',
  timerState: 'time-tracker-timer-state',
} as const;

const defaultTimerState: TimerState = {
  status: 'idle',
  currentLogId: null,
  pauseStartTime: null,
};

export function getProjects(): Project[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(KEYS.projects);
  return data ? JSON.parse(data) : [];
}

export function saveProjects(projects: Project[]): void {
  localStorage.setItem(KEYS.projects, JSON.stringify(projects));
}

export function getWorkLogs(): WorkLog[] {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(KEYS.workLogs);
  return data ? JSON.parse(data) : [];
}

export function saveWorkLogs(logs: WorkLog[]): void {
  localStorage.setItem(KEYS.workLogs, JSON.stringify(logs));
}

export function getTimerState(): TimerState {
  if (typeof window === 'undefined') return defaultTimerState;
  const data = localStorage.getItem(KEYS.timerState);
  return data ? JSON.parse(data) : defaultTimerState;
}

export function saveTimerState(state: TimerState): void {
  localStorage.setItem(KEYS.timerState, JSON.stringify(state));
}

export function generateId(): string {
  return crypto.randomUUID();
}

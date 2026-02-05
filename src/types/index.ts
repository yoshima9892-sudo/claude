export type Project = {
  id: string;
  name: string;
  createdAt: string;
};

export type WorkLog = {
  id: string;
  projectId: string;
  taskName: string;
  startTime: string;
  endTime: string | null;
  pausedDuration: number;
};

export type TimerStatus = 'idle' | 'running' | 'paused';

export type TimerState = {
  status: TimerStatus;
  currentLogId: string | null;
  pauseStartTime: string | null;
};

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

// ニュース関連の型定義
export type NewsArticle = {
  id: string;
  title: string;
  description: string;
  url: string;
  source: string;
  editor: string | null;
  publishedAt: string;
  imageUrl: string | null;
};

export type NewsSource = {
  name: string;
  url: string;
  type: 'rss' | 'scrape';
};

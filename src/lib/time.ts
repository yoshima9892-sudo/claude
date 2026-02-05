export function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

export function formatDurationHM(ms: number): string {
  const totalMinutes = Math.floor(ms / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  if (hours === 0) {
    return `${minutes}分`;
  }
  return `${hours}時間${minutes}分`;
}

export function calculateLogDuration(log: {
  startTime: string;
  endTime: string | null;
  pausedDuration: number;
}): number {
  const start = new Date(log.startTime).getTime();
  const end = log.endTime ? new Date(log.endTime).getTime() : Date.now();
  return end - start - log.pausedDuration;
}

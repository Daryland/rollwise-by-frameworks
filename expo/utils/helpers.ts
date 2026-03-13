export function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substring(2, 9);
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateFull(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function getToday(): string {
  return new Date().toISOString().split('T')[0];
}

export function getDaysBetween(date1: string, date2: string): number {
  const d1 = new Date(date1);
  const d2 = new Date(date2);
  const diffTime = Math.abs(d2.getTime() - d1.getTime());
  return Math.floor(diffTime / (1000 * 60 * 60 * 24));
}

export function calculateStreak(sessions: { date: string; isDraft: boolean }[]): number {
  const published = sessions
    .filter((s) => !s.isDraft)
    .map((s) => s.date)
    .sort((a, b) => b.localeCompare(a));

  if (published.length === 0) return 0;

  const uniqueDates = [...new Set(published)];
  const today = getToday();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toISOString().split('T')[0];

  if (uniqueDates[0] !== today && uniqueDates[0] !== yesterdayStr) return 0;

  let streak = 1;
  for (let i = 0; i < uniqueDates.length - 1; i++) {
    const diff = getDaysBetween(uniqueDates[i], uniqueDates[i + 1]);
    if (diff === 1) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

export function getSessionTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    gi: 'Gi',
    nogi: 'No-Gi',
    openmat: 'Open Mat',
    competition: 'Competition',
    seminar: 'Seminar',
    solodrill: 'Solo Drill',
  };
  return labels[type] || type;
}

export function getBeltColor(belt: string): string {
  const colors: Record<string, string> = {
    white: '#F5F5F0',
    blue: '#2E86DE',
    purple: '#8E44AD',
    brown: '#8B4513',
    black: '#1A1A1A',
  };
  return colors[belt] || '#F5F5F0';
}

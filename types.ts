export interface Task {
  id: string;
  title: string;
  durationMinutes: number;
}

export enum AppState {
  PLANNING = 'PLANNING',
  RANDOMIZING = 'RANDOMIZING',
  FOCUSING = 'FOCUSING'
}

export interface GeneratedTask {
  title: string;
  duration: number;
}
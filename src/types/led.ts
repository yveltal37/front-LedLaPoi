export interface LedAction {
  timestamp: number;
  color: string;
  brightness: number;
}

export interface LedShow {
  id: string;
  name: string;
  actions: LedAction[];
  duration: number;
  createdAt: number;
}
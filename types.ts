export enum AnalysisStatus {
  IDLE = 'IDLE',
  LOADING = 'LOADING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR',
}

export interface AnalysisResult {
  url: string;
  reportText: string;
  timestamp: string;
}

export interface AnalysisError {
  message: string;
}

import type { DiseaseProfile } from '../data/diseaseInfo';

export type PageId =
  | 'dashboard'
  | 'detect'
  | 'info'
  | 'history'
  | 'performance'
  | 'python-about';

export interface PredictionRecord {
  id: number;
  image_name: string;
  plant_name: string;
  disease_name: string;
  confidence: number;
  prediction_status: string;
  prediction_date: string;
}

export interface PredictionStats {
  total: number;
  healthy: number;
  diseased: number;
  supportedClasses: number;
  byClass: Array<{
    disease_name: string;
    plant_name: string;
    count: number;
    avg_confidence: number;
  }>;
  byPlant: Array<{
    plant_name: string;
    count: number;
  }>;
}

export interface PredictionApiResponse {
  record: PredictionRecord;
  profile: DiseaseProfile;
  visualObservations: string[];
  detectedSubject: string;
}

export interface ModelStatusResponse {
  hasKerasModel: boolean;
  classNames: string[];
  trainingHistory: {
    accuracy?: number[];
    val_accuracy?: number[];
    loss?: number[];
    val_loss?: number[];
  } | null;
  evaluationMetrics: {
    test_accuracy?: number;
    precision_weighted?: number;
    recall_weighted?: number;
    f1_weighted?: number;
    confusion_matrix?: number[][];
    class_names?: string[];
    test_samples?: number;
  } | null;
}

export interface ProjectFileEntry {
  path: string;
  size: number;
  isBinary: boolean;
}

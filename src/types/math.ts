/**
 * Representa el estado de la ecuación ingresada por el usuario.
 */
export interface EquationState {
  /** La ecuación en formato LaTeX (ideal para renderizar UI matemáticamente correcta) */
  latex: string;
  /** La ecuación en formato de texto plano (ideal para enviar al LLM o solver) */
  plainText: string;
}

/**
 * Representa un paso individual en el proceso de resolución de una ecuación.
 */
export interface CalculationStep {
  /** Número de orden del paso */
  stepNumber: number;
  /** Explicación textual de lo que se hizo en este paso */
  description: string;
  /** La expresión matemática resultante de este paso (en LaTeX) */
  expression: string;
}

/**
 * Representa el resultado completo del cálculo por pasos.
 */
export interface CalculationResult {
  /** Indica si la ecuación se resolvió correctamente */
  isSuccess: boolean;
  /** Lista de pasos detallados para llegar al resultado */
  steps: CalculationStep[];
  /** La respuesta final de la ecuación */
  finalAnswer: string;
  /** Mensaje de error en caso de que isSuccess sea false */
  error?: string;
}

/**
 * Estados posibles durante la descarga del modelo de IA local.
 */
export type ModelDownloadStatus = 'idle' | 'downloading' | 'completed' | 'error';

/**
 * Representa el estado actual del modelo de IA local.
 */
export interface AIModelDownloadState {
  /** Estado actual de la operación */
  status: ModelDownloadStatus;
  /** Porcentaje de progreso de la descarga (0 a 100) */
  progress: number;
  /** Indica si el modelo ya se encuentra descargado y disponible localmente */
  isLocalAvailable: boolean;
  /** Mensaje de error si la descarga falló */
  error?: string;
}

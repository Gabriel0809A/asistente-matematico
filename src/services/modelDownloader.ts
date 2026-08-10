import * as FileSystem from 'expo-file-system';
import AsyncStorage from '@react-native-async-storage/async-storage';

const MODEL_URL = 'https://huggingface.co/bartowski/DeepSeek-R1-Distill-Qwen-1.5B-GGUF/resolve/main/DeepSeek-R1-Distill-Qwen-1.5B-Q4_K_M.gguf';
const MODEL_DIR = `${FileSystem.documentDirectory}models/`;
const MODEL_FILE_NAME = 'deepseek-r1-1.5b-q4.gguf';
const PAUSE_STATE_KEY = 'MODEL_DOWNLOAD_RESUME_DATA';

export const getModelPath = (): string => `${MODEL_DIR}${MODEL_FILE_NAME}`;

export interface DownloadStats {
  percent: number;
  downloadedMB: number;
  totalMB: number;
  speedMBps: number;
}

let downloadResumable: FileSystem.DownloadResumable | null = null;

export const checkModelExists = async (): Promise<boolean> => {
  try {
    const modelPath = getModelPath();
    const info = await FileSystem.getInfoAsync(modelPath);
    if (info.exists && !info.isDirectory) {
      const size = (info as FileSystem.FileInfo & { size?: number }).size || 0;
      return size > 100000000; // Mayor a 100MB para asegurar que no sea un archivo incompleto
    }
    return false;
  } catch (error) {
    console.error("Error al comprobar si existe el modelo:", error);
    return false;
  }
};

export const deleteModel = async (): Promise<void> => {
  try {
    const exists = await checkModelExists();
    if (exists) {
      await FileSystem.deleteAsync(getModelPath());
    }
    await AsyncStorage.removeItem(PAUSE_STATE_KEY);
  } catch (error) {
    console.error("Error al borrar el modelo:", error);
  }
};

export const getSavedPauseData = async (): Promise<string | null> => {
  return await AsyncStorage.getItem(PAUSE_STATE_KEY);
};

export const downloadModel = async (
  onProgress: (stats: DownloadStats) => void
): Promise<boolean> => {
  try {
    const dirInfo = await FileSystem.getInfoAsync(MODEL_DIR);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(MODEL_DIR, { intermediates: true });
    }

    const modelPath = getModelPath();
    let lastTimestamp = Date.now();
    let lastBytesWritten = 0;
    let currentSpeed = 0;

    const progressCallback = (downloadProgress: FileSystem.DownloadProgressData) => {
      const { totalBytesWritten, totalBytesExpectedToWrite } = downloadProgress;
      const percent = totalBytesExpectedToWrite > 0 ? (totalBytesWritten / totalBytesExpectedToWrite) * 100 : 0;
      const downloadedMB = totalBytesWritten / (1024 * 1024);
      const totalMB = totalBytesExpectedToWrite / (1024 * 1024);

      const currentTimestamp = Date.now();
      const timeDiff = (currentTimestamp - lastTimestamp) / 1000;

      if (timeDiff > 0.5) {
        const bytesDiff = totalBytesWritten - lastBytesWritten;
        currentSpeed = (bytesDiff / (1024 * 1024)) / timeDiff;
        lastTimestamp = currentTimestamp;
        lastBytesWritten = totalBytesWritten;
      }

      onProgress({
        percent,
        downloadedMB,
        totalMB,
        speedMBps: currentSpeed
      });
    };

    const savedPauseData = await AsyncStorage.getItem(PAUSE_STATE_KEY);

    if (savedPauseData) {
      downloadResumable = new FileSystem.DownloadResumable(
        MODEL_URL,
        modelPath,
        {},
        progressCallback,
        savedPauseData
      );
    } else {
      downloadResumable = FileSystem.createDownloadResumable(
        MODEL_URL,
        modelPath,
        {},
        progressCallback
      );
    }

    const result = await downloadResumable.downloadAsync();
    
    if (result && (result.status === 200 || result.status === 206)) {
      const info = await FileSystem.getInfoAsync(modelPath);
      if (info.exists && !info.isDirectory) {
        const size = (info as FileSystem.FileInfo & { size: number }).size;
        if (size > 100000000) {
          await AsyncStorage.removeItem(PAUSE_STATE_KEY);
          return true;
        }
      }
    }
    
    return false;
  } catch (error) {
    console.error("Error en la descarga del modelo:", error);
    return false;
  }
};

export const pauseDownload = async (): Promise<boolean> => {
  try {
    if (downloadResumable) {
      const pauseData = await downloadResumable.pauseAsync();
      if (pauseData) {
        await AsyncStorage.setItem(PAUSE_STATE_KEY, JSON.stringify(pauseData));
        return true;
      }
    }
  } catch (e) {
    console.error("Error al pausar la descarga:", e);
  }
  return false;
};

export const resumeDownload = async (
  onProgress: (stats: DownloadStats) => void
): Promise<boolean> => {
  try {
    if (downloadResumable) {
      const result = await downloadResumable.resumeAsync();
      if (result && (result.status === 200 || result.status === 206)) {
        await AsyncStorage.removeItem(PAUSE_STATE_KEY);
        return true;
      }
    } else {
      return await downloadModel(onProgress);
    }
  } catch (e) {
    console.error("Error al reanudar la descarga:", e);
  }
  return false;
};

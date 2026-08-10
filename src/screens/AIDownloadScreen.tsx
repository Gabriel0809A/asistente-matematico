import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, SafeAreaView } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { RootStackParamList } from '../navigation/types';
import { downloadModel, pauseDownload, resumeDownload, getSavedPauseData, DownloadStats } from '../services/modelDownloader';

type Props = NativeStackScreenProps<RootStackParamList, 'AIDownload'>;

export const AIDownloadScreen: React.FC<Props> = ({ navigation }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasSavedState, setHasSavedState] = useState(false);
  const [stats, setStats] = useState<DownloadStats | null>(null);

  useEffect(() => {
    checkSavedState();
  }, []);

  const checkSavedState = async () => {
    const saved = await getSavedPauseData();
    if (saved) {
      setHasSavedState(true);
      setIsPaused(true);
    }
  };

  const handleStartOrResume = async () => {
    setIsDownloading(true);
    setIsPaused(false);

    let success = false;
    if (hasSavedState) {
      success = await resumeDownload((progressStats) => setStats(progressStats));
    } else {
      success = await downloadModel((progressStats) => setStats(progressStats));
    }

    setIsDownloading(false);
    if (success) {
      setHasSavedState(false);
      await AsyncStorage.removeItem('IA_DOWNLOAD_SKIPPED');
      Alert.alert(
        "¡Descarga Completada!", 
        "El motor de IA local está listo para ayudarte sin conexión.",
        [{ text: "Entendido", onPress: () => navigation.goBack() }]
      );
    } else if (!isPaused) {
      Alert.alert(
        "Error o Pausa de Descarga", 
        "La descarga se ha detenido o pausado. Puedes reanudarla en cualquier momento."
      );
    }
  };

  const handlePause = async () => {
    setIsPaused(true);
    setIsDownloading(false);
    await pauseDownload();
    setHasSavedState(true);
  };

  const handleSkip = async () => {
    await AsyncStorage.setItem('IA_DOWNLOAD_SKIPPED', 'true');
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.icon}>🧠</Text>
        <Text style={styles.title}>Motor de Inteligencia Artificial</Text>
        
        {!isDownloading ? (
          <>
            <Text style={styles.description}>
              {hasSavedState 
                ? "Tienes una descarga pausada guardada. Puedes reanudarla justo donde la dejaste sin perder información." 
                : "Activa el Tutor Didáctico con IA local (1.1 GB) para obtener explicaciones paso a paso y resolver dudas matemáticas directamente en tu dispositivo sin necesidad de internet."}
            </Text>
            
            <TouchableOpacity style={styles.primaryButton} onPress={handleStartOrResume}>
              <Text style={styles.primaryButtonText}>
                {hasSavedState ? "▶️ Reanudar Descarga" : "⬇️ Descargar Motor de IA"}
              </Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.secondaryButton} onPress={handleSkip}>
              <Text style={styles.secondaryButtonText}>Continuar con Modo Básico</Text>
            </TouchableOpacity>
          </>
        ) : (
          <View style={styles.downloadingContainer}>
            <ActivityIndicator size="large" color="#0EA5E9" />
            <Text style={styles.downloadingText}>
              Descargando... {stats ? stats.percent.toFixed(1) : 0}%
            </Text>
            
            {stats && (
              <View style={styles.statsContainer}>
                <Text style={styles.statsText}>
                  {stats.downloadedMB.toFixed(1)} MB / {stats.totalMB.toFixed(1)} MB
                </Text>
                <Text style={styles.statsText}>
                  {stats.speedMBps > 0 ? `${stats.speedMBps.toFixed(1)} MB/s` : 'Calculando...'}
                </Text>
              </View>
            )}
            
            <View style={styles.progressBarBackground}>
              <View 
                style={[styles.progressBarFill, { width: `${stats ? stats.percent : 0}%` }]} 
              />
            </View>

            <TouchableOpacity style={styles.pauseButton} onPress={handlePause}>
              <Text style={styles.pauseButtonText}>⏸️ Pausar Descarga</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 28,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  icon: {
    fontSize: 48,
    marginBottom: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 12,
    textAlign: 'center',
  },
  description: {
    fontSize: 15,
    color: '#4B5563',
    lineHeight: 22,
    marginBottom: 28,
    textAlign: 'center',
  },
  primaryButton: {
    backgroundColor: '#0EA5E9',
    paddingVertical: 14,
    borderRadius: 14,
    width: '100%',
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  secondaryButton: {
    paddingVertical: 12,
    width: '100%',
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#6B7280',
    fontSize: 15,
    fontWeight: '600',
  },
  downloadingContainer: {
    width: '100%',
    alignItems: 'center',
    paddingVertical: 10,
  },
  downloadingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
    marginBottom: 12,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 12,
  },
  statsText: {
    fontSize: 14,
    color: '#6B7280',
  },
  progressBarBackground: {
    width: '100%',
    height: 10,
    backgroundColor: '#E5E7EB',
    borderRadius: 5,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#0EA5E9',
    borderRadius: 5,
  },
  pauseButton: {
    marginTop: 20,
    backgroundColor: '#FEF3C7',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  pauseButtonText: {
    color: '#92400E',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Modal, ActivityIndicator, Alert } from 'react-native';
import { BlurView } from 'expo-blur';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { checkModelExists, downloadModel, DownloadStats } from '../services/modelDownloader';

interface AIDownloadModalProps {
  visible: boolean;
  onClose: () => void;
  onDownloadComplete: () => void;
}

export const AIDownloadModal: React.FC<AIDownloadModalProps> = ({ visible, onClose, onDownloadComplete }) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [stats, setStats] = useState<DownloadStats | null>(null);

  const handleDownload = async () => {
    setIsDownloading(true);
    const success = await downloadModel((progressStats) => {
      setStats(progressStats);
    });

    setIsDownloading(false);
    if (success) {
      // Borramos la bandera de saltar en caso de que lo estuviera
      await AsyncStorage.removeItem('IA_DOWNLOAD_SKIPPED');
      onClose();
      onDownloadComplete();
    } else {
      Alert.alert(
        "Error de Descarga", 
        "Hubo un problema al descargar el modelo. Por favor revisa tu conexión a internet o el espacio de almacenamiento."
      );
    }
  };

  const handleSkip = async () => {
    // Guardamos la decisión para no ser invasivos en los próximos inicios
    await AsyncStorage.setItem('IA_DOWNLOAD_SKIPPED', 'true');
    onClose();
  };

  if (!visible) return null;

  return (
    <View style={styles.overlay}>
      <View style={styles.card}>
        <Text style={styles.title}>Motor de Inteligencia Artificial</Text>
        
        {!isDownloading ? (
          <>
            <Text style={styles.description}>
              Activa el Tutor Didáctico con IA (1.1 GB) para obtener explicaciones paso a paso y resolver dudas sin necesidad de internet.
            </Text>
            
            <TouchableOpacity style={styles.primaryButton} onPress={handleDownload}>
              <Text style={styles.primaryButtonText}>Descargar Motor de IA</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.secondaryButton} onPress={handleSkip}>
              <Text style={styles.secondaryButtonText}>Continuar con Modo Básico</Text>
            </TouchableOpacity>
          </>
        ) : (
          <View style={styles.downloadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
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
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    backgroundColor: 'rgba(0,0,0,0.6)',
    zIndex: 99999,
    elevation: 99999,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    width: '100%',
    maxWidth: 380,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
    marginBottom: 16,
    textAlign: 'center',
  },
  description: {
    fontSize: 16,
    color: '#4B5563',
    lineHeight: 24,
    marginBottom: 24,
    textAlign: 'center',
  },
  primaryButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  secondaryButton: {
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#6B7280',
    fontSize: 16,
    fontWeight: '600',
  },
  downloadingContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  downloadingText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
    marginBottom: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginBottom: 16,
  },
  statsText: {
    fontSize: 14,
    color: '#6B7280',
  },
  progressBarBackground: {
    width: '100%',
    height: 8,
    backgroundColor: '#E5E7EB',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#007AFF',
    borderRadius: 4,
  },
});

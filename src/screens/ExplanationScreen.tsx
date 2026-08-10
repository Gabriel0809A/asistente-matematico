import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { generateExplanation } from '../core/ai/llamaService';

type Props = NativeStackScreenProps<RootStackParamList, 'Explanation'>;

export const ExplanationScreen: React.FC<Props> = ({ route }) => {
  const { equation, steps } = route.params;
  
  const [explanation, setExplanation] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchExplanation();
  }, []);

  const fetchExplanation = async () => {
    try {
      setIsLoading(true);
      const result = await generateExplanation(equation, steps);
      setExplanation(result);
    } catch (error: any) {
      Alert.alert("Error de IA", error.message || "No se pudo generar la explicación.");
      setExplanation("Ocurrió un error al intentar comunicar con la Inteligencia Artificial. Por favor intenta de nuevo.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Header Ecuación */}
        <View style={styles.equationHeader}>
          <Text style={styles.equationText}>{equation}</Text>
        </View>

        {/* Sección interactiva simulada / IA */}
        <View style={styles.explanationContainer}>
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color="#FF8C00" />
              <Text style={styles.loadingText}>Analizando paso a paso...</Text>
            </View>
          ) : (
            <View style={styles.aiCard}>
              <Text style={styles.aiTitle}>🧠 Tutor IA explica:</Text>
              <Text style={styles.aiText}>{explanation}</Text>
            </View>
          )}
        </View>

      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    padding: 20,
  },
  equationHeader: {
    marginBottom: 20,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  equationText: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#111827',
  },
  explanationContainer: {
    flex: 1,
  },
  loadingContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#6B7280',
  },
  aiCard: {
    backgroundColor: '#FFF7ED', // Naranja muy claro
    borderRadius: 12,
    padding: 20,
    borderWidth: 1,
    borderColor: '#FFEDD5',
  },
  aiTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#EA580C',
    marginBottom: 12,
  },
  aiText: {
    fontSize: 16,
    color: '#431407',
    lineHeight: 24,
  }
});

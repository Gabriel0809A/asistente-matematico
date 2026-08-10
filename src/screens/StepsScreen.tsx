import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Steps'>;

export const StepsScreen: React.FC<Props> = ({ route, navigation }) => {
  const { equation, steps, result } = route.params;

  const handleExplain = () => {
    navigation.navigate('Explanation', {
      equation,
      steps
    });
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        
        {/* Ecuación original */}
        <View style={styles.equationHeader}>
          <Text style={styles.equationText}>{equation}</Text>
        </View>

        {/* Pasos */}
        <View style={styles.stepsContainer}>
          {steps.map((step, index) => (
            <View key={index} style={styles.stepCard}>
              <Text style={styles.stepMathText}>{step}</Text>
              <Text style={styles.stepDescText}>Paso {index + 1}</Text>
            </View>
          ))}
        </View>

        {/* Solución Final */}
        <View style={styles.solutionContainer}>
          <Text style={styles.solutionTitle}>Solución</Text>
          <Text style={styles.solutionText}>{result}</Text>
        </View>

      </ScrollView>

      {/* Botón Flotante */}
      <View style={styles.bottomArea}>
        <TouchableOpacity style={styles.mainButton} onPress={handleExplain}>
          <Text style={styles.mainButtonText}>Explicar los pasos ➔</Text>
        </TouchableOpacity>
      </View>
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
    paddingBottom: 100, // Espacio para el botón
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
  stepsContainer: {
    marginBottom: 20,
  },
  stepCard: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  stepMathText: {
    fontSize: 18,
    color: '#374151',
    fontWeight: '500',
    marginBottom: 4,
  },
  stepDescText: {
    fontSize: 14,
    color: '#9CA3AF',
  },
  solutionContainer: {
    marginTop: 10,
    paddingLeft: 10,
    borderLeftWidth: 4,
    borderLeftColor: '#0EA5E9',
  },
  solutionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0EA5E9',
    marginBottom: 4,
  },
  solutionText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  bottomArea: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    padding: 20,
    paddingBottom: 30,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F3F4F6',
  },
  mainButton: {
    backgroundColor: '#0EA5E9', 
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 25,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    width: '80%',
    alignItems: 'center',
  },
  mainButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

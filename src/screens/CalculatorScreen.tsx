import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, TouchableWithoutFeedback } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { useMathInput } from '../hooks/useMathInput';
import { MathDisplay } from '../components/MathDisplay';
import { MathKeyboard } from '../components/MathKeyboard';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { solveEquation, cleanLatexToMath } from '../core/solver/mathSolver';
import { checkModelExists } from '../services/modelDownloader';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Calculator'>;

export const CalculatorScreen: React.FC = () => {
  const navigation = useNavigation<NavigationProp>();
  const mathInput = useMathInput();
  
  const [calculationResult, setCalculationResult] = useState<{steps: string[], result: string, alternativeResult?: string, error?: string} | null>(null);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isModelDownloaded, setIsModelDownloaded] = useState(false);

  const checkModelStatusOnFocus = async () => {
    const exists = await checkModelExists();
    setIsModelDownloaded(exists);
  };

  useEffect(() => {
    checkInitialModelStatus();
    const unsubscribe = navigation.addListener('focus', checkModelStatusOnFocus);
    return unsubscribe;
  }, [navigation]);

  const checkInitialModelStatus = async () => {
    const exists = await checkModelExists();
    setIsModelDownloaded(exists);
    if (!exists) {
      const skipped = await AsyncStorage.getItem('IA_DOWNLOAD_SKIPPED');
      if (skipped !== 'true') {
        navigation.navigate('AIDownload');
      }
    }
  };

  const lastEvaluatedRef = React.useRef<string>('');

  // Evaluador con debounce
  useEffect(() => {
    const mathExpression = cleanLatexToMath(mathInput.latex);
    if (!mathExpression.trim()) {
       setCalculationResult(null);
       setIsEvaluating(false);
       lastEvaluatedRef.current = '';
       return;
    }

    if (mathExpression === lastEvaluatedRef.current) {
      return;
    }

    setIsEvaluating(true);
    setCalculationResult(null); // Ocultar resultado anterior mientras carga
    lastEvaluatedRef.current = mathExpression;

    const timer = setTimeout(() => {
      const result = solveEquation(mathExpression);
      if (result.success) {
        if (result.result === "Faltan valores...") {
          setCalculationResult({ steps: [], result: '', error: 'Introduce un problema matemático completo para que podamos resolverlo.' });
        } else {
          setCalculationResult({ steps: result.steps, result: result.result, alternativeResult: result.alternativeResult });
        }
      } else {
        setCalculationResult({ steps: [], result: '', error: 'Introduce un problema matemático completo para que podamos resolverlo.' });
      }
      setIsEvaluating(false);
    }, 1000); // Esperar 1 segundo

    return () => clearTimeout(timer);
  }, [mathInput.latex]);

  const [activePopup, setActivePopup] = useState<string | null>(null);

  const handleShowSolution = () => {
    if (calculationResult && !calculationResult.error) {
      navigation.navigate('Steps', {
        equation: cleanLatexToMath(mathInput.latex),
        steps: calculationResult.steps,
        result: calculationResult.result
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header Personalizado con Botón Interactivo */}
      <View style={styles.headerRow}>
        <Text style={styles.headerTitle}>Calculadora</Text>
        <TouchableOpacity 
          style={[styles.statusBadge, isModelDownloaded ? styles.statusBadgeActive : styles.statusBadgeInactive]}
          onPress={() => navigation.navigate('AIDownload')}
        >
          <Text style={styles.statusText}>
            {isModelDownloaded ? '🧠 IA Activa' : '⬇️ Descargar IA'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Todo el espacio superior clickeable para cerrar popups */}
      <TouchableWithoutFeedback onPress={() => setActivePopup(null)}>
        <View style={{ flex: 1 }}>
          {/* Área Superior: Math Display */}
          <MathDisplay latex={mathInput.latex} />

          {/* Línea divisora tipo Photomath */}
          <View style={styles.dividerContainer}>
            <View style={styles.dashedLine} />
          </View>

          {/* Área Central: Resultado y Cargando */}
          <View style={styles.resultsContainer}>
            {isEvaluating ? (
              <View style={styles.loadingContainer}>
                 <ActivityIndicator size="small" color="#0EA5E9" />
                 <Text style={styles.loadingText}>Calculando...</Text>
              </View>
            ) : calculationResult?.error ? (
              <View style={styles.errorBlock}>
                 <Text style={styles.errorIcon}>⚠️</Text>
                 <Text style={styles.errorText}>{calculationResult.error}</Text>
              </View>
            ) : calculationResult ? (
              <View style={styles.resultBlock}>
                <View style={styles.resultAccent} />
                <View>
                  <Text style={styles.resultText}>{calculationResult.result}</Text>
                  {calculationResult.alternativeResult && (
                    <Text style={{ fontSize: 16, color: '#6B7280', marginTop: 4, fontStyle: 'italic' }}>
                      {calculationResult.alternativeResult}
                    </Text>
                  )}
                </View>
              </View>
            ) : null}

            <View style={styles.spacer} />

            {/* Botón inferior encima del teclado */}
            {!isEvaluating && calculationResult && !calculationResult.error && (
              <View style={styles.buttonWrapper}>
                <TouchableOpacity style={styles.mainButton} onPress={handleShowSolution}>
                  <Text style={styles.mainButtonText}>Mostrar solución ➔</Text>
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </TouchableWithoutFeedback>

      {/* Área Inferior: Teclado Matemático */}
      <MathKeyboard 
        onInsert={mathInput.insert}
        onDelete={mathInput.removeLeft}
        onClear={mathInput.clear}
        onLeft={mathInput.moveCursorLeft}
        onRight={mathInput.moveCursorRight}
        activePopup={activePopup}
        onPopupChange={setActivePopup}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
    backgroundColor: '#FFFFFF',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  statusBadgeActive: {
    backgroundColor: '#DEF7EC',
  },
  statusBadgeInactive: {
    backgroundColor: '#FEF3C7',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
  },
  dividerContainer: {
    paddingHorizontal: 16,
    marginVertical: 10,
    height: 2,
    justifyContent: 'center',
  },
  dashedLine: {
    width: '100%',
    height: 0,
    borderBottomWidth: 1,
    borderColor: '#D1D5DB',
    borderStyle: 'dashed',
  },
  resultsContainer: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
  },
  loadingText: {
    marginLeft: 10,
    fontSize: 16,
    color: '#6B7280',
    fontStyle: 'italic',
  },
  resultBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
  },
  resultAccent: {
    width: 4,
    height: 30,
    backgroundColor: '#0EA5E9',
    marginRight: 12,
    borderRadius: 2,
  },
  resultText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  spacer: {
    flex: 1,
  },
  buttonWrapper: {
    alignItems: 'center',
    paddingBottom: 20,
  },
  mainButton: {
    backgroundColor: '#0EA5E9', // Azul clarito
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 25,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  mainButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  errorBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 10,
    paddingHorizontal: 10,
  },
  errorIcon: {
    fontSize: 22,
    marginRight: 12,
  },
  errorText: {
    flex: 1,
    fontSize: 15,
    color: '#6B7280', 
    lineHeight: 20,
  },
});

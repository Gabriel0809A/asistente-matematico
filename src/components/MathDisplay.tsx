import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import Katex from 'react-native-katex';

interface MathDisplayProps {
  latex: string;
}

const KATEX_INLINE_STYLE = `
  html, body { 
    margin: 0; 
    padding: 0; 
    display: flex; 
    justify-content: flex-start; 
    align-items: center; 
    height: 100%;
    background-color: white;
  }
  .katex {
    font-size: 16px !important;
  }
  /* Parpadeo confiable: usamos la clase mathbf que inyectamos al cursor */
  .mathbf {
    animation: blink 1.2s step-end infinite;
  }

  /* Subrayado punteado confiable: usando un gradiente repetitivo para forzar los guiones y evitar fallos del motor de bordes */
  .katex-underline .underline-line, .katex-underline .rule {
    border-bottom: none !important;
    border-top: none !important;
    height: 3px !important;
    width: 100% !important;
    display: inline-block !important;
    background-color: transparent !important;
    background-image: repeating-linear-gradient(to right, #0EA5E9 0, #0EA5E9 4px, transparent 4px, transparent 8px) !important;
  }

  @keyframes blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0; }
  }
`;

export const MathDisplay = React.memo(({ latex }: MathDisplayProps) => {
  // Preprocesar el LaTeX solo para visualización
  let visualLatex = latex;
  
  // 1. Mostrar cuadritos en bloques vacíos
  visualLatex = visualLatex.replace(/\{\}/g, '{\\square}');
  visualLatex = visualLatex.replace(/\[\]/g, '[\\square]');
  
  // 2. Prevenir errores de KaTeX con exponentes sin base y mostrar cuadrito
  visualLatex = visualLatex.replace(/(^|[+\-=\(\/]|\\cdot\s*|\\div\s*)\^/g, '$1\\square^');
  
  // 3. Subrayado tipo Photomath para el número o variable activa bajo el cursor
  visualLatex = visualLatex.replace(/([a-zA-Z0-9\.]*)(\\mathbf\{\\textcolor\{#0EA5EA\}\{\|\}\})([a-zA-Z0-9\.]*)/g, (match, p1, p2, p3) => {
    if (!p1 && !p3) return match;
    return `\\textcolor{#0EA5E9}{\\underline{\\textcolor{#111827}{${p1}${p2}${p3}}}}`;
  });

  // 4. Cursor con línea en espacios vacíos indicando dónde escribir
  // Usamos negative lookahead para que no aparezca la rayita si inmediatamente después hay un número o variable
  visualLatex = visualLatex.replace(/(^|[+\-=\(\[\{\/]|\\cdot\s*|\\div\s*)(\\mathbf\{\\textcolor\{#0EA5EA\}\{\|\}\})(?![a-zA-Z0-9\.])/g, '$1$2\\textcolor{#0EA5E9}{\\underline{\\phantom{x}}}');

  return (
    <View style={styles.container}>
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        bounces={false}
      >
        <View style={styles.katexWrapper}>
          <Katex
            expression={visualLatex}
            style={styles.katex}
            displayMode={false}
            throwOnError={false}
            errorColor="#111827"
            inlineStyle={KATEX_INLINE_STYLE}
          />
        </View>
      </ScrollView>
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    height: 100,
    paddingVertical: 16,
    paddingHorizontal: 20,
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'flex-start',
    minWidth: '100%',
  },
  katexWrapper: {
    width: 2000, // Ancho enorme para que el WebView nunca rompa la línea y permita scroll horizontal
  },
  katex: {
    height: 80,
    width: 2000,
  }
});

import { useState, useCallback, useMemo } from 'react';

export const useMathInput = () => {
  const [state, setState] = useState({ value: '', cursor: 0 });

  const insert = useCallback((text: string, cursorOffset: number = text.length) => {
    setState(prev => {
      const before = prev.value.slice(0, prev.cursor);
      const after = prev.value.slice(prev.cursor);
      return {
        value: before + text + after,
        cursor: prev.cursor + cursorOffset
      };
    });
  }, []);

  const removeLeft = useCallback(() => {
    setState(prev => {
      if (prev.cursor === 0) return prev;
      
      const before = prev.value.slice(0, prev.cursor);
      const after = prev.value.slice(prev.cursor);
      
      let deleteCount = 1;
      let deleteAfter = 0;
      let moveLeft = 1;
      
      if (before.endsWith('\\cdot ')) { deleteCount = 6; moveLeft = 6; }
      else if (before.endsWith('\\div ')) { deleteCount = 5; moveLeft = 5; }
      else if (before.endsWith('\\frac{}{}')) { deleteCount = 9; moveLeft = 9; }
      else if (before.endsWith('\\sqrt{}')) { deleteCount = 7; moveLeft = 7; }
      else if (before.endsWith('\\sqrt[]{}')) { deleteCount = 9; moveLeft = 9; }
      else if (before.endsWith('^{}')) { deleteCount = 3; moveLeft = 3; }
      else if (before.endsWith('| |')) { deleteCount = 3; moveLeft = 3; }
      else if (before.endsWith('}')) { deleteCount = 0; moveLeft = 1; }
      else if (before.endsWith(']')) { deleteCount = 0; moveLeft = 1; }
      else if (before.endsWith('}{')) { deleteCount = 0; moveLeft = 2; }
      else if (before.endsWith(']{')) { deleteCount = 0; moveLeft = 2; }
      else if (before.endsWith('\\frac{') && after.startsWith('}{}')) { deleteCount = 6; moveLeft = 6; deleteAfter = 3; }
      else if (before.endsWith('\\sqrt{') && after.startsWith('}')) { deleteCount = 6; moveLeft = 6; deleteAfter = 1; }
      else if (before.endsWith('\\sqrt[') && after.startsWith(']{}')) { deleteCount = 6; moveLeft = 6; deleteAfter = 3; }
      else if (before.endsWith('^{') && after.startsWith('}')) { deleteCount = 2; moveLeft = 2; deleteAfter = 1; }
      else if (before.endsWith('| ') && after.startsWith('|')) { deleteCount = 2; moveLeft = 2; deleteAfter = 1; }
      else if (before.endsWith('\\frac{') || before.endsWith('\\sqrt{') || before.endsWith('\\sqrt[') || before.endsWith('^{') || before.endsWith('| ')) { deleteCount = 0; moveLeft = 0; }
      
      const newBefore = before.slice(0, before.length - deleteCount);
      const newAfter = after.slice(deleteAfter);
      
      return {
        value: newBefore + newAfter,
        cursor: prev.cursor - moveLeft
      };
    });
  }, []);

  const clear = useCallback(() => {
    setState({ value: '', cursor: 0 });
  }, []);

  const moveCursorLeft = useCallback(() => {
    setState(prev => {
      const before = prev.value.slice(0, prev.cursor);
      let moveLeft = 1;
      if (before.endsWith('}{')) moveLeft = 2;
      else if (before.endsWith(']{')) moveLeft = 2;
      else if (before.endsWith('\\frac{')) moveLeft = 6;
      else if (before.endsWith('\\sqrt{')) moveLeft = 6;
      else if (before.endsWith('\\sqrt[')) moveLeft = 6;
      else if (before.endsWith('^{')) moveLeft = 2;
      else if (before.endsWith('}')) moveLeft = 1;
      else if (before.endsWith(']')) moveLeft = 1;
      else if (before.endsWith('\\cdot ')) moveLeft = 6;
      else if (before.endsWith('\\div ')) moveLeft = 5;
      else if (before.endsWith('| ')) moveLeft = 2;
      
      return { ...prev, cursor: Math.max(0, prev.cursor - moveLeft) };
    });
  }, []);

  const moveCursorRight = useCallback(() => {
    setState(prev => {
      const after = prev.value.slice(prev.cursor);
      let moveRight = 1;
      if (after.startsWith('}{')) moveRight = 2;
      else if (after.startsWith(']{')) moveRight = 2;
      else if (after.startsWith('\\frac{')) moveRight = 6;
      else if (after.startsWith('\\sqrt{')) moveRight = 6;
      else if (after.startsWith('\\sqrt[')) moveRight = 6;
      else if (after.startsWith('^{')) moveRight = 2;
      else if (after.startsWith('}')) moveRight = 1;
      else if (after.startsWith(']')) moveRight = 1;
      else if (after.startsWith('\\cdot ')) moveRight = 6;
      else if (after.startsWith('\\div ')) moveRight = 5;
      else if (after.startsWith('| ')) moveRight = 2;
      
      return { ...prev, cursor: Math.min(prev.value.length, prev.cursor + moveRight) };
    });
  }, []);

  /**
   * Representación en formato LaTeX, inyectando un indicador visual para el cursor.
   * Usaremos un \vert coloreado para representar el cursor parpadeante.
   */
  const latex = useMemo(() => {
    const before = state.value.slice(0, state.cursor);
    const after = state.value.slice(state.cursor);
    // Usamos \mathbf para envolver el cursor. Esto generará la clase CSS '.mathbf' 
    // que interceptamos en MathDisplay para hacer parpadear solo el cursor.
    return `${before}\\mathbf{\\textcolor{#0EA5EA}{|}}${after}`;
  }, [state.value, state.cursor]);

  const plainText = useMemo(() => {
    let pt = state.value;
    
    // Transformaciones básicas de operadores
    pt = pt.replace(/\\cdot/g, '*');
    pt = pt.replace(/\\times/g, '*');
    pt = pt.replace(/\\div/g, '/');
    
    // Transformación heurística muy simple de fracciones \frac{a}{b} a (a)/(b)
    pt = pt.replace(/\\frac{([^}]*)}{([^}]*)}/g, '($1)/($2)');
    
    // Transformación de raíces
    pt = pt.replace(/\\sqrt{([^}]*)}/g, 'sqrt($1)');
    
    // Transformación de exponentes básicos
    pt = pt.replace(/\\^{([^}]*)}/g, '^($1)');
    
    return pt;
  }, [state.value]);

  return {
    value: state.value,
    cursor: state.cursor,
    latex,
    plainText,
    insert,
    removeLeft,
    clear,
    moveCursorLeft,
    moveCursorRight
  };
};

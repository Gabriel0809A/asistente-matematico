import { evaluate, format, parse, rationalize, fraction } from 'mathjs';
import mathsteps from 'mathsteps';

interface SolveResult {
  success: boolean;
  result: string;
  alternativeResult?: string;
  steps: string[];
  error?: string;
}

// Helper para convertir decimales a fracción si es posible
const getFractionStr = (val: number): string | null => {
  if (Number.isInteger(val)) return null;
  try {
    const f: any = fraction(val);
    const d = Number(f.d);
    const n = Number(f.n);
    if (d !== 1 && d < 10000) {
      return `${f.s === -1 ? '-' : ''}${n}/${d}`;
    }
  } catch (e) {}
  return null;
};

// Helper para intentar resolver ecuaciones lineales y cuadráticas si mathsteps falla
const solvePolynomialFallback = (expression: string): SolveResult | null => {
  try {
    const parts = expression.split('=');
    if (parts.length !== 2) return null;
    
    const exprString = `(${parts[0]}) - (${parts[1]})`;
    let expr;
    try {
      expr = rationalize(exprString);
    } catch (e) {
      return null;
    }
    
    const node = parse(expr.toString());
    const symbols = new Set<string>();
    node.traverse(function (n: any) {
      if (n.isSymbolNode && n.name !== 'i' && n.name !== 'e' && n.name !== 'pi') {
        symbols.add(n.name);
      }
    });
    
    if (symbols.size > 1) return null;
    const variable = symbols.size === 1 ? Array.from(symbols)[0] : 'x';
    
    const code = node.compile();
    const c = code.evaluate({ [variable]: 0 });
    const at1 = code.evaluate({ [variable]: 1 });
    const atMinus1 = code.evaluate({ [variable]: -1 });
    
    const a = ((at1 - c) + (atMinus1 - c)) / 2;
    const b = (at1 - c) - a;
    
    const at2 = code.evaluate({ [variable]: 2 });
    if (Math.abs(at2 - (a*4 + b*2 + c)) > 1e-7) return null; // No es un polinomio de grado <= 2
    
    const steps: string[] = [];
    steps.push(`Ecuación inicial: ${expression}`);
    steps.push(`Igualamos a cero: ${expr.toString()} = 0`);
    
    // Caso lineal
    if (Math.abs(a) < 1e-7) {
      if (Math.abs(b) < 1e-7) {
         if (Math.abs(c) < 1e-7) {
             return { success: true, result: 'Infinitas soluciones', steps: [...steps, '0 = 0 es verdadero para cualquier valor.'] };
         }
         return { success: true, result: 'Sin solución', steps: [...steps, 'Llegamos a una contradicción matemática.'] };
      }
      
      let root = -c / b;
      if (Math.abs(root) < 1e-10) root = 0;
      
      steps.push(`Ecuación lineal: ${format(b, {precision: 5})}*${variable} + ${format(c, {precision: 5})} = 0`);
      steps.push(`Despejamos ${variable}: ${variable} = ${format(-c, {precision: 5})} / ${format(b, {precision: 5})}`);
      
      const res = format(root, {precision: 5});
      const result = `${variable} = ${res}`;
      steps.push(`Solución: ${result}`);
      
      let alternativeResult: string | undefined = undefined;
      const frac = getFractionStr(root);
      if (frac) {
         alternativeResult = `Forma alternativa: ${variable} = ${frac}`;
         steps.push(alternativeResult);
      }
      
      return { success: true, result, alternativeResult, steps };
    }
    
    // Caso cuadrático
    steps.push(`Identificamos coeficientes de grado 2: a = ${format(a, {precision: 5})}, b = ${format(b, {precision: 5})}, c = ${format(c, {precision: 5})}`);
    
    const discriminant = b*b - 4*a*c;
    steps.push(`Discriminante (b² - 4ac) = ${format(discriminant, {precision: 5})}`);
    
    if (discriminant < 0) {
      return { success: true, result: 'Sin solución real', steps: [...steps, 'La raíz cuadrada de un número negativo no es un número real.'] };
    }
    
    let root1 = (-b + Math.sqrt(discriminant)) / (2*a);
    let root2 = (-b - Math.sqrt(discriminant)) / (2*a);
    
    if (Math.abs(root1) < 1e-10) root1 = 0;
    if (Math.abs(root2) < 1e-10) root2 = 0;
    
    const res1 = format(root1, {precision: 5});
    const res2 = format(root2, {precision: 5});
    
    steps.push(`Aplicamos fórmula general: ${variable} = (-b ± √discriminante) / 2a`);
    
    let result = '';
    let alternativeResult: string | undefined = undefined;
    if (Math.abs(root1 - root2) < 1e-10) {
      result = `${variable} = ${res1}`;
      steps.push(`Única solución: ${result}`);
      const frac = getFractionStr(root1);
      if (frac) {
        alternativeResult = `Forma alternativa: ${variable} = ${frac}`;
        steps.push(alternativeResult);
      }
    } else {
      result = `${variable}₁ = ${res1} \n${variable}₂ = ${res2}`;
      steps.push(`Dos soluciones reales: ${result.replace('\n', ', ')}`);
      
      const frac1 = getFractionStr(root1);
      const frac2 = getFractionStr(root2);
      if (frac1 || frac2) {
         alternativeResult = `Forma alternativa: ${variable}₁ = ${frac1 || res1}, ${variable}₂ = ${frac2 || res2}`;
         steps.push(alternativeResult);
      }
    }
    
    return { success: true, result, alternativeResult, steps };
  } catch (e) {
    return null;
  }
};

const translateChangeType = (changeType: string): string => {
  const translations: Record<string, string> = {
    SUBTRACT_FROM_BOTH_SIDES: "Restar a ambos lados",
    ADD_TO_BOTH_SIDES: "Sumar a ambos lados",
    DIVIDE_FROM_BOTH_SIDES: "Dividir en ambos lados",
    MULTIPLY_BOTH_SIDES: "Multiplicar en ambos lados",
    SIMPLIFY_LEFT_SIDE: "Simplificar el lado izquierdo",
    SIMPLIFY_RIGHT_SIDE: "Simplificar el lado derecho",
    SIMPLIFY_ARITHMETIC: "Operar aritmética",
    SIMPLIFY_FRACTION: "Simplificar fracción",
    FACTOR_DIFFERENCE_OF_SQUARES: "Diferencia de cuadrados",
    FACTOR_SUM_PRODUCT_RULE: "Factorización de trinomios",
    FIND_ROOTS: "Obtener las soluciones",
    RESOLVE_DOUBLE_MINUS: "Resolver doble negativo",
    CANCEL_MINUS: "Cancelar signos negativos",
    MULTIPLY_BY_ZERO: "Multiplicar por cero",
    REMOVE_ADDING_ZERO: "Eliminar el cero",
    GROUP_TERMS_BY_ROOT: "Agrupar términos",
    COLLECT_LIKE_TERMS: "Agrupar términos semejantes",
    ADD_POLYNOMIAL_TERMS: "Sumar términos semejantes",
    MULTIPLY_POLYNOMIAL_TERMS: "Multiplicar términos polinomiales",
    REARRANGE_COEFF: "Ordenar ecuación",
    DISTRIBUTE_NEGATIVE_ONE: "Distribuir signo negativo",
    DISTRIBUTE: "Propiedad distributiva",
    EVALUATE_CALCULUS: "Evaluar"
  };
  return translations[changeType] || "Siguiente paso";
};

/**
 * Limpia y traduce sintaxis LaTeX cruda a una cadena que mathjs/mathsteps pueda entender
 */
export const cleanLatexToMath = (latex: string): string => {
  let cleaned = latex;
  
  // Limpieza visual del cursor
  cleaned = cleaned.replace(/\\mathbf\{\\textcolor\{.*?\}\{\|\}\}/g, '');
  cleaned = cleaned.replace(/\\textcolor\{.*?\}\{\|\}/g, '');
  cleaned = cleaned.replace('\\textcolor{#0EA5E9}{|}', '');
  cleaned = cleaned.replace(/\\vert{}/g, '');
  
  // Operadores
  cleaned = cleaned.replace(/\\cdot/g, '*');
  cleaned = cleaned.replace(/\\times/g, '*');
  cleaned = cleaned.replace(/\\div/g, '/');
  
  // Fracciones mixtas: "2 \frac{1}{2}" -> "(2 + \frac{1}{2})"
  // Buscamos un número entero seguido inmediatamente por una fracción LaTeX
  cleaned = cleaned.replace(/(\d+)\s*\\frac{([^{}]+)}{([^{}]+)}/g, '($1 + \\frac{$2}{$3})');

  // Resolvemos los bloques anidados desde adentro hacia afuera
  let prev = '';
  while (prev !== cleaned) {
    prev = cleaned;
    
    // Convertir fracciones básicas \frac{a}{b} -> (a)/(b)
    cleaned = cleaned.replace(/\\frac{([^{}]+)}{([^{}]+)}/g, '($1)/($2)');
    
    // Raíces n-ésimas \sqrt[n]{a} -> nthRoot(a, n)
    cleaned = cleaned.replace(/\\sqrt\[([^\]]+)\]{([^{}]+)}/g, 'nthRoot($2, $1)');
    
    // Raíces cuadradas \sqrt{a} -> sqrt(a)
    cleaned = cleaned.replace(/\\sqrt{([^{}]+)}/g, 'sqrt($1)');
    
    // Valor absoluto |a| -> abs(a)
    cleaned = cleaned.replace(/\|([^|]+)\|/g, 'abs($1)');
    
    // Exponentes ^{2} -> ^(2)
    cleaned = cleaned.replace(/\^{([^{}]+)}/g, '^($1)');
  }
  
  return cleaned.trim();
};

/**
 * Resuelve ecuaciones o evalúa expresiones usando el motor de 'mathsteps' y 'mathjs'.
 */
export const solveEquation = (expression: string): SolveResult => {
  const steps: string[] = [];
  
  // Validar todos los casos posibles de bloques incompletos, vacíos o colgantes
  if (
    expression.includes('\\') || 
    expression.includes('{}') || 
    expression.includes('{ }') ||
    expression.includes('()') ||
    expression.includes('( )') ||
    expression.includes('| |') || 
    expression.includes('||') ||
    /(^|[+\-/*=(])\s*\^\(/.test(expression) || // Exponente sin base
    /[+\-/*=]\s*$/.test(expression) || // Operador colgando al final (ej. "2 + ")
    /^[/*=]/.test(expression) // Operador inválido al inicio (ej. "* 2")
  ) {
    return { success: true, result: "Faltan valores...", steps: ["La expresión matemática está incompleta."] };
  }

  try {
    const isEquation = expression.includes('=');
    
    if (isEquation) {
       // 1. Usar mathsteps primero (ideal para ecuaciones lineales paso a paso)
       let solutionSteps: any[] = [];
       try {
         solutionSteps = mathsteps.solveEquation(expression) || [];
       } catch (e) {
         solutionSteps = [];
       }

       if (solutionSteps.length > 0) {
         steps.push(`Ecuación inicial: ${solutionSteps[0].oldEquation?.ascii() || expression}`);
         
         const transpositions = new Map<number, string>();

         for (let i = 0; i < solutionSteps.length; i++) {
           const step = solutionSteps[i];
           const type = step.changeType;
           
           // Verificar si es una operación a ambos lados que podemos omitir a favor de un "despeje" directo
           const isVerboseBothSides = ['SUBTRACT_FROM_BOTH_SIDES', 'ADD_TO_BOTH_SIDES', 'DIVIDE_FROM_BOTH_SIDES', 'MULTIPLY_BOTH_SIDES', 'MULTIPLY_TO_BOTH_SIDES'].includes(type);
           
           if (isVerboseBothSides) {
             const nextStep = solutionSteps[i+1];
             if (nextStep && ['SIMPLIFY_LEFT_SIDE', 'SIMPLIFY_RIGHT_SIDE', 'SIMPLIFY_FRACTION'].includes(nextStep.changeType)) {
               // Registrar el siguiente paso para que use un texto más humano de despeje sin mutar el objeto original
               transpositions.set(i+1, type);
               continue; // Omitir este paso redundante
             }
           }
           
           const newEq = step.newEquation?.ascii() || '';
           let translation = translateChangeType(type);
           
           if (transpositions.has(i)) {
             const origin = transpositions.get(i);
             if (origin === 'SUBTRACT_FROM_BOTH_SIDES' || origin === 'ADD_TO_BOTH_SIDES') {
               translation = 'Pasar término al otro lado';
             } else if (origin === 'DIVIDE_FROM_BOTH_SIDES') {
               translation = 'Pasar a dividir al otro lado';
             } else if (origin === 'MULTIPLY_BOTH_SIDES' || origin === 'MULTIPLY_TO_BOTH_SIDES') {
               translation = 'Pasar a multiplicar al otro lado';
             }
           }
           
           steps.push(`${translation}: ${newEq}`);
         }
         
         let finalResult = solutionSteps[solutionSteps.length - 1].newEquation?.ascii() || expression;
         let alternativeResult: string | undefined = undefined;
         
         // Convertir el resultado a decimal si es una fracción, poniéndolo como principal
         const parts = finalResult.split('=');
         if (parts.length === 2) {
           try {
             const evaluated = evaluate(parts[1].trim());
             if (typeof evaluated === 'number' && !Number.isInteger(evaluated)) {
                const decimalStr = format(evaluated, { precision: 5 });
                const decimalResult = `${parts[0].trim()} = ${decimalStr}`;
                steps.push(`Forma decimal: ${decimalResult}`);
                
                alternativeResult = `Forma alternativa: ${finalResult}`;
                steps.push(alternativeResult); // La fracción original
                finalResult = decimalResult;
             }
           } catch(e) {}
         }
         
         return { success: true, result: finalResult, alternativeResult, steps };
       }

       // 2. Si mathsteps no pudo (raíces, cuadráticas, o funciones complejas), usar nuestro solver como respaldo
       const fallbackResult = solvePolynomialFallback(expression);
       if (fallbackResult) {
         return fallbackResult;
       }

       return { success: true, result: expression, steps: ["Ecuación ya simplificada o no soportada matemáticamente."] };
       
    } else {
       // Intentar evaluar aritméticamente primero (ej. 2+3 = 5, sqrt(9) = 3)
       try {
         const arithmeticResult = evaluate(expression);
         // Si el resultado es un número y no un objeto complejo/nodo:
         if (typeof arithmeticResult === 'number' || typeof arithmeticResult === 'boolean') {
           const resStr = format(arithmeticResult, { precision: 10 });
           steps.push(`Resultado aritmético: ${resStr}`);
           
           let alternativeResult: string | undefined = undefined;
           if (typeof arithmeticResult === 'number') {
             const frac = getFractionStr(arithmeticResult);
             if (frac) {
               alternativeResult = `Forma alternativa: ${frac}`;
               steps.push(alternativeResult);
             }
           }
           
           return { success: true, result: resStr, alternativeResult, steps };
         }
       } catch (evalError) {
         // Falla si contiene variables como 'x', así que caemos al simplificador algebraico
       }

       // Simplificador algebraico para expresiones con variables (ej. 2x + 3x = 5x)
       const solutionSteps = mathsteps.simplifyExpression(expression);
       
       if (!solutionSteps || solutionSteps.length === 0) {
          return { success: true, result: expression, steps: ["Expresión ya simplificada."] };
       }

       solutionSteps.forEach((step: any, index: number) => {
         const oldEq = step.oldNode?.ascii() || '';
         const newEq = step.newNode?.ascii() || '';
         const translation = translateChangeType(step.changeType);
         
         if (index === 0) {
           steps.push(`Expresión inicial: ${oldEq}`);
         }
         
         steps.push(`${translation}: ${newEq}`);
       });

       const finalResult = solutionSteps[solutionSteps.length - 1].newNode?.ascii() || expression;
       return { success: true, result: finalResult, steps };
    }
  } catch (error: any) {
    return { success: false, result: '', steps, error: error.message || "Error desconocido al procesar la ecuación." };
  }
};

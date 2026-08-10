declare module 'mathsteps' {
  export interface MathNode {
    ascii: () => string;
  }
  
  export interface MathStep {
    oldEquation?: MathNode;
    newEquation?: MathNode;
    oldNode?: MathNode;
    newNode?: MathNode;
    changeType: string;
    substeps: MathStep[];
  }
  
  export function solveEquation(equation: string): MathStep[];
  export function simplifyExpression(expression: string): MathStep[];
}

export type RootStackParamList = {
  Calculator: undefined;
  AIDownload: undefined;
  Steps: {
    equation: string;
    steps: string[];
    result: string;
  };
  Explanation: {
    equation: string;
    steps: string[];
  };
};

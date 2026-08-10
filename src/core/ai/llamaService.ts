import { initLlama } from 'llama.rn';
import { checkModelExists, getModelPath } from '../../services/modelDownloader';

/**
 * Servicio para conectarse al modelo local LLM a través de llama.rn (llama.cpp en C++)
 */
export const generateExplanation = async (equation: string, steps: string[]): Promise<string> => {
  let context: any = null;
  
  try {
    // 1. Verificar que el archivo .gguf exista en el almacenamiento local
    const exists = await checkModelExists();
    if (!exists) {
      throw new Error('El modelo de IA local no está instalado en el dispositivo.');
    }

    // 2. Inicializar llama.rn con contexto pequeño y offloading a la GPU (n_gpu_layers: 99)
    context = await initLlama({
      model: getModelPath(),
      n_ctx: 1024,
      n_gpu_layers: 99, 
      use_mlock: true, // Intentar bloquear memoria para mayor velocidad
    });

    // 3. Construir un System Prompt muy estricto
    const systemPrompt = "Eres un tutor de matemáticas de secundaria. Explicas el POR QUÉ de los pasos que te darán. NUNCA cambies los números ni intentes calcular por ti mismo. Usa un tono amigable, didáctico y directo en un máximo de 2 párrafos.";
    const userPrompt = `Ecuación: ${equation}\n\nPasos del proceso:\n${steps.join('\n')}\n\nPor favor, explícame la lógica detrás de estos pasos de forma breve.`;

    // Formato ChatML (adecuado para variantes base Qwen)
    const prompt = `<|im_start|>system\n${systemPrompt}<|im_end|>\n<|im_start|>user\n${userPrompt}<|im_end|>\n<|im_start|>assistant\n`;

    // 4. Ejecutar la completación
    const response = await context.completion({
      prompt,
      n_predict: 350, // Limitar longitud para evitar explicaciones interminables y ahorrar batería
      temperature: 0.7,
      stop: ["<|im_end|>", "<|im_start|>"] // Detener antes de alucinaciones
    });

    return response.text.trim();
  } catch (error: any) {
    console.error("Error al generar explicación con LLM local:", error);
    throw new Error(error.message || 'Hubo un error inesperado al procesar la IA.');
  } finally {
    // 5. IMPORTANTE: Vaciar el modelo de la memoria RAM (imprescindible en móviles)
    if (context) {
      try {
        await context.release();
      } catch (e) {
        console.error("Error al liberar la memoria del LLM:", e);
      }
    }
  }
};

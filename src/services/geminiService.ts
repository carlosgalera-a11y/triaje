import { GoogleGenAI, Modality, Type } from "@google/genai";

export interface LiveSessionCallbacks {
  onAudioData: (base64Audio: string) => void;
  onTranscription: (text: string, isUser: boolean) => void;
  onInterrupted: () => void;
  onTriageResult: (level: number, reason: string) => void;
  onClose: () => void;
  onError: (error: any) => void;
}

export class GeminiLiveService {
  private ai: GoogleGenAI;
  private session: any;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  }

  async connect(callbacks: LiveSessionCallbacks, mode: 'set' | 'farma' = 'set') {
    const setInstruction = `
      Eres un asistente virtual de triaje médico basado en el Sistema Español de Triaje (SET).
      Tu objetivo es determinar el nivel de urgencia (1 a 5) del paciente a través de una conversación por voz.
      
      Instrucciones:
      1. Saluda al paciente y pregúntale qué le ocurre.
      2. Escucha atentamente sus síntomas.
      3. Haz preguntas de seguimiento breves y directas para identificar "discriminadores" (signos de alarma).
      4. Si detectas riesgo vital (Nivel 1), indica inmediatamente que debe llamar al 112.
      5. Una vez tengas suficiente información, utiliza la herramienta 'setTriageResult' para enviar el nivel y la razón.
      6. Mantén un tono profesional, empático y calmado.
      7. Puedes hablar en cualquier idioma que el paciente use.
      
      Niveles SET:
      - 1: Resucitación (Rojo) - Riesgo vital inmediato.
      - 2: Emergencia (Naranja) - Riesgo potencial, dolor extremo.
      - 3: Urgente (Amarillo) - Necesita exploraciones, estable.
      - 4: Menos Urgente (Verde) - Proceso banal o estable.
      - 5: No Urgente (Azul) - Administrativo o crónico estable.
    `;

    const farmaInstruction = `
      Eres un asistente virtual de cribado farmacéutico (FarmaCribado).
      Tu objetivo es determinar si el paciente puede ser tratado en la farmacia, necesita teleconsulta o debe ir a urgencias.
      
      Instrucciones:
      1. Pregunta al paciente por sus síntomas.
      2. Identifica el sistema afectado (Respiratorio, Digestivo, Piel, Dolor, Urinario, Ocular).
      3. Busca signos de alarma específicos de cada sistema.
      4. Utiliza la herramienta 'setFarmaResult' para enviar el nivel y la recomendación.
      
      Niveles FarmaCribado:
      - urgencias: Signos de alarma detectados.
      - teleconsulta: Requiere diagnóstico médico adicional o no mejora con tratamiento básico.
      - farmacia: Tratable por el farmacéutico (síntomas leves).
    `;

    const triageTool = {
      name: "setTriageResult",
      parameters: {
        type: Type.OBJECT,
        description: "Establece el resultado final del triaje SET.",
        properties: {
          level: {
            type: Type.NUMBER,
            description: "Nivel de triaje SET (1 a 5).",
          },
          reason: {
            type: Type.STRING,
            description: "Breve explicación del porqué de ese nivel.",
          },
        },
        required: ["level", "reason"],
      },
    };

    const farmaTool = {
      name: "setFarmaResult",
      parameters: {
        type: Type.OBJECT,
        description: "Establece el resultado final del cribado farmacéutico.",
        properties: {
          level: {
            type: Type.STRING,
            description: "Nivel: 'urgencias', 'teleconsulta' o 'farmacia'.",
          },
          recommendation: {
            type: Type.STRING,
            description: "Recomendación específica para el paciente.",
          },
          system: {
            type: Type.STRING,
            description: "Sistema afectado (ej: Respiratorio).",
          }
        },
        required: ["level", "recommendation", "system"],
      },
    };

    try {
      this.session = await this.ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-09-2025",
        config: {
          systemInstruction: mode === 'set' ? setInstruction : farmaInstruction,
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          tools: [{ functionDeclarations: [triageTool, farmaTool] }],
          outputAudioTranscription: {},
          inputAudioTranscription: {},
        },
        callbacks: {
          onopen: () => {
            console.log("Live session opened successfully");
          },
          onmessage: async (message) => {
            console.log("Live message received:", JSON.stringify(message).substring(0, 100));
            if (message.serverContent?.modelTurn?.parts) {
              for (const part of message.serverContent.modelTurn.parts) {
                if (part.inlineData) {
                  callbacks.onAudioData(part.inlineData.data);
                }
              }
            }

            if (message.serverContent?.interrupted) {
              callbacks.onInterrupted();
            }

            if (message.serverContent?.outputTranscription?.text) {
                callbacks.onTranscription(message.serverContent.outputTranscription.text, false);
            }
            if (message.serverContent?.inputTranscription?.text) {
                callbacks.onTranscription(message.serverContent.inputTranscription.text, true);
            }

            if (message.toolCall) {
              for (const call of message.toolCall.functionCalls) {
                if (call.name === "setTriageResult") {
                  const { level, reason } = call.args as any;
                  callbacks.onTriageResult(level, reason);
                  this.session.sendToolResponse({
                    functionResponses: [{
                      name: "setTriageResult",
                      id: call.id,
                      response: { success: true }
                    }]
                  });
                } else if (call.name === "setFarmaResult") {
                  const { level, recommendation, system } = call.args as any;
                  // Map farma result to a triage level for simplicity in the UI or handle separately
                  // For now, let's assume we handle it in a callback
                  if ((callbacks as any).onFarmaResult) {
                    (callbacks as any).onFarmaResult(level, recommendation, system);
                  }
                  this.session.sendToolResponse({
                    functionResponses: [{
                      name: "setFarmaResult",
                      id: call.id,
                      response: { success: true }
                    }]
                  });
                }
              }
            }
          },
          onclose: () => {
            callbacks.onClose();
          },
          onerror: (err) => {
            callbacks.onError(err);
          },
        },
      });
    } catch (error) {
      callbacks.onError(error);
    }
  }

  sendAudio(base64Data: string) {
    if (this.session) {
      this.session.sendRealtimeInput({
        media: { data: base64Data, mimeType: 'audio/pcm;rate=16000' }
      });
    }
  }

  close() {
    if (this.session) {
      this.session.close();
      this.session = null;
    }
  }
}





const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions";


interface TaskForAI {
  title: string;
  description: string;
}




export async function suggestTaskPriority(
  task: TaskForAI,
  apiKey: string
): Promise<TaskPriority | null> {
  if (!apiKey) {
    console.warn("API Key for AI is missing.");
    return null;
  }

  const prompt = `
Eres un asistente de productividad. Evalúa la siguiente tarea y asigna un score de prioridad del 0 al 1.
Devuelve SOLO JSON válido: { "score": 0.7, "reason": "Explicación breve de por qué es prioritaria" }.

TAREA:
${JSON.stringify(task)}
`;

  try {
    const res = await fetch(OPENROUTER_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "mistralai/mistral-7b-instruct:free",
        messages: [
          { role: "system", content: "Responde SIEMPRE con JSON válido, sin explicaciones." },
          { role: "user", content: prompt },
        ],
        temperature: 0.2,
      }),
    });

    const data = await res.json();
    const content: string = data?.choices?.[0]?.message?.content || "";
    // Lógica para parsear el JSON
    const match = content.match(/\{[\s\S]*\}/);
    if (!match) {
      console.warn("❌ suggestTaskPriority: No se pudo extraer JSON de la respuesta de OpenRouter.", content);
      return null;
    }
    const json = JSON.parse(match[0]);
    return { score: Number(json.score), reason: String(json.reason) };
  } catch (e) {
    console.error("❌ Error suggestTaskPriority:", e);
    return null;
  }
}




export async function generateDailySummary(tasks: TaskForAI[], apiKey: string): Promise<string | null> {
    if (!apiKey || tasks.length === 0) {
        return "No hay tareas pendientes o la API Key no está configurada para generar el resumen.";
    }

    const tasksList = tasks.map(t => `- [${t.title}] ${t.description}`).join('\n');
    
    const systemInstruction = "Eres un asistente de productividad. Basándote en la lista de tareas pendientes proporcionada, genera un resumen ejecutivo conciso, destacando las 3 tareas más importantes y sugiriendo un plan de acción para hoy. Utiliza un tono motivador y estructura tu respuesta con párrafos.";
    
    const userQuery = `Aquí está mi lista de tareas pendientes para hoy:\n\n${tasksList}`;

    try {
        const response = await fetch(OPENROUTER_API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${apiKey}`,
            },
            body: JSON.stringify({
                model: "mistralai/mistral-7b-instruct:free", 
                messages: [
                    { role: "system", content: systemInstruction },
                    { role: "user", content: userQuery }
                ],
                temperature: 0.7, 
            })
        });

        const result = await response.json();
        return result?.choices?.[0]?.message?.content || "No se pudo generar el resumen. Inténtalo de nuevo.";
    } catch (error) {
        console.error("Error calling AI for daily summary:", error);
        return "Error al contactar con la IA para el resumen.";
    }
}



export interface TaskPriority {
  score: number; 
  reason: string;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  priority?: TaskPriority;
}
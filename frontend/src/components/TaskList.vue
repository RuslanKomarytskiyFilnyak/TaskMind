<template>

  <div class="page-wrapper">
   
    <header class="app-header">
   
      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="brainGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" style="stop-color:#7B68EE;stop-opacity:1" />
            <stop offset="100%" style="stop-color:#3B82F6;stop-opacity:1" />
          </linearGradient>
        </defs>
        <path d="M12 2C6.477 2 2 6.477 2 12s4.477 10 10 10 10-4.477 10-10S17.523 2 12 2zM12 4c4.418 0 8 3.582 8 8 0 4.418-3.582 8-8 8-4.418 0-8-3.582-8-8 0-4.418 3.582-8 8-8zM12 6c-2.76 0-5 2.24-5 5h10c0-2.76-2.24-5-5-5zM7 12c0 1.657 1.343 3 3 3h4c1.657 0 3-1.343 3-3H7zm3 5c-1.657 0-3-1.343-3-3h6c0 1.657-1.343 3-3 3z" fill="url(#brainGradient)"/>
      </svg>
      <div class="app-name">TaskMind</div>
    </header>

    <div class="container">
      <h2 class="title">Task List</h2>

     
      <div class="filter-tabs">
        <button @click="fetchTasks()" :class="{ active: filter === null }" class="filter-button">Todas</button>
        <button @click="fetchTasks(true)" :class="{ active: filter === true }" class="filter-button">Completadas</button>
        <button @click="fetchTasks(false)" :class="{ active: filter === false }" class="filter-button">Incompletas</button>
      </div>

     
      <div class="ai-actions">
        <button class="ai-summary-button" @click="dailySummary" :disabled="tasks.length === 0">
          Resumen Diario con IA
        </button>
      </div>

     
      <div v-if="summaryText" class="daily-summary">
        <div class="summary-header">
          📅 {{ summaryDate }}
        </div>
        <div class="summary-content">
          {{ summaryText }}
        </div>
      </div>

    
      <ul class="task-list">
        <li v-for="task in tasks" :key="task.id" class="task-item">
          <div class="task-info">
            <span class="task-bullet" :style="{ background: task.completed ? '#10b981' : '#3B82F6' }"></span>
            <div>
              <div class="task-title" :class="{ completed: task.completed }">
                {{ task.title }}
              </div>
              <div class="task-description">
                {{ task.description }}
              </div>
            </div>
          </div>
          
          <div class="task-actions">
            <span class="priority-badge" :style="{ background: getPriorityColor(task.priority?.score) }">
              {{ Math.round((task.priority?.score || 0) * 100) }}%
            </span>
            <!-- Se fusionan los botones en uno solo para mejor diseño en lista -->
            <button @click="toggleComplete(task)" :class="{ 'btn-toggle-complete': !task.completed, 'btn-toggle-undo': task.completed }">
              {{ task.completed ? 'Deshacer' : 'Completar' }}
            </button>
            <button @click="deleteTask(task.id)" class="btn-delete">
              Eliminar
            </button>
          </div>
        </li>
      </ul>

      <h3 class="subtitle">Create New Task</h3>
      <div class="new-task-form">
        <div class="input-group">
          <label for="newTitle">Title</label>
          <input id="newTitle" v-model="newTitle" placeholder="Enter task title..." />
        </div>
        <div class="input-group">
          <label for="newDescription">Description</label>
          <input id="newDescription" v-model="newDescription" placeholder="Enter task description..." />
        </div>
        
       
        <button @click="createTask" class="add-task-button">
          + Add Task
          <span class="press-hint">Press <kbd>⌘</kbd> + <kbd>Enter</kbd> to add task quickly</span>
        </button>
      </div>

  
      <div class="stats-footer">
        <div class="stat-item">
          <div class="stat-value">{{ tasks.length }}</div>
          <div class="stat-label">Total Tasks</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ tasks.filter(t => t.completed).length }}</div>
          <div class="stat-label">Completed</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ tasks.filter(t => !t.completed).length }}</div>
          <div class="stat-label">Pending</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts">
import { defineComponent, ref, onMounted } from "vue";
// Nota: La importación de TaskPriority debe ser absoluta o relativa a la estructura de tu proyecto.
// Asumo que 'TaskIA' es donde están las funcionalidades de IA.
// Mantenemos la estructura original del script para no romper la lógica.
import { TaskPriority } from "../utils/TaskIA";

const API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;

interface Task {
  id: number;
  title: string;
  description: string;
  completed: boolean;
  priority?: TaskPriority;
}

export default defineComponent({
  name: "TaskList",
  setup() {
    const tasks = ref<Task[]>([]);
    const newTitle = ref("");
    const newDescription = ref("");
    const filter = ref<boolean | null>(null);

   
    const summaryText = ref("");
    const summaryDate = ref("");

   
    function getPriorityColor(score: number | undefined) {
      if (score === undefined) return "#444"; // Gris oscuro para no definido
      if (score > 0.7) return "#ef4444"; // roja alta
      if (score > 0.4) return "#f59e0b"; // naranja media
      return "#10b981"; // verde baja
    }

   
    const fetchTasks = async (completed?: boolean) => {
      filter.value = completed ?? null;
      let url = "http://127.0.0.1:4567/tasks";
      if (completed !== undefined) url += `?completed=${completed}`;
      
      try {
        const res = await fetch(url);
        const fetchedTasks: Task[] = await res.json();
        
        //  prioridad solo en frontend
       
        tasks.value = fetchedTasks.map(t => ({
          ...t,
          priority: t.priority || { 
            score: Math.random(), 
            reason: "Simulado" 
          }
        })).sort((a, b) => (b.priority?.score || 0) - (a.priority?.score || 0)); // Ordenar por score
        
      } catch (e) {
        console.error("Error fetching tasks:", e);
        
      }
    };

  
    const createTask = async () => {
      if (!newTitle.value.trim()) return; // No alert()
      const res = await fetch("http://127.0.0.1:4567/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: newTitle.value, description: newDescription.value }),
      });
      const task: Task = await res.json();
      
     
      const newTaskWithPriority: Task = {
        ...task,
        priority: { score: Math.random(), reason: "Simulado" }
      };

      tasks.value.unshift(newTaskWithPriority); 
      newTitle.value = "";
      newDescription.value = "";
    };

   
    const toggleComplete = async (task: Task) => {
      const res = await fetch(`http://127.0.0.1:4567/tasks/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ completed: !task.completed }),
      });
      const updatedTask = await res.json();
      const index = tasks.value.findIndex((t) => t.id === task.id);
      
      // Actualizar la tarea, manteniendo la prioridad simulada
      if (index !== -1) {
        tasks.value[index] = { ...updatedTask, priority: task.priority };
      }
    };

  
    const deleteTask = async (id: number) => {
      await fetch(`http://127.0.0.1:4567/tasks/${id}`, { method: "DELETE" });
      tasks.value = tasks.value.filter((t) => t.id !== id);
    };

   
    const dailySummary = async () => {
      const pending = tasks.value.filter(t => !t.completed).map(t => t.title);
      const completed = tasks.value.filter(t => t.completed).map(t => t.title);
      const prompt = `
Genera un resumen breve de estas tareas:
Pendientes: ${pending.join(", ")}
Completadas: ${completed.join(", ")}
Solo texto breve.
`;

      try {
        const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${API_KEY}`,
          },
          body: JSON.stringify({
            model: "mistralai/mistral-7b-instruct:free",
            messages: [
              { role: "system", content: "Responde solo con texto breve y claro." },
              { role: "user", content: prompt },
            ],
            temperature: 0.5,
          }),
        });
        const data = await res.json();
        summaryText.value = data?.choices?.[0]?.message?.content || "No se pudo generar resumen";
        const now = new Date();
        summaryDate.value = `${now.toLocaleDateString()} ${now.toLocaleTimeString()}`;
      } catch (e) {
        console.error("Error resumen diario:", e);
        summaryText.value = "Error al generar resumen";
        const now = new Date();
        summaryDate.value = `${now.toLocaleDateString()} ${now.toLocaleTimeString()}`;
      }
    };

    onMounted(() => fetchTasks());

    return {
      tasks,
      newTitle,
      newDescription,
      createTask,
      toggleComplete,
      deleteTask,
      fetchTasks,
      filter,
      getPriorityColor,
      dailySummary,
      summaryText,
      summaryDate,
    };
  },
});
</script>

<style scoped>

.page-wrapper {
  background-color: #0b0c10; 
  min-height: 100vh;
  padding: 40px 20px;
  font-family: 'Inter', sans-serif;
  color: #c9d1d9; 
}


.app-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 30px;
}

.app-name {
  font-size: 2rem;
  font-weight: 700;
  letter-spacing: 0.05em;
  
  background: linear-gradient(90deg, #7B68EE, #3B82F6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  margin-top: 10px;
}


.container {
  max-width: 600px;
  margin: 0 auto;
  padding: 30px;
  background: #111827; 
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.5);
  border: 1px solid #2f3643; /* Borde sutil */
}

.title {
  color: #ffffff;
  text-align: center;
  margin-bottom: 30px;
  font-weight: 600;
  font-size: 1.5rem;
}


.filter-tabs {
  display: flex;
  justify-content: center;
  background-color: #1f2937;
  border-radius: 12px;
  padding: 4px;
  margin-bottom: 25px;
}

.filter-button {
  flex: 1;
  background: transparent;
  color: #9ca3af; 
  border: none;
  padding: 8px 15px;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-weight: 500;
  font-size: 0.95rem;
}

.filter-button.active {
  
  background: linear-gradient(90deg, #7B68EE, #3B82F6);
  color: #ffffff;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.filter-button:hover:not(.active) {
    color: #ffffff;
}


.ai-actions {
  display: flex;
  justify-content: center;
  margin-bottom: 20px;
}

.ai-summary-button {
  
  background: linear-gradient(90deg, #7B68EE, #3B82F6);
  color: #ffffff;
  border: none;
  padding: 10px 20px;
  border-radius: 10px;
  cursor: pointer;
  font-weight: 600;
  font-size: 1rem;
  transition: opacity 0.3s;
  box-shadow: 0 4px 10px rgba(59, 130, 246, 0.3);
}

.ai-summary-button:hover:not(:disabled) {
  opacity: 0.9;
}
.ai-summary-button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}


.daily-summary {
  background: #1f2937;
  border-radius: 12px;
  padding: 15px;
  margin-bottom: 20px;
  border-left: 4px solid #3B82F6;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.3);
}

.summary-header {
  font-weight: 600;
  color: #a3a3a3;
  margin-bottom: 8px;
}

.summary-content {
  white-space: pre-wrap;
  font-size: 0.9rem;
  line-height: 1.4;
  color: #c9d1d9;
}


.task-list {
  list-style: none;
  padding: 0;
  margin: 0 0 30px 0;
}

.task-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #1f2937;
  margin-bottom: 10px;
  padding: 15px;
  border-radius: 12px;
  transition: all 0.2s;
  border: 1px solid #2f3643;
}

.task-item:hover {
  background: #253040;
}

.task-info {
  display: flex;
  align-items: flex-start;
  flex-grow: 1;
  margin-right: 15px;
}

.task-bullet {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-right: 10px;
  flex-shrink: 0;
  margin-top: 5px;
}

.task-title {
  font-weight: 600;
  color: #ffffff;
  font-size: 1rem;
}

.task-title.completed {
  text-decoration: line-through;
  color: #9ca3af;
}

.task-description {
  color: #a3a3a3;
  font-size: 0.85rem;
}

.task-actions {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  gap: 8px;
}

.priority-badge {
  padding: 4px 10px;
  border-radius: 8px;
  color: white;
  font-size: 0.75rem;
  font-weight: 700;
  min-width: 45px;
  text-align: center;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.2);
}

.task-actions button {
  border: none;
  padding: 6px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;
  font-size: 0.85rem;
  font-weight: 500;
}

.btn-toggle-complete {
  background: #10b981;
  color: #fff;
}
.btn-toggle-complete:hover {
  background: #065f46;
}

.btn-toggle-undo {
  background: #f59e0b;
  color: #fff;
}
.btn-toggle-undo:hover {
  background: #d97706;
}

.btn-delete {
  background: #ef4444;
  color: #fff;
}
.btn-delete:hover {
  background: #b91c1c;
}



.subtitle {
  color: #ffffff;
  text-align: center;
  margin-top: 35px;
  margin-bottom: 20px;
  font-weight: 600;
}

.new-task-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
  padding: 0 10px;
}

.input-group label {
    display: block;
    margin-bottom: 5px;
    font-size: 0.9rem;
    color: #a3a3a3;
}

.new-task-form input {
  width: 100%;
  padding: 10px 15px;
  border-radius: 8px;
  border: 1px solid #374151;
  background: #1f2937;
  color: #ffffff;
  transition: border-color 0.2s;
}

.new-task-form input:focus {
  border-color: #3B82F6;
  outline: none;
}

.new-task-form input::placeholder {
  color: #555;
}

.add-task-button {
  /* Botón con degradado de la imagen */
  background: linear-gradient(90deg, #7B68EE, #3B82F6);
  color: #ffffff;
  border: none;
  padding: 12px 20px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 700;
  font-size: 1rem;
  margin-top: 5px;
  position: relative;
  text-align: center;
  box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4);
}

.add-task-button:hover {
  opacity: 0.9;
}

.press-hint {
  display: block;
  font-size: 0.7rem;
  font-weight: 400;
  margin-top: 5px;
  opacity: 0.8;
}


.stats-footer {
  display: flex;
  justify-content: space-between;
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid #2f3643;
}

.stat-item {
  text-align: center;
  padding: 0 10px;
  flex: 1;
}

.stat-value {
  font-size: 1.8rem;
  font-weight: 700;
  
  background: linear-gradient(90deg, #7B68EE, #3B82F6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  line-height: 1;
}

.stat-label {
  font-size: 0.85rem;
  color: #a3a3a3;
  margin-top: 5px;
}
</style>

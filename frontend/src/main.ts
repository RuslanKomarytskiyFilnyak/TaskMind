// import { createApp } from 'vue'
// import './style.css'
// import App from './App.vue'
// import './style.css'


// createApp(App).mount('#app')

// <template>
//   <div class="container">
//     <h2 class="title">Task List</h2>

//     <!-- 🔹 Filtros -->
//     <div class="filters">
//       <button @click="fetchTasks()" :class="{ active: filter === null }" :disabled="isLoading">Todas</button>
//       <button @click="fetchTasks(true)" :class="{ active: filter === true }" :disabled="isLoading">Completadas</button>
//       <button @click="fetchTasks(false)" :class="{ active: filter === false }" :disabled="isLoading">Incompletas</button>
//     </div>
    
//     <!-- Indicador de Carga/Priorización -->
//     <div v-if="isLoading" class="loading-indicator">
//       Cargando y Priorizando tareas con IA...
//     </div>

//     <ul v-else class="task-list">
//       <li v-for="task in tasks" :key="task.id" class="task-item">
//         <div>
//           <span :class="{ completed: task.completed }">
//             {{ task.title }} - {{ task.description }}
//           </span>
//           <!-- USO DE ENCADENAMIENTO OPCIONAL EN LA PLANTILLA -->
//           <span class="priority-badge" :style="{ background: getPriorityColor(task.priority?.score) }">
//             {{ Math.round((task.priority?.score || 0) * 100) }}%
//           </span>
//         </div>
//         <div class="task-actions">
//           <button @click="toggleComplete(task)">Toggle</button>
//           <button @click="deleteTask(task.id)">Delete</button>
//         </div>
//       </li>
//     </ul>

//     <h3 class="subtitle">Create New Task</h3>
//     <div class="new-task">
//       <input v-model="newTitle" placeholder="Title" />
//       <input v-model="newDescription" placeholder="Description" />
//       <button @click="createTask" :disabled="isLoading">Add Task</button>
//     </div>
//   </div>
// </template>

// <script lang="ts">
// import { defineComponent, ref, onMounted } from "vue";
// // 🟢 CORRECCIÓN: Se añade la extensión .ts para resolver la importación.
// import { suggestTaskPriority, TaskPriority } from "../utils/TaskIA.ts";

// const API_KEY = import.meta.env.VITE_OPENROUTER_API_KEY;

// interface Task {
//   id: number;
//   title: string;
//   description: string;
//   completed: boolean;
//   // Aseguramos que priority pueda ser undefined
//   priority?: TaskPriority;
// }

// export default defineComponent({
//   name: "TaskList",
//   setup() {
//     const tasks = ref<Task[]>([]);
//     const newTitle = ref("");
//     const newDescription = ref("");
//     const filter = ref<boolean | null>(null);
//     const isLoading = ref(false); // Nuevo estado de carga

//     // 🔹 Función para obtener color según score
//     function getPriorityColor(score: number | undefined) {
//       // El score ya es number | undefined gracias al tipado de la plantilla
//       if (score === undefined || score === 0) return "#4b5563"; // Gris oscuro si no hay score
//       if (score > 0.7) return "#ef4444"; // roja alta
//       if (score > 0.4) return "#f59e0b"; // naranja media
//       return "#10b981"; // verde baja
//     }

//     // 🔹 Cargar tareas desde backend y asignar prioridad IA
//     const fetchTasks = async (completed?: boolean) => {
//       isLoading.value = true;
//       filter.value = completed ?? null;
//       let url = "http://127.0.0.1:4567/tasks";
//       if (completed !== undefined) url += `?completed=${completed}`;
      
//       try {
//         const res = await fetch(url);
//         const fetchedTasks: Task[] = await res.json();
  
//         // Usamos Promise.all para priorizar todas las tareas en paralelo y más rápido
//         const tasksWithPriority = await Promise.all(fetchedTasks.map(async (t) => {
//             // Aseguramos que la propiedad priority exista aunque el score sea 0
//             const priority = await suggestTaskPriority({ title: t.title, description: t.description }, API_KEY);
//             return {
//                 ...t,
//                 priority: priority || { score: 0, reason: "No se pudo obtener la prioridad IA." }
//             };
//         }));
  
//         // Ordenar por prioridad (descendente)
//         tasks.value = tasksWithPriority.sort((a, b) => (b.priority?.score || 0) - (a.priority?.score || 0));
        
//       } catch (error) {
//         console.error("Error fetching or prioritizing tasks:", error);
//         // Usamos una alerta con modal o mensaje en un entorno real
//         // alert("Ocurrió un error al cargar las tareas o contactar a la IA.");
//       } finally {
//         isLoading.value = false;
//       }
//     };

//     // 🔹 Crear nueva tarea y asignar prioridad IA
//     const createTask = async () => {
//       if (!newTitle.value.trim()) return alert("Title is required");
//       isLoading.value = true;
      
//       try {
//         const res = await fetch("http://127.0.0.1:4567/tasks", {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({ title: newTitle.value, description: newDescription.value }),
//         });
//         const task: Task = await res.json();
  
//         // Obtener prioridad IA de forma individual
//         const priority = await suggestTaskPriority({ title: task.title, description: task.description }, API_KEY);
//         task.priority = priority || { score: 0, reason: "No se pudo obtener la prioridad IA." };
  
//         tasks.value.unshift(task); // Usamos unshift para añadir al principio
//         newTitle.value = "";
//         newDescription.value = "";

//       } catch (error) {
//         console.error("Error creating task:", error);
//         // alert("Ocurrió un error al crear la tarea.");
//       } finally {
//         isLoading.value = false;
//       }
//     };

//     // 🔹 Marcar tarea como completada / no completada
//     const toggleComplete = async (task: Task) => {
//       try {
//         const res = await fetch(`http://127.0.0.1:4567/tasks/${task.id}`, {
//           method: "PUT",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({ completed: !task.completed }),
//         });
//         const updatedTask = await res.json();
//         const index = tasks.value.findIndex((t) => t.id === task.id);
        
//         // Mantenemos la prioridad IA ya asignada si existe
//         tasks.value[index] = { ...updatedTask, priority: tasks.value[index].priority };
        
//       } catch (error) {
//         console.error("Error toggling task completion:", error);
//       }
//     };

//     // 🔹 Eliminar tarea
//     const deleteTask = async (id: number) => {
//       try {
//         await fetch(`http://127.0.0.1:4567/tasks/${id}`, { method: "DELETE" });
//         tasks.value = tasks.value.filter((t) => t.id !== id);
//       } catch (error) {
//         console.error("Error deleting task:", error);
//       }
//     };

//     onMounted(() => fetchTasks());

//     return { tasks, newTitle, newDescription, createTask, toggleComplete, deleteTask, fetchTasks, filter, getPriorityColor, isLoading };
//   },
// });
// </script>

// <style scoped>
// @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600&display=swap');

// /* Estilos de fondo y tipografía */
// .container {
//   font-family: 'Poppins', sans-serif;
//   max-width: 600px;
//   margin: 40px auto;
//   padding: 30px;
//   background: #333; /* Oscurecido para mejor contraste */
//   border-radius: 20px;
//   border: 1px solid rgba(255, 255, 255, 0.1);
//   box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
// }

// .title {
//   color: #10b981;
//   text-align: center;
//   margin-bottom: 20px;
//   font-weight: 600;
// }

// .subtitle {
//   color: #ffffff; /* Color de texto más claro */
//   margin-top: 30px;
//   font-weight: 600;
// }

// /* Indicador de carga */
// .loading-indicator {
//   text-align: center;
//   padding: 15px;
//   background: #065f46;
//   color: white;
//   border-radius: 10px;
//   margin-bottom: 20px;
//   font-weight: 600;
// }

// /* Filtros */
// .filters {
//   display: flex;
//   justify-content: center;
//   gap: 10px;
//   margin-bottom: 20px;
// }

// .filters button {
//   background: #4b5563; /* Gris oscuro */
//   color: #ffffff;
//   border: none;
//   padding: 8px 15px;
//   border-radius: 10px;
//   cursor: pointer;
//   transition: 0.3s;
// }

// .filters button:disabled {
//   opacity: 0.6;
//   cursor: not-allowed;
// }

// .filters button.active,
// .filters button:hover:not(:disabled) {
//   background: #10b981;
//   color: #ffffff;
// }

// /* Lista de tareas */
// .task-list {
//   list-style: none;
//   padding: 0;
//   margin: 0;
// }

// .task-item {
//   display: flex;
//   justify-content: space-between;
//   align-items: center;
//   background: #4b5563; /* Gris medio */
//   margin-bottom: 10px;
//   padding: 12px 15px;
//   border-radius: 15px;
//   color: white;
// }

// .task-item span.completed {
//   text-decoration: line-through;
//   color: #a0aec0; /* Gris claro para tachado */
// }

// /* Acciones de tarea */
// .task-actions button {
//   background: #10b981;
//   color: #fff;
//   border: none;
//   margin-left: 5px;
//   padding: 5px 10px;
//   border-radius: 8px;
//   cursor: pointer;
//   transition: 0.3s;
// }

// .task-actions button:hover {
//   background: #065f46;
// }

// /* Nueva tarea */
// .new-task {
//   display: flex;
//   gap: 10px;
//   margin-top: 10px;
// }

// .new-task input {
//   flex: 1;
//   padding: 8px 12px;
//   border-radius: 10px;
//   border: none;
//   background: #4b5563;
//   color: white;
// }

// .new-task input::placeholder {
//   color: #d1d5db;
// }

// .new-task button {
//   background: #10b981;
//   color: #fff;
//   border: none;
//   padding: 8px 15px;
//   border-radius: 10px;
//   cursor: pointer;
//   transition: 0.3s;
// }

// .new-task button:hover {
//   background: #065f46;
// }

// /* Badge de prioridad */
// .priority-badge {
//   padding: 3px 8px;
//   border-radius: 12px;
//   color: white;
//   font-size: 0.75rem;
//   margin-left: 10px;
// }
// </style>



import { createApp } from 'vue';
import App from './App.vue';
import './style.css';

createApp(App).mount('#app');
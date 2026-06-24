import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';

import { Task } from '@/types/task';

const STORAGE_KEY = '@tasks_v2';

type TasksContextType = {
  tasks: Task[];
  loading: boolean;
  ready: boolean;
  addTask: (title: string, description: string) => void;
  toggleTask: (id: string) => void;
  deleteTask: (id: string) => void;
  getTask: (id: string) => Task | undefined;
};

const TasksContext = createContext<TasksContextType | null>(null);

async function fetchFromApi(): Promise<Task[]> {
  const res = await fetch('https://jsonplaceholder.typicode.com/todos');
  const data = await res.json();
  return data.map((item: { id: number; userId: number; title: string; completed: boolean }) => ({
    id: String(item.id),
    apiId: item.id,
    userId: item.userId,
    fromApi: true,
    title: item.title.charAt(0).toUpperCase() + item.title.slice(1),
    description: 'Imported from JSONPlaceholder API',
    completed: item.completed,
    createdAt: new Date().toISOString(),
  }));
}

export function TasksProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    async function init() {
      try {
        const stored = await AsyncStorage.getItem(STORAGE_KEY);
        if (stored) {
          setTasks(JSON.parse(stored));
        } else {
          const apiTasks = await fetchFromApi();
          setTasks(apiTasks);
          await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(apiTasks));
        }
      } catch {
        const apiTasks = await fetchFromApi();
        setTasks(apiTasks);
      } finally {
        setLoading(false);
        setTimeout(() => setReady(true), 600);
      }
    }
    init();
  }, []);

  useEffect(() => {
    if (!loading) {
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    }
  }, [tasks, loading]);

  const addTask = (title: string, description: string) => {
    setTasks((prev) => [
      {
        id: Date.now().toString(),
        title,
        description,
        completed: false,
        createdAt: new Date().toISOString(),
        fromApi: false,
      },
      ...prev,
    ]);
  };

  const toggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) => (task.id === id ? { ...task, completed: !task.completed } : task))
    );
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => prev.filter((task) => task.id !== id));
  };

  const getTask = (id: string) => tasks.find((task) => task.id === id);

  return (
    <TasksContext.Provider value={{ tasks, loading, ready, addTask, toggleTask, deleteTask, getTask }}>
      {children}
    </TasksContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TasksContext);
  if (!context) throw new Error('useTasks must be used within TasksProvider');
  return context;
}

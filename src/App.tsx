import { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { Plus, Trash2, Check, Loader2 } from 'lucide-react';

interface Todo {
  id: string;
  task: string;
  is_completed: boolean;
  created_at: string;
}

function App() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTask, setNewTask] = useState('');
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fetchTodos();
  }, []);

  const fetchTodos = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('todos')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setTodos(data || []);
    } catch (error) {
      console.error('Error fetching todos:', error);
    } finally {
      setLoading(false);
    }
  };

  const addTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;

    try {
      setAdding(true);
      const { data, error } = await supabase
        .from('todos')
        .insert([{ task: newTask, is_completed: false }])
        .select();

      if (error) throw error;
      setTodos([data[0], ...todos]);
      setNewTask('');
    } catch (error) {
      console.error('Error adding todo:', error);
    } finally {
      setAdding(false);
    }
  };

  const toggleComplete = async (id: string, is_completed: boolean) => {
    try {
      const { error } = await supabase
        .from('todos')
        .update({ is_completed: !is_completed })
        .eq('id', id);

      if (error) throw error;
      setTodos(todos.map(t => t.id === id ? { ...t, is_completed: !is_completed } : t));
    } catch (error) {
      console.error('Error toggling todo:', error);
    }
  };

  const deleteTodo = async (id: string) => {
    try {
      const { error } = await supabase
        .from('todos')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setTodos(todos.filter(t => t.id !== id));
    } catch (error) {
      console.error('Error deleting todo:', error);
    }
  };

  return (
    <div className="todo-container">
      <h1>Vibe Todos v2</h1>
      
      <form onSubmit={addTodo} className="input-group">
        <input
          type="text"
          placeholder="What needs to be done?"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
          disabled={adding}
        />
        <button type="submit" className="add-btn" disabled={adding || !newTask.trim()}>
          {adding ? <Loader2 className="animate-spin" size={20} /> : <Plus size={20} />}
        </button>
      </form>

      {loading ? (
        <div className="empty-state">
          <Loader2 className="animate-spin mx-auto mb-2" size={32} />
          <p>Loading your tasks...</p>
        </div>
      ) : todos.length === 0 ? (
        <div className="empty-state">
          <p>No tasks yet. Add one above!</p>
        </div>
      ) : (
        <ul>
          {todos.map((todo) => (
            <li key={todo.id} className="todo-item">
              <button 
                className={`checkbox-btn ${todo.is_completed ? 'completed' : ''}`}
                onClick={() => toggleComplete(todo.id, todo.is_completed)}
              >
                {todo.is_completed && <Check size={14} color="white" />}
              </button>
              <span className={`todo-text ${todo.is_completed ? 'completed' : ''}`}>
                {todo.task}
              </span>
              <button 
                className="delete-btn"
                onClick={() => deleteTodo(todo.id)}
              >
                <Trash2 size={18} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default App;

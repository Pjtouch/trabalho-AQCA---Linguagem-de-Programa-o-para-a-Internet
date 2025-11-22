import React, { createContext, useContext, useReducer, useState, useMemo, useEffect } from 'react';

const TaskContext = createContext();

const loadFromLocalStorage = () => {
  try {
    const savedData = localStorage.getItem('gerenciador-tarefas');
    if (savedData) {
      return JSON.parse(savedData);
    }
  } catch (error) {
    console.error('Erro ao carregar dados do localStorage:', error);
  }
  
  return {
    tasks: [
      { id: 1, text: "Realizar a ACQA - Linguagem de Programação", completed: true },
      { id: 2, text: "Enviar o trabalho de Liguagem de Programação", completed: false },
      { id: 3, text: "Finalizar o Curso de Analise e Desenvolvimento de Sistemas", completed: false },
    ],
    filter: 'all',
  };
};

const saveToLocalStorage = (data) => {
  try {
    localStorage.setItem('gerenciador-tarefas', JSON.stringify(data));
  } catch (error) {
    console.error('Erro ao salvar dados no localStorage:', error);
  }
};

const initialState = loadFromLocalStorage();


const taskReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_TASK':
      
      if (action.payload.text.trim() === '') return state;
      const newTask = {
        id: Date.now(),
        text: action.payload.text.trim(),
        completed: false,
      };
      return {
        ...state,
        tasks: [newTask, ...state.tasks],
      };

    case 'TOGGLE_TASK':
      
      return {
        ...state,
        tasks: state.tasks.map(task =>
          task.id === action.payload.id
            ? { ...task, completed: !task.completed }
            : task
        ),
      };

    case 'SET_FILTER':
      
      return {
        ...state,
        filter: action.payload.filter,
      };

    case 'REMOVE_TASK':
      return {
        ...state,
        tasks: state.tasks.filter(task => task.id !== action.payload.id),
      };

    default:
      return state;
  }
};


const useTaskContext = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTaskContext deve ser usado dentro de um TaskProvider');
  }
  return context;
};


const TaskProvider = ({ children }) => {
  const [state, dispatch] = useReducer(taskReducer, initialState);

  useEffect(() => {
    saveToLocalStorage(state);
  }, [state]);

  const contextValue = useMemo(() => ({ state, dispatch }), [state, dispatch]);

  return (
    <TaskContext.Provider value={contextValue}>
      {children}
    </TaskContext.Provider>
  );
};


const TaskItem = ({ task }) => {
  const { dispatch } = useTaskContext();

  const handleToggle = () => {
    dispatch({ type: 'TOGGLE_TASK', payload: { id: task.id } });
  };

  const handleRemove = () => {
    dispatch({ type: 'REMOVE_TASK', payload: { id: task.id } });
  };

  return (
    <div
      className={`
        flex items-center justify-between p-4 border-b last:border-b-0 
        transition-all duration-200 ease-in-out group/item
        ${task.completed 
          ? 'bg-gradient-to-r from-green-50 to-green-50/30 border-green-200/60' 
          : 'bg-white hover:bg-gradient-to-r hover:from-gray-50 hover:to-blue-50/30 border-gray-200 hover:border-blue-200/50'
        }
        hover:shadow-sm rounded-lg mx-1 my-0.5
      `}
    >
      <div className="flex items-center flex-1 min-w-0">
        <input
          type="checkbox"
          checked={task.completed}
          onChange={handleToggle}
          className={`
            h-5 w-5 rounded focus:ring-2 focus:ring-offset-2 transition-colors duration-200
            ${task.completed
              ? 'checked:bg-green-500 checked:border-green-600 focus:ring-green-500 border-green-400'
              : 'text-blue-600 border-gray-300 focus:ring-blue-500'
            }
          `}
          aria-label={`Marcar ${task.text} como concluída`}
        />
        <span
          className={`
            ml-4 text-base font-medium truncate flex-1
            ${task.completed
              ? 'line-through text-gray-500 italic'
              : 'text-gray-800'
            }
          `}
          title={task.text}
        >
          {task.text}
        </span>
      </div>
      
      {}
      <div className="flex items-center gap-2">
        <button
          onClick={handleRemove}
          className="
            group relative p-2.5 text-gray-400 hover:text-white 
            hover:bg-gradient-to-r hover:from-red-500 hover:to-red-600
            rounded-full transition-all duration-300 ease-in-out 
            focus:outline-none focus:ring-2 focus:ring-red-400 focus:ring-offset-2
            transform hover:scale-110 active:scale-95
            shadow-sm hover:shadow-lg hover:shadow-red-500/25
          "
          aria-label={`Remover tarefa: ${task.text}`}
          title="Clique para remover esta tarefa"
        >
          {}
          <svg 
            className="w-4 h-4 transition-transform duration-200 group-hover:rotate-12" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
            strokeWidth="2"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
            />
          </svg>
          
          {}
          <div className="
            absolute -top-10 left-1/2 transform -translate-x-1/2 
            bg-gray-800 text-white text-xs px-2 py-1 rounded-md
            opacity-0 group-hover:opacity-100 transition-opacity duration-200
            pointer-events-none whitespace-nowrap z-10
            before:content-[''] before:absolute before:top-full before:left-1/2 
            before:transform before:-translate-x-1/2 before:border-4 
            before:border-transparent before:border-t-gray-800
          ">
            Remover tarefa
          </div>
        </button>
      </div>
    </div>
  );
};


const TaskList = () => {
  const { state } = useTaskContext();
  const { tasks, filter } = state;

  const filteredTasks = useMemo(() => {
    switch (filter) {
      case 'completed':
        return tasks.filter(task => task.completed);
      case 'pending':
        return tasks.filter(task => !task.completed);
      case 'all':
      default:
        return tasks;
    }
  }, [tasks, filter]);

  return (
    <div className="mt-6 shadow-xl rounded-xl bg-white/95 backdrop-blur-sm border border-gray-100">
      {filteredTasks.length === 0 ? (
        <div className="p-8 text-center">
          <div className="text-gray-400 mb-2">
            <svg className="w-12 h-12 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
            </svg>
          </div>
          <p className="text-gray-500 italic text-lg">
            Nenhuma tarefa encontrada no filtro "{filter === 'all' ? 'Todas' : filter === 'completed' ? 'Concluídas' : 'Pendentes'}".
          </p>
          <p className="text-gray-400 text-sm mt-2">
            {filter === 'all' ? 'Adicione sua primeira tarefa acima!' : 'Tente outro filtro ou adicione novas tarefas.'}
          </p>
        </div>
      ) : (
        <div className="p-2">
          {filteredTasks.map(task => <TaskItem key={task.id} task={task} />)}
        </div>
      )}
    </div>
  );
};

const TaskForm = () => {
  const [taskText, setTaskText] = useState('');
  const { dispatch } = useTaskContext();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (taskText.trim()) {
      dispatch({ type: 'ADD_TASK', payload: { text: taskText } });
      setTaskText('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex gap-2 w-full mt-8 p-4 bg-white/90 rounded-xl shadow-lg">
      <input
        type="text"
        placeholder="Digite uma nova tarefa..."
        value={taskText}
        onChange={(e) => setTaskText(e.target.value)}
        className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition duration-150 text-gray-800"
        aria-label="Campo para digitar nova tarefa"
      />
      <button
        type="submit"
        className="
          px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg shadow-md transition
          duration-150 ease-in-out hover:bg-blue-700 focus:outline-none focus:ring-2
          focus:ring-blue-500 focus:ring-offset-2 active:bg-blue-800
        "
      >
        Adicionar
      </button>
    </form>
  );
};

const TaskFilter = () => {
  const { state, dispatch } = useTaskContext();
  const { filter } = state;

  const filters = [
    { name: 'Todas', value: 'all' },
    { name: 'Pendentes', value: 'pending' },
    { name: 'Concluídas', value: 'completed' },
  ];

  return (
    <div className="flex justify-center gap-4 mt-8 p-4 bg-white/90 rounded-xl shadow-lg w-full max-w-lg mx-auto">
      {filters.map((f) => (
        <button
          key={f.value}
          onClick={() => dispatch({ type: 'SET_FILTER', payload: { filter: f.value } })}
          className={`
            px-4 py-2 text-sm font-medium rounded-full transition duration-150 ease-in-out
            ${filter === f.value
              ? 'bg-blue-600 text-white shadow-lg shadow-blue-300/50'
              : 'text-gray-700 bg-gray-200 hover:bg-blue-100 hover:text-blue-700'
            }
          `}
        >
          {f.name}
        </button>
      ))}
    </div>
  );
};

const App = () => (
  <div className="min-h-screen bg-gray-100 p-4 sm:p-8 flex flex-col items-center font-sans" style={{ fontFamily: 'Inter, sans-serif' }}>
    <h1 className="text-4xl font-extrabold text-gray-800 mb-2 mt-4 text-center">
      Gerenciador de Tarefas
    </h1>
    <p className="text-xl text-gray-600 mb-8 text-center">
      Organize sua vida, digite aqui sua tarefa.
    </p>
    <p className="text-sm text-gray-500 text-center">
      Inclua uma tarefa por vez.
    </p>
  
    <div className="w-full max-w-xl">
      <TaskProvider>
        {}
        <TaskForm />

        {}
        <TaskFilter />

        {}
        <TaskList />
      </TaskProvider>
    </div>

    <footer className="mt-12 text-sm text-gray-500 text-center">
        Desenvolvido com React, Context API, useReducer e Tailwind CSS.
    </footer>
  </div>
);

export default App;

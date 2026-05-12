import { create } from 'zustand';
import type { Workspace, Board, List, Task, Notification } from '../types';
import { workspacesApi, boardsApi, listsApi, tasksApi, notificationsApi } from '../lib/api';

// Workspaces Store
interface WorkspacesState {
  workspaces: Workspace[];
  currentWorkspace: Workspace | null;
  isLoading: boolean;
  error: string | null;
  
  fetchWorkspaces: () => Promise<void>;
  createWorkspace: (data: { name: string; description?: string }) => Promise<Workspace>;
  setCurrentWorkspace: (workspace: Workspace | null) => void;
  updateWorkspace: (id: string, data: { name?: string; description?: string }) => Promise<void>;
  deleteWorkspace: (id: string) => Promise<void>;
}

export const useWorkspacesStore = create<WorkspacesState>((set) => ({
  workspaces: [],
  currentWorkspace: null,
  isLoading: false,
  error: null,

  fetchWorkspaces: async () => {
    set({ isLoading: true, error: null });
    try {
      const workspaces = await workspacesApi.list();
      set({ workspaces, isLoading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to fetch workspaces', isLoading: false });
    }
  },

  createWorkspace: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const workspace = await workspacesApi.create(data);
      set((state) => ({ 
        workspaces: [...state.workspaces, workspace], 
        isLoading: false 
      }));
      return workspace;
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to create workspace', isLoading: false });
      throw error;
    }
  },

  setCurrentWorkspace: (workspace) => set({ currentWorkspace: workspace }),

  updateWorkspace: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await workspacesApi.update(id, data);
      set((state) => ({
        workspaces: state.workspaces.map(w => w.id === id ? updated : w),
        currentWorkspace: state.currentWorkspace?.id === id ? updated : state.currentWorkspace,
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to update workspace', isLoading: false });
      throw error;
    }
  },

  deleteWorkspace: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await workspacesApi.delete(id);
      set((state) => ({
        workspaces: state.workspaces.filter(w => w.id !== id),
        currentWorkspace: state.currentWorkspace?.id === id ? null : state.currentWorkspace,
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to delete workspace', isLoading: false });
      throw error;
    }
  },
}));

// Boards Store
interface BoardsState {
  boards: Board[];
  currentBoard: Board | null;
  isLoading: boolean;
  error: string | null;
  
  fetchBoards: (workspaceId: string) => Promise<void>;
  createBoard: (workspaceId: string, data: { name: string; description?: string }) => Promise<Board>;
  setCurrentBoard: (board: Board | null) => void;
  updateBoard: (id: string, data: { name?: string; description?: string }) => Promise<void>;
  deleteBoard: (id: string) => Promise<void>;
}

export const useBoardsStore = create<BoardsState>((set) => ({
  boards: [],
  currentBoard: null,
  isLoading: false,
  error: null,

  fetchBoards: async (workspaceId) => {
    set({ isLoading: true, error: null });
    try {
      const boards = await boardsApi.list(workspaceId);
      set({ boards, isLoading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to fetch boards', isLoading: false });
    }
  },

  createBoard: async (workspaceId, data) => {
    set({ isLoading: true, error: null });
    try {
      const board = await boardsApi.create(workspaceId, data);
      set((state) => ({ boards: [...state.boards, board], isLoading: false }));
      return board;
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to create board', isLoading: false });
      throw error;
    }
  },

  setCurrentBoard: (board) => set({ currentBoard: board }),

  updateBoard: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await boardsApi.update(id, data);
      set((state) => ({
        boards: state.boards.map(b => b.id === id ? updated : b),
        currentBoard: state.currentBoard?.id === id ? updated : state.currentBoard,
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to update board', isLoading: false });
      throw error;
    }
  },

  deleteBoard: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await boardsApi.delete(id);
      set((state) => ({
        boards: state.boards.filter(b => b.id !== id),
        currentBoard: state.currentBoard?.id === id ? null : state.currentBoard,
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to delete board', isLoading: false });
      throw error;
    }
  },
}));

// Lists Store
interface ListsState {
  lists: List[];
  isLoading: boolean;
  error: string | null;
  
  fetchLists: (boardId: string) => Promise<void>;
  createList: (boardId: string, data: { name: string; position?: number }) => Promise<List>;
  updateList: (id: string, data: { name?: string; position?: number }) => Promise<void>;
  deleteList: (id: string) => Promise<void>;
  reorderLists: (lists: List[]) => void;
}

export const useListsStore = create<ListsState>((set) => ({
  lists: [],
  isLoading: false,
  error: null,

  fetchLists: async (boardId) => {
    set({ isLoading: true, error: null });
    try {
      const lists = await listsApi.list(boardId);
      set({ lists, isLoading: false });
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to fetch lists', isLoading: false });
    }
  },

  createList: async (boardId, data) => {
    set({ isLoading: true, error: null });
    try {
      const list = await listsApi.create(boardId, data);
      set((state) => ({ lists: [...state.lists, list], isLoading: false }));
      return list;
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to create list', isLoading: false });
      throw error;
    }
  },

  updateList: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await listsApi.update(id, data);
      set((state) => ({
        lists: state.lists.map(l => l.id === id ? updated : l),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to update list', isLoading: false });
      throw error;
    }
  },

  deleteList: async (id) => {
    set({ isLoading: true, error: null });
    try {
      await listsApi.delete(id);
      set((state) => ({
        lists: state.lists.filter(l => l.id !== id),
        isLoading: false,
      }));
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to delete list', isLoading: false });
      throw error;
    }
  },

  reorderLists: (lists) => set({ lists }),
}));

// Tasks Store
interface TasksState {
  tasks: Map<string, Task[]>;
  currentTask: Task | null;
  isLoading: boolean;
  error: string | null;
  
  fetchTasks: (listId: string) => Promise<void>;
  createTask: (listId: string, data: { title: string; description?: string; priority?: string }) => Promise<Task>;
  updateTask: (id: string, data: { title?: string; description?: string; priority?: string; dueDate?: string }) => Promise<void>;
  deleteTask: (id: string, listId: string) => Promise<void>;
  moveTask: (taskId: string, targetListId: string, position?: number) => Promise<void>;
  setCurrentTask: (task: Task | null) => void;
}

export const useTasksStore = create<TasksState>((set, get) => ({
  tasks: new Map(),
  currentTask: null,
  isLoading: false,
  error: null,

  fetchTasks: async (listId) => {
    set({ isLoading: true, error: null });
    try {
      const tasks = await tasksApi.list(listId);
      set((state) => {
        const newTasks = new Map(state.tasks);
        newTasks.set(listId, tasks);
        return { tasks: newTasks, isLoading: false };
      });
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to fetch tasks', isLoading: false });
    }
  },

  createTask: async (listId, data) => {
    set({ isLoading: true, error: null });
    try {
      const task = await tasksApi.create(listId, data);
      set((state) => {
        const newTasks = new Map(state.tasks);
        const listTasks = newTasks.get(listId) || [];
        newTasks.set(listId, [...listTasks, task]);
        return { tasks: newTasks, isLoading: false };
      });
      return task;
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to create task', isLoading: false });
      throw error;
    }
  },

  updateTask: async (id, data) => {
    set({ isLoading: true, error: null });
    try {
      const updated = await tasksApi.update(id, data);
      set((state) => {
        const newTasks = new Map(state.tasks);
        for (const [listId, listTasks] of newTasks) {
          const index = listTasks.findIndex(t => t.id === id);
          if (index !== -1) {
            listTasks[index] = updated;
            newTasks.set(listId, [...listTasks]);
            break;
          }
        }
        return { tasks: newTasks, currentTask: state.currentTask?.id === id ? updated : state.currentTask, isLoading: false };
      });
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to update task', isLoading: false });
      throw error;
    }
  },

  deleteTask: async (id, listId) => {
    set({ isLoading: true, error: null });
    try {
      await tasksApi.delete(id);
      set((state) => {
        const newTasks = new Map(state.tasks);
        const listTasks = newTasks.get(listId) || [];
        newTasks.set(listId, listTasks.filter(t => t.id !== id));
        return { tasks: newTasks, currentTask: state.currentTask?.id === id ? null : state.currentTask, isLoading: false };
      });
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to delete task', isLoading: false });
      throw error;
    }
  },

  moveTask: async (taskId, targetListId, position) => {
    set({ isLoading: true, error: null });
    try {
      await tasksApi.move(taskId, { listId: targetListId, position });
      // Refetch tasks for affected lists
      const state = get();
      await Promise.all([
        state.fetchTasks(targetListId),
      ]);
    } catch (error: any) {
      set({ error: error.response?.data?.message || 'Failed to move task', isLoading: false });
      throw error;
    }
  },

  setCurrentTask: (task) => set({ currentTask: task }),
}));

// Notifications Store
interface NotificationsState {
  notifications: Notification[];
  unreadCount: number;
  isLoading: boolean;
  
  fetchNotifications: () => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
}

export const useNotificationsStore = create<NotificationsState>((set) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,

  fetchNotifications: async () => {
    set({ isLoading: true });
    try {
      const notifications = await notificationsApi.list();
      const unreadCount = notifications.filter(n => !n.isRead).length;
      set({ notifications, unreadCount, isLoading: false });
    } catch (error) {
      set({ isLoading: false });
    }
  },

  markAsRead: async (id) => {
    await notificationsApi.markAsRead(id);
    set((state) => ({
      notifications: state.notifications.map(n => 
        n.id === id ? { ...n, isRead: true } : n
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    }));
  },

  markAllAsRead: async () => {
    await notificationsApi.markAllAsRead();
    set((state) => ({
      notifications: state.notifications.map(n => ({ ...n, isRead: true })),
      unreadCount: 0,
    }));
  },
}));
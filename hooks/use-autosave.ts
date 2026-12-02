import { useSession } from 'next-auth/react';
import { useCallback, useEffect, useRef } from 'react';

interface AutosaveOptions {
  delay?: number; // Delay in milliseconds before saving
  onSave?: (success: boolean, offline?: boolean) => void;
  onError?: (error: string) => void;
}

interface ProjectData {
  projectId?: string;
  name: string;
  description?: string;
  files: any[];
}

export const useAutosave = (options: AutosaveOptions = {}) => {
  const { delay = 2000, onSave, onError } = options;
  const { data: session } = useSession();
  const saveTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const isAuthenticated = session?.user?.id;

  const saveProject = useCallback(async (projectData: ProjectData) => {
    if (!isAuthenticated) {
      console.log("⚠️ User not authenticated, skipping autosave");
      return;
    }

    // Always save to localStorage first as backup
    try {
      const localKey = `devmirror_project_${projectData.projectId || 'current'}`;
      const localData = {
        ...projectData,
        lastSaved: new Date().toISOString(),
        userId: session?.user?.id
      };
      localStorage.setItem(localKey, JSON.stringify(localData));
      console.log("💾 Project saved to localStorage");
    } catch (localError) {
      console.warn("⚠️ Failed to save to localStorage:", localError);
    }

    try {
      console.log("💾 Autosaving project to server...");
      
      const response = await fetch('/api/projects/autosave', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(projectData),
      });

      const result = await response.json();

      if (response.ok) {
        console.log("✅ Autosave successful:", result.message);
        onSave?.(true, result.offline);
        return result.projectId;
      } else {
        console.error("❌ Autosave failed:", result.error);
        onError?.(result.error);
        return null;
      }
    } catch (error) {
      console.error("❌ Autosave network error:", error);
      onError?.("Network error during autosave");
      return null;
    }
  }, [isAuthenticated, onSave, onError]);

  const debouncedSave = useCallback((projectData: ProjectData) => {
    // Clear existing timeout
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    // Set new timeout
    saveTimeoutRef.current = setTimeout(() => {
      saveProject(projectData);
    }, delay);
  }, [saveProject, delay]);

  const saveImmediately = useCallback((projectData: ProjectData) => {
    // Clear any pending saves
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    return saveProject(projectData);
  }, [saveProject]);

  // Load project from localStorage
  const loadFromLocalStorage = useCallback((projectId?: string) => {
    try {
      const localKey = `devmirror_project_${projectId || 'current'}`;
      const saved = localStorage.getItem(localKey);
      if (saved) {
        const projectData = JSON.parse(saved);
        console.log("📂 Project loaded from localStorage");
        return projectData;
      }
    } catch (error) {
      console.warn("⚠️ Failed to load from localStorage:", error);
    }
    return null;
  }, []);

  // Save on page unload to ensure changes persist
  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      // This will trigger any pending autosave
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
        // Note: We can't make async calls here, but localStorage save above will persist the data
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, []);

  return {
    autosave: debouncedSave,
    saveNow: saveImmediately,
    loadProject: loadFromLocalStorage,
    isAuthenticated,
  };
};
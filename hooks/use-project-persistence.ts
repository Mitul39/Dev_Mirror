import { loadProjectFromStorage, ProjectData, saveProjectToStorage } from '@/utils/projectStorage';
import { useSearchParams } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { useAutosave } from './use-autosave';
import { useToast } from './use-toast';

export interface FileItem {
  id: string;
  name: string;
  type: "file" | "folder";
  parentId: string | null;
  content?: string;
  language?: string;
  children?: FileItem[];
  isOpen?: boolean;
  lastModified: string;
  isModified?: boolean;
}

interface UseProjectPersistenceOptions {
  defaultFiles?: FileItem[];
  defaultProjectName?: string;
  autoSaveDelay?: number;
}

export const useProjectPersistence = (options: UseProjectPersistenceOptions = {}) => {
  const {
    defaultFiles = [],
    defaultProjectName = "My DevMirror Project",
    autoSaveDelay = 2000
  } = options;

  const [files, setFiles] = useState<FileItem[]>(defaultFiles);
  const [projectName, setProjectName] = useState(defaultProjectName);
  const [currentProjectId, setCurrentProjectId] = useState<string | null>(null);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [autosaveStatus, setAutosaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error' | 'offline'>('idle');
  
  const { toast } = useToast();
  const searchParams = useSearchParams();

  // Enhanced autosave hook
  const { autosave, saveNow, loadProject, isAuthenticated } = useAutosave({
    delay: autoSaveDelay,
    onSave: (success, offline) => {
      if (success) {
        setLastSaved(new Date());
        setAutosaveStatus(offline ? 'offline' : 'saved');
        if (offline) {
          toast({
            title: "💾 Saved Offline",
            description: "Your changes are safely stored locally and will sync when possible.",
            variant: "default",
          });
        }
      }
    },
    onError: (error) => {
      setAutosaveStatus('error');
      toast({
        title: "❌ Autosave Failed",
        description: error,
        variant: "destructive",
      });
    }
  });

  // Load project on initialization
  useEffect(() => {
    const loadInitialProject = async () => {
      try {
        setIsLoading(true);
        
        // Check URL parameters for project ID
        const projectIdFromUrl = searchParams?.get('project');
        if (projectIdFromUrl && projectIdFromUrl !== 'new') {
          setCurrentProjectId(projectIdFromUrl);
        }

        // Load project from storage
        const savedProject = loadProjectFromStorage(projectIdFromUrl || undefined);
        if (savedProject) {
          console.log("✅ Loaded project:", savedProject.name);
          
          setProjectName(savedProject.name);
          if (savedProject.files && savedProject.files.length > 0) {
            setFiles(savedProject.files);
          }
          if (savedProject.projectId) {
            setCurrentProjectId(savedProject.projectId);
          }
          if (savedProject.lastSaved) {
            setLastSaved(new Date(savedProject.lastSaved));
          }
        } else if (projectIdFromUrl && projectIdFromUrl !== 'new') {
          // Project ID in URL but not found in storage - might be server-only
          console.log("🔄 Project not found locally, keeping URL project ID");
        }
      } catch (error) {
        console.error("❌ Failed to load initial project:", error);
        toast({
          title: "⚠️ Load Error",
          description: "Failed to load saved project. Using default template.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadInitialProject();
  }, [searchParams, toast]);

  // Auto-save changes
  useEffect(() => {
    if (isLoading) return;

    const hasChanges = files.some(f => 
      f.isModified || 
      (f.children && f.children.some(c => c.isModified))
    );

    if (hasChanges || (!lastSaved && files.length > 0)) {
      const timer = setTimeout(() => {
        const projectData: ProjectData = {
          projectId: currentProjectId || undefined,
          name: projectName,
          description: `Project with ${files.length} file(s)`,
          files: files,
        };

        // Always save to localStorage first
        saveProjectToStorage(projectData);
        
        // Then save to server if authenticated
        if (isAuthenticated) {
          setAutosaveStatus('saving');
          autosave(projectData);
        } else {
          setLastSaved(new Date());
          setAutosaveStatus('offline');
        }
      }, autoSaveDelay);

      return () => clearTimeout(timer);
    }
  }, [files, projectName, currentProjectId, isAuthenticated, autosave, lastSaved, isLoading, autoSaveDelay]);

  // Save on page unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (files.some(f => f.isModified || (f.children && f.children.some(c => c.isModified)))) {
        const projectData: ProjectData = {
          projectId: currentProjectId || undefined,
          name: projectName,
          files: files,
        };
        saveProjectToStorage(projectData);
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [files, projectName, currentProjectId]);

  // Manual save function
  const saveProject = useCallback(async () => {
    const projectData: ProjectData = {
      projectId: currentProjectId || undefined,
      name: projectName,
      description: `Project with ${files.length} file(s)`,
      files: files,
    };

    // Save to localStorage
    const localSaved = saveProjectToStorage(projectData);
    
    // Save to server if authenticated
    if (isAuthenticated) {
      setAutosaveStatus('saving');
      const serverProjectId = await saveNow(projectData);
      if (serverProjectId && !currentProjectId) {
        setCurrentProjectId(serverProjectId);
      }
    } else if (localSaved) {
      setLastSaved(new Date());
      setAutosaveStatus('offline');
      toast({
        title: "💾 Project Saved",
        description: "Project saved locally. Sign in to sync across devices.",
      });
    }
  }, [currentProjectId, projectName, files, isAuthenticated, saveNow, toast]);

  return {
    // State
    files,
    setFiles,
    projectName,
    setProjectName,
    currentProjectId,
    setCurrentProjectId,
    lastSaved,
    isLoading,
    autosaveStatus,
    isAuthenticated,
    
    // Actions
    saveProject,
    
    // Status helpers
    hasUnsavedChanges: files.some(f => 
      f.isModified || 
      (f.children && f.children.some(c => c.isModified))
    ),
  };
};
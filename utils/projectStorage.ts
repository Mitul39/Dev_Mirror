// Project persistence utilities for DevMirror editor

export interface ProjectData {
  projectId?: string;
  name: string;
  description?: string;
  files: any[];
  lastSaved?: string;
  userId?: string;
}

export const PROJECT_STORAGE_PREFIX = 'devmirror_project_';

/**
 * Save project to localStorage with error handling
 */
export const saveProjectToStorage = (projectData: ProjectData): boolean => {
  try {
    const key = `${PROJECT_STORAGE_PREFIX}${projectData.projectId || 'current'}`;
    const dataToSave = {
      ...projectData,
      lastSaved: new Date().toISOString(),
    };
    localStorage.setItem(key, JSON.stringify(dataToSave));
    console.log(`💾 Project "${projectData.name}" saved to localStorage`);
    return true;
  } catch (error) {
    console.error('❌ Failed to save project to localStorage:', error);
    return false;
  }
};

/**
 * Load project from localStorage with error handling
 */
export const loadProjectFromStorage = (projectId?: string): ProjectData | null => {
  try {
    const key = `${PROJECT_STORAGE_PREFIX}${projectId || 'current'}`;
    const saved = localStorage.getItem(key);
    if (saved) {
      const projectData = JSON.parse(saved);
      console.log(`📂 Project "${projectData.name}" loaded from localStorage`);
      return projectData;
    }
  } catch (error) {
    console.error('❌ Failed to load project from localStorage:', error);
  }
  return null;
};

/**
 * Check if a project exists in localStorage
 */
export const projectExistsInStorage = (projectId?: string): boolean => {
  try {
    const key = `${PROJECT_STORAGE_PREFIX}${projectId || 'current'}`;
    return localStorage.getItem(key) !== null;
  } catch {
    return false;
  }
};

/**
 * Get all saved projects from localStorage
 */
export const getAllSavedProjects = (): ProjectData[] => {
  const projects: ProjectData[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(PROJECT_STORAGE_PREFIX)) {
        const data = localStorage.getItem(key);
        if (data) {
          projects.push(JSON.parse(data));
        }
      }
    }
  } catch (error) {
    console.error('❌ Failed to load projects from localStorage:', error);
  }
  return projects.sort((a, b) => 
    new Date(b.lastSaved || 0).getTime() - new Date(a.lastSaved || 0).getTime()
  );
};

/**
 * Delete a project from localStorage
 */
export const deleteProjectFromStorage = (projectId?: string): boolean => {
  try {
    const key = `${PROJECT_STORAGE_PREFIX}${projectId || 'current'}`;
    localStorage.removeItem(key);
    console.log(`🗑️ Project deleted from localStorage`);
    return true;
  } catch (error) {
    console.error('❌ Failed to delete project from localStorage:', error);
    return false;
  }
};

/**
 * Clear all projects from localStorage
 */
export const clearAllProjects = (): boolean => {
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(PROJECT_STORAGE_PREFIX)) {
        keys.push(key);
      }
    }
    keys.forEach(key => localStorage.removeItem(key));
    console.log(`🧹 Cleared ${keys.length} projects from localStorage`);
    return true;
  } catch (error) {
    console.error('❌ Failed to clear projects from localStorage:', error);
    return false;
  }
};
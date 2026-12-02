import { ProjectData } from './projectStorage';

export interface ProjectLoadResult {
  success: boolean;
  project?: ProjectData;
  source: 'server' | 'localStorage' | 'none';
  error?: string;
}

export const loadProjectWithFallback = async (
  projectId?: string,
  serverLoader?: (id: string) => Promise<ProjectData | null>
): Promise<ProjectLoadResult> => {
  // If no projectId provided, try to load the last opened project from localStorage
  if (!projectId) {
    try {
      const lastProjectId = localStorage.getItem('devmirror_last_project_id');
      if (lastProjectId && lastProjectId !== 'null') {
        projectId = lastProjectId;
      }
    } catch (error) {
      console.warn('Failed to get last project ID from localStorage:', error);
    }
  }

  // If still no projectId, return empty result
  if (!projectId || projectId === 'new') {
    return { success: true, source: 'none' };
  }

  // Try to load from server first if authenticated and serverLoader provided
  if (serverLoader) {
    try {
      console.log(`🔄 Attempting to load project ${projectId} from server...`);
      const serverProject = await serverLoader(projectId);
      
      if (serverProject) {
        console.log(`✅ Successfully loaded project from server: ${serverProject.name}`);
        
        // Save to localStorage as backup
        try {
          const storageKey = `devmirror_project_${projectId}`;
          localStorage.setItem(storageKey, JSON.stringify({
            ...serverProject,
            lastSaved: new Date().toISOString(),
            source: 'server'
          }));
          localStorage.setItem('devmirror_last_project_id', projectId);
        } catch (error) {
          console.warn('Failed to backup project to localStorage:', error);
        }

        return {
          success: true,
          project: serverProject,
          source: 'server'
        };
      }
    } catch (error) {
      console.warn(`⚠️ Failed to load project from server:`, error);
      // Continue to localStorage fallback
    }
  }

  // Fallback to localStorage
  try {
    const storageKey = `devmirror_project_${projectId}`;
    const stored = localStorage.getItem(storageKey);
    
    if (stored) {
      const project = JSON.parse(stored);
      console.log(`✅ Loaded project from localStorage: ${project.name || 'Unnamed Project'}`);
      
      // Update last project ID
      localStorage.setItem('devmirror_last_project_id', projectId);
      
      return {
        success: true,
        project: {
          projectId: projectId,
          name: project.name || 'Recovered Project',
          description: project.description || 'Recovered from local storage',
          files: project.files || [],
          lastSaved: project.lastSaved || new Date().toISOString()
        },
        source: 'localStorage'
      };
    }
  } catch (error) {
    console.error('Failed to load from localStorage:', error);
    return {
      success: false,
      error: 'Failed to load project from local storage',
      source: 'none'
    };
  }

  return {
    success: false,
    error: 'Project not found',
    source: 'none'
  };
};

export const getProjectsList = (): Array<{id: string, name: string, lastModified: string}> => {
  try {
    const projects: Array<{id: string, name: string, lastModified: string}> = [];
    
    // Scan localStorage for projects
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('devmirror_project_')) {
        try {
          const data = localStorage.getItem(key);
          if (data) {
            const project = JSON.parse(data);
            const projectId = key.replace('devmirror_project_', '');
            
            projects.push({
              id: projectId,
              name: project.name || 'Unnamed Project',
              lastModified: project.lastSaved || new Date().toISOString()
            });
          }
        } catch (error) {
          console.warn(`Failed to parse project ${key}:`, error);
        }
      }
    }
    
    // Sort by last modified (newest first)
    return projects.sort((a, b) => 
      new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime()
    );
  } catch (error) {
    console.error('Failed to get projects list:', error);
    return [];
  }
};

export const deleteProject = (projectId: string): boolean => {
  try {
    const storageKey = `devmirror_project_${projectId}`;
    localStorage.removeItem(storageKey);
    
    // Clear last project if it was the deleted one
    const lastProjectId = localStorage.getItem('devmirror_last_project_id');
    if (lastProjectId === projectId) {
      localStorage.removeItem('devmirror_last_project_id');
    }
    
    console.log(`🗑️ Deleted project: ${projectId}`);
    return true;
  } catch (error) {
    console.error('Failed to delete project:', error);
    return false;
  }
};
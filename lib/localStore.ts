import fs from "fs";
import path from "path";

export interface LocalUser {
  id: string;
  name: string;
  email: string;
  password: string;
  isVerified: boolean;
  createdAt: string;
}

export interface LocalProject {
  _id: string;
  id: string;
  userId: string;
  name: string;
  description: string;
  files: any[];
  html?: string;
  css?: string;
  js?: string;
  tags: string[];
  isStarred: boolean;
  lastModified: string;
  createdAt: string;
  updatedAt: string;
}

interface LocalDatabase {
  users: LocalUser[];
  projects: LocalProject[];
}

const DB_FILE = path.join(process.cwd(), ".devmirror-data.json");

function readDb(): LocalDatabase {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initial: LocalDatabase = { users: [], projects: [] };
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf-8");
      return initial;
    }
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
    };
  } catch (error) {
    console.error("Failed to read local store:", error);
    return { users: [], projects: [] };
  }
}

function writeDb(data: LocalDatabase): void {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (error) {
    console.error("Failed to write local store:", error);
  }
}

export const localStore = {
  // ---- Users ----
  findUserByEmail(email: string): LocalUser | null {
    const db = readDb();
    const normalized = email.trim().toLowerCase();
    return db.users.find((u) => u.email.toLowerCase() === normalized) || null;
  },

  createUser(input: {
    name: string;
    email: string;
    password: string;
    isVerified?: boolean;
  }): LocalUser {
    const db = readDb();
    const normalized = input.email.trim().toLowerCase();
    const existing = db.users.find((u) => u.email.toLowerCase() === normalized);
    if (existing) {
      throw new Error("User already exists");
    }
    const user: LocalUser = {
      id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      name: input.name.trim(),
      email: normalized,
      password: input.password,
      isVerified: input.isVerified ?? true,
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    writeDb(db);
    return user;
  },

  // ---- Projects ----
  getProjectsByUser(userId: string): LocalProject[] {
    const db = readDb();
    return db.projects
      .filter((p) => p.userId === userId)
      .sort(
        (a, b) =>
          new Date(b.lastModified).getTime() -
          new Date(a.lastModified).getTime()
      );
  },

  getProjectById(projectId: string, userId: string): LocalProject | null {
    const db = readDb();
    return (
      db.projects.find(
        (p) => (p._id === projectId || p.id === projectId) && p.userId === userId
      ) || null
    );
  },

  createProject(input: {
    userId: string;
    name: string;
    description?: string;
    files?: any[];
    html?: string;
    css?: string;
    js?: string;
    tags?: string[];
    isStarred?: boolean;
  }): LocalProject {
    const db = readDb();
    const now = new Date().toISOString();
    const id = `proj_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const project: LocalProject = {
      _id: id,
      id,
      userId: input.userId,
      name: input.name || "Untitled Project",
      description: input.description || "",
      files: input.files || [],
      html: input.html || "",
      css: input.css || "",
      js: input.js || "",
      tags: input.tags || ["html", "css", "js"],
      isStarred: input.isStarred || false,
      lastModified: now,
      createdAt: now,
      updatedAt: now,
    };
    db.projects.push(project);
    writeDb(db);
    return project;
  },

  updateProject(
    projectId: string,
    userId: string,
    updates: Partial<LocalProject>
  ): LocalProject | null {
    const db = readDb();
    const idx = db.projects.findIndex(
      (p) => (p._id === projectId || p.id === projectId) && p.userId === userId
    );
    if (idx === -1) return null;

    const now = new Date().toISOString();
    db.projects[idx] = {
      ...db.projects[idx],
      ...updates,
      _id: db.projects[idx]._id,
      id: db.projects[idx].id,
      userId: db.projects[idx].userId,
      lastModified: now,
      updatedAt: now,
    };
    writeDb(db);
    return db.projects[idx];
  },

  deleteProject(projectId: string, userId: string): boolean {
    const db = readDb();
    const initialLen = db.projects.length;
    db.projects = db.projects.filter(
      (p) => !((p._id === projectId || p.id === projectId) && p.userId === userId)
    );
    if (db.projects.length !== initialLen) {
      writeDb(db);
      return true;
    }
    return false;
  },

  upsertAutosaveProject(input: {
    projectId?: string;
    userId: string;
    name?: string;
    description?: string;
    files?: any[];
  }): LocalProject {
    if (input.projectId && input.projectId !== "new") {
      const updated = this.updateProject(input.projectId, input.userId, {
        name: input.name || "Untitled Project",
        description: input.description || "",
        files: input.files || [],
      });
      if (updated) return updated;
    }

    return this.createProject({
      userId: input.userId,
      name: input.name || "Untitled Project",
      description: input.description || "",
      files: input.files || [],
    });
  },
};

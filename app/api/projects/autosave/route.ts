import { authOptions } from "@/lib/auth";
import { markDbHealthy, markDbUnhealthy } from "@/lib/dbHealth";
import { localStore } from "@/lib/localStore";
import connectDB from "@/lib/mongodb";
import Project from "@/models/Project";
import { getServerSession } from "next-auth";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { projectId, files, name, description } = await request.json();

    try {
      await connectDB();
      markDbHealthy();

      const projectData = {
        name: name || "Untitled Project",
        description: description || "",
        files: files || [],
        userId: session.user.id,
        lastModified: new Date(),
      };

      let project;
      if (projectId && projectId !== "new") {
        project = await Project.findOneAndUpdate(
          { _id: projectId, userId: session.user.id },
          projectData,
          { new: true, upsert: false }
        );
        if (!project) {
          project = await Project.create(projectData);
        }
      } else {
        project = await Project.create(projectData);
      }

      return NextResponse.json({
        success: true,
        projectId: project._id.toString(),
        message: "Project autosaved successfully",
      });
    } catch (dbError) {
      console.warn(
        "⚠️ MongoDB unavailable during autosave, saving to localStore:",
        (dbError as Error).message
      );
      markDbUnhealthy();

      const localProject = localStore.upsertAutosaveProject({
        projectId,
        userId: session.user.id,
        name,
        description,
        files,
      });

      return NextResponse.json({
        success: true,
        offline: true,
        projectId: localProject.id,
        message: "Project saved locally (database unavailable)",
      });
    }
  } catch (error) {
    console.error("❌ Autosave error:", error);
    return NextResponse.json(
      { error: "Autosave failed", offline: true },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId");

    if (!projectId) {
      return NextResponse.json(
        { error: "Project ID required" },
        { status: 400 }
      );
    }

    try {
      await connectDB();
      const project = await Project.findOne({
        _id: projectId,
        userId: session.user.id,
      });

      if (!project) {
        return NextResponse.json(
          { error: "Project not found" },
          { status: 404 }
        );
      }

      return NextResponse.json({ project });
    } catch (dbError) {
      console.warn(
        "⚠️ MongoDB unavailable loading project, checking localStore:",
        (dbError as Error).message
      );
      const localProject = localStore.getProjectById(
        projectId,
        session.user.id
      );
      if (!localProject) {
        return NextResponse.json(
          { error: "Project not found" },
          { status: 404 }
        );
      }
      return NextResponse.json({ project: localProject, offline: true });
    }
  } catch (error) {
    console.error("❌ Error loading project:", error);
    return NextResponse.json(
      { error: "Failed to load project" },
      { status: 500 }
    );
  }
}

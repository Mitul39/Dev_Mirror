import { authOptions } from "@/lib/auth";
import { localStore } from "@/lib/localStore";
import connectDB from "@/lib/mongodb";
import Project from "@/models/Project";
import { getServerSession } from "next-auth";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await connectDB();
    const projects = await Project.find({ userId: session.user.id }).sort({
      updatedAt: -1,
    });
    return NextResponse.json(projects);
  } catch (error) {
    console.warn(
      "⚠️ MongoDB unavailable in GET /api/projects, using localStore:",
      (error as Error).message
    );
    const localProjects = localStore.getProjectsByUser(session.user.id);
    return NextResponse.json(localProjects);
  }
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { name, description, files, html, css, js, tags, isStarred } =
      await req.json();

    if (!name) {
      return NextResponse.json(
        { error: "Project name is required" },
        { status: 400 }
      );
    }

    try {
      await connectDB();
      const project = await Project.create({
        userId: session.user.id,
        name,
        description: description || "",
        files: files || [],
        html: html || "",
        css: css || "",
        js: js || "",
        tags: tags || ["html", "css", "js"],
        isStarred: Boolean(isStarred),
        lastModified: new Date(),
      });
      return NextResponse.json(project, { status: 201 });
    } catch (dbError) {
      console.warn(
        "⚠️ MongoDB unavailable in POST /api/projects, using localStore:",
        (dbError as Error).message
      );
      const localProject = localStore.createProject({
        userId: session.user.id,
        name,
        description,
        files,
        html,
        css,
        js,
        tags,
        isStarred,
      });
      return NextResponse.json(localProject, { status: 201 });
    }
  } catch (error) {
    console.error("Error creating project:", error);
    return NextResponse.json(
      { error: "Failed to create project" },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id, ...updates } = await req.json();
    if (!id) {
      return NextResponse.json(
        { error: "Project ID is required" },
        { status: 400 }
      );
    }

    try {
      await connectDB();
      const updated = await Project.findOneAndUpdate(
        { _id: id, userId: session.user.id },
        { ...updates, lastModified: new Date() },
        { new: true }
      );
      if (!updated) {
        return NextResponse.json(
          { error: "Project not found" },
          { status: 404 }
        );
      }
      return NextResponse.json(updated);
    } catch (dbError) {
      console.warn(
        "⚠️ MongoDB unavailable in PATCH /api/projects, using localStore:",
        (dbError as Error).message
      );
      const updated = localStore.updateProject(id, session.user.id, updates);
      if (!updated) {
        return NextResponse.json(
          { error: "Project not found" },
          { status: 404 }
        );
      }
      return NextResponse.json(updated);
    }
  } catch (error) {
    console.error("Error updating project:", error);
    return NextResponse.json(
      { error: "Failed to update project" },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    if (!id) {
      return NextResponse.json(
        { error: "Project ID is required" },
        { status: 400 }
      );
    }

    try {
      await connectDB();
      await Project.findOneAndDelete({ _id: id, userId: session.user.id });
      return NextResponse.json({ success: true });
    } catch (dbError) {
      console.warn(
        "⚠️ MongoDB unavailable in DELETE /api/projects, using localStore:",
        (dbError as Error).message
      );
      localStore.deleteProject(id, session.user.id);
      return NextResponse.json({ success: true });
    }
  } catch (error) {
    console.error("Error deleting project:", error);
    return NextResponse.json(
      { error: "Failed to delete project" },
      { status: 500 }
    );
  }
}

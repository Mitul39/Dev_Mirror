import mongoose, { Schema, Document } from "mongoose";

export interface IProject extends Document {
  userId: string;
  name: string;
  description?: string;
  files?: any[];
  html?: string;
  css?: string;
  js?: string;
  tags?: string[];
  isStarred?: boolean;
  lastModified?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
  {
    userId: { type: String, required: true },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    files: { type: [Schema.Types.Mixed], default: [] },
    html: { type: String, default: "" },
    css: { type: String, default: "" },
    js: { type: String, default: "" },
    tags: { type: [String], default: ["html", "css", "js"] },
    isStarred: { type: Boolean, default: false },
    lastModified: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.models.Project ||
  mongoose.model<IProject>("Project", ProjectSchema);

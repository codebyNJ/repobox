import {
  newestFirst,
  PROJECTS,
  type Project,
  projectPath,
  SESSIONS,
  type Session,
} from "@/lib/demo";

export type Hit = { project: Project } | { session: Session };

/** The same rules as the app's palette.rs: up to 4 projects and 8 sessions, newest first,
 *  matched as a case-insensitive substring. */
export function search(query: string): Hit[] {
  const q = query.trim().toLowerCase();
  const has = (text: string) => !q || text.toLowerCase().includes(q);
  const projects = PROJECTS.filter((p) => has(p.name) || has(projectPath(p.name)))
    .slice(0, 4)
    .map((project) => ({ project }));
  const sessions = newestFirst(SESSIONS)
    .filter((s) => has(s.title) || has(s.repo ?? "~/Desktop"))
    .slice(0, 8)
    .map((session) => ({ session }));
  return [...projects, ...sessions];
}

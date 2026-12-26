import { Sidebar } from "./Sidebar";
import styles from "./Workspace.module.css";

export default function WorkspaceLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className={`${styles.workspace} flex h-dvh flex-col overflow-hidden lg:flex-row`}>
      <Sidebar />
      <main className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-7 xl:p-10">
        {children}
      </main>
    </div>
  );
}

import { ProjectList } from "@/components/ProjectList";

export default function ProjectsPage() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">
        プロジェクト管理
      </h1>
      <ProjectList />
    </div>
  );
}

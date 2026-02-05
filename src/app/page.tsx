import { Timer } from "@/components/Timer";

export default function Home() {
  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">
        タイマー
      </h1>
      <Timer />
    </div>
  );
}

import { NewsList } from '@/components/NewsList';

export const metadata = {
  title: '建築ニュース | 工数トラッカー',
  description: '建築・建設業界の最新ニュースをお届けします',
};

export default function NewsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">
          建築業界ニュース
        </h1>
        <p className="text-gray-600">
          建設・建築業界の最新ニュースをウェブ上から収集して表示しています。
          タイトル、詳細、編集者情報をまとめてご覧いただけます。
        </p>
      </div>

      <NewsList />
    </div>
  );
}

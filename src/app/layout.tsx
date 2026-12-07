import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '人生本记｜把岁月，慢慢说给你听',
  description: '温和记录、忠实整理并珍藏长辈口述的人生故事。',
  keywords: ['口述史', '人生纪念册', '家庭回忆', '长辈', '人生本记'],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased">{children}</body>
    </html>
  );
}

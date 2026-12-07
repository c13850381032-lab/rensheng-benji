import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '人生之书｜把岁月，慢慢说给你听',
  description: '面向长辈的温和口述史整理与人生纪念册。录下故事、整理回忆，把一生的微光留给最爱的人。',
  keywords: ['口述史', '人生纪念册', '家庭回忆', '长辈', '人生故事'],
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

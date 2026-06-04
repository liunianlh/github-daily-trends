import type { Metadata } from "next";
import Link from "next/link";
import { ThemeBootScript, ThemeSwitcher } from "./theme-switcher";
import "./globals.css";

export const metadata: Metadata = {
  title: "GitHub 开源日报与趋势雷达",
  description: "面向中文读者的 GitHub 开源日报、AI 专栏和分类趋势数据面板。"
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <ThemeBootScript />
      </head>
      <body>
        <div className="shell">
          <header className="topbar">
            <div className="topbar-inner">
              <Link className="brand" href="/">
                <span className="brand-mark">GitHub 开源日报</span>
                <span className="brand-subtitle">日报 + AI 专栏 + 趋势雷达</span>
              </Link>
              <nav className="nav" aria-label="主导航">
                <Link href="/">今日</Link>
                <Link href="/ai">AI 专栏</Link>
                <Link href="/trends">趋势</Link>
                <Link href="/archive">归档</Link>
              </nav>
            </div>
          </header>
          {children}
          <ThemeSwitcher />
        </div>
      </body>
    </html>
  );
}

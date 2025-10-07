import { ReactQueryProvider } from '@/lib/react-query';
import './globals.css';

export const metadata = { title: 'Lightning Split' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-zinc-950 text-zinc-100">
        <ReactQueryProvider>
          <header className="border-b border-zinc-800">
            <div className="mx-auto max-w-5xl px-4 py-3 flex items-center gap-6">
              <div className="font-semibold">⚡ Lightning Split</div>
              <nav className="text-sm opacity-80 flex gap-4">
                <a href="/" className="hover:opacity-100">
                  Dashboard
                </a>
                <a href="/receipts" className="hover:opacity-100">
                  Receipts
                </a>
              </nav>
            </div>
          </header>
          <div className="mx-auto max-w-5xl px-4 py-6">{children}</div>
        </ReactQueryProvider>
      </body>
    </html>
  );
}

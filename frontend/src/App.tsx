import { useState } from 'react';
import { SidebarProvider } from './components/ui/sidebar';
import { AppSidebar } from './components/AppSidebar';
import { Header } from './components/Header';
import { Dashboard } from './components/screens/Dashboard';
import { AIPersona } from './components/screens/AIPersona';
import { RAGChat } from './components/screens/RAGChat';
import { CodeInspector } from './components/screens/CodeInspector';
import { SQLGenerator } from './components/screens/SQLGenerator';
import { KnowledgeBase } from './components/screens/KnowledgeBase';
import { EmailAnalysis } from './components/screens/EmailAnalysis';
import { ReportWriter } from './components/screens/ReportWriter';
import { Schedule } from './components/screens/Schedule';
import { Settings } from './components/screens/Settings';
import { AuthScreen } from './components/screens/AuthScreen';
import { Toaster } from './components/ui/sonner';

export type Screen = 'dashboard' | 'persona' | 'rag' | 'code' | 'sql' | 'knowledge' | 'email' | 'report' | 'schedule' | 'settings';

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<Screen>('dashboard');
  const [isDark, setIsDark] = useState(false);
  const [userName, setUserName] = useState('');

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  const handleLogin = (name: string) => {
    setUserName(name);
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setUserName('');
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'dashboard':
        return <Dashboard onNavigate={setCurrentScreen} />;
      case 'persona':
        return <AIPersona />;
      case 'rag':
        return <RAGChat />;
      case 'code':
        return <CodeInspector />;
      case 'sql':
        return <SQLGenerator />;
      case 'knowledge':
        return <KnowledgeBase />;
      case 'email':
        return <EmailAnalysis />;
      case 'report':
        return <ReportWriter />;
      case 'schedule':
        return <Schedule />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard onNavigate={setCurrentScreen} />;
    }
  };

  if (!isAuthenticated) {
    return <AuthScreen onLogin={handleLogin} />;
  }

  return (
    <div className={isDark ? 'dark' : ''}>
      <SidebarProvider defaultOpen>
        <div className="flex h-screen w-full bg-background">
          <AppSidebar 
            currentScreen={currentScreen} 
            onNavigate={setCurrentScreen}
            userName={userName}
            onLogout={handleLogout}
          />
          <div className="flex flex-1 flex-col overflow-hidden">
            <Header isDark={isDark} onToggleTheme={toggleTheme} />
            <main className="flex-1 overflow-auto">
              {renderScreen()}
            </main>
          </div>
        </div>
        <Toaster />
      </SidebarProvider>
    </div>
  );
}

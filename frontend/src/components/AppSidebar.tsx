import { Screen } from '../App';
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from './ui/sidebar';
import {
  LayoutDashboard,
  User,
  MessageSquareText,
  Code2,
  Database,
  BookOpen,
  Mail,
  FileEdit,
  Calendar,
  Settings,
  LogOut,
} from 'lucide-react';

interface AppSidebarProps {
  currentScreen: Screen;
  onNavigate: (screen: Screen) => void;
  userName: string;
  onLogout: () => void;
}

export function AppSidebar({ currentScreen, onNavigate, userName, onLogout }: AppSidebarProps) {
  const mainItems = [
    { id: 'dashboard' as Screen, label: '대시보드', icon: LayoutDashboard },
    { id: 'persona' as Screen, label: 'AI 페르소나', icon: User },
    { id: 'rag' as Screen, label: 'RAG 채팅', icon: MessageSquareText },
    { id: 'code' as Screen, label: '코드 분석', icon: Code2 },
    { id: 'sql' as Screen, label: 'SQL 생성', icon: Database },
    { id: 'knowledge' as Screen, label: '지식 자료', icon: BookOpen },
  ];

  const toolItems = [
    { id: 'email' as Screen, label: '메일 분석', icon: Mail },
    { id: 'report' as Screen, label: '보고서 작성', icon: FileEdit },
    { id: 'schedule' as Screen, label: '일정 관리', icon: Calendar },
  ];

  const adminItems = [
    { id: 'settings' as Screen, label: '설정', icon: Settings },
  ];

  return (
    <Sidebar className="border-r border-sidebar-border">
      <SidebarHeader className="border-b border-sidebar-border px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-cyan-500 shadow-lg">
            <Code2 className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-sidebar-foreground">AIDEN</h2>
            <p className="text-xs text-muted-foreground">에이든 v2025.10</p>
          </div>
        </div>
      </SidebarHeader>
      
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>메인</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    onClick={() => onNavigate(item.id)}
                    isActive={currentScreen === item.id}
                    className="w-full"
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>도구</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {toolItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    onClick={() => onNavigate(item.id)}
                    isActive={currentScreen === item.id}
                    className="w-full"
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel>관리</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {adminItems.map((item) => (
                <SidebarMenuItem key={item.id}>
                  <SidebarMenuButton
                    onClick={() => onNavigate(item.id)}
                    isActive={currentScreen === item.id}
                    className="w-full"
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-4">
        <div className="flex items-center gap-3 rounded-lg bg-sidebar-accent px-3 py-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-cyan-500">
            <span className="text-xs text-white">{userName.charAt(0).toUpperCase()}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm text-sidebar-foreground truncate">{userName}</p>
            <p className="text-xs text-muted-foreground">개발자</p>
          </div>
          <button 
            className="text-muted-foreground hover:text-destructive transition-colors"
            onClick={onLogout}
            title="로그아웃"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}

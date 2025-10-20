import { Screen } from '../../App';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import {
  User,
  MessageSquareText,
  Code2,
  Database,
  BookOpen,
  Mail,
  FileEdit,
  Activity,
  Clock,
  TrendingUp,
  Bell,
  Calendar,
} from 'lucide-react';

interface DashboardProps {
  onNavigate: (screen: Screen) => void;
}

export function Dashboard({ onNavigate }: DashboardProps) {
  const modules = [
    {
      id: 'persona' as Screen,
      title: 'AI 페르소나',
      description: '음성 기반 실시간 대화형 AI 개발 파트너',
      icon: User,
      gradient: 'from-blue-500 to-cyan-500',
    },
    {
      id: 'rag' as Screen,
      title: 'RAG 채팅',
      description: '업로드 자료 기반 정확한 AI 답변',
      icon: MessageSquareText,
      gradient: 'from-cyan-500 to-blue-500',
    },
    {
      id: 'code' as Screen,
      title: '코드 분석',
      description: '코드 구조 분석 및 자동 문서화',
      icon: Code2,
      gradient: 'from-purple-500 to-pink-500',
    },
    {
      id: 'sql' as Screen,
      title: 'SQL 생성',
      description: '시스템별 자연어를 SQL 쿼리로 자동 변환',
      icon: Database,
      gradient: 'from-green-500 to-emerald-500',
    },
    {
      id: 'knowledge' as Screen,
      title: '지식 자료',
      description: '엑셀, PDF 등 모든 자료 통합 관리 및 검색',
      icon: BookOpen,
      gradient: 'from-orange-500 to-amber-500',
    },
    {
      id: 'email' as Screen,
      title: '메일 분석',
      description: '고객 메일 분석 및 회신 초안 자동 작성',
      icon: Mail,
      gradient: 'from-indigo-500 to-blue-500',
    },
  ];

  const stats = [
    { label: '오늘 세션', value: '12', icon: Activity },
    { label: '분석한 코드', value: '847 파일', icon: Code2 },
    { label: '평균 응답 시간', value: '1.2초', icon: Clock },
    { label: '정확도', value: '94.8%', icon: TrendingUp },
  ];

  return (
    <div className="space-y-6 p-6">
      {/* Welcome Section */}
      <div className="space-y-2">
        <h1>AIDEN에 오신 것을 환영합니다</h1>
        <p className="text-muted-foreground">
          LangGraph & Ollama 기반 AI 개발 협업 콘솔
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="mt-1">{stat.value}</p>
              </div>
              <stat.icon className="h-8 w-8 text-muted-foreground opacity-50" />
            </div>
          </Card>
        ))}
      </div>

      {/* Modules Grid */}
      <div>
        <h2 className="mb-4">모듈</h2>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {modules.map((module) => (
            <Card
              key={module.id}
              className="cursor-pointer overflow-hidden transition-all hover:shadow-lg hover:scale-[1.02]"
              onClick={() => onNavigate(module.id)}
            >
              <div className={`h-2 bg-gradient-to-r ${module.gradient}`} />
              <div className="p-6">
                <div className="flex items-start gap-4">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-lg bg-gradient-to-br ${module.gradient}`}
                  >
                    <module.icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3>{module.title}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {module.description}
                    </p>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Today's Schedule */}
      <Card className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Calendar className="h-5 w-5 text-blue-600" />
            <h3>오늘의 일정</h3>
          </div>
          <Badge className="bg-blue-600">3개</Badge>
        </div>
        <div className="space-y-2">
          {[
            { time: '10:00', title: '프로젝트 킥오프 회의', priority: 'high' },
            { time: '14:00', title: '코드 리뷰', priority: 'medium' },
            { time: '16:00', title: 'DB 성능 점검', priority: 'high' },
          ].map((event, i) => (
            <div
              key={i}
              className={`flex items-center gap-3 p-3 rounded-lg bg-white border ${
                event.priority === 'high' ? 'border-l-4 border-l-red-500' : 'border-l-4 border-l-blue-500'
              }`}
            >
              <Clock className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm">{event.time}</span>
              <span className="text-sm flex-1">{event.title}</span>
              {event.priority === 'high' && <Bell className="h-4 w-4 text-red-600" />}
            </div>
          ))}
        </div>
        <button 
          onClick={() => onNavigate('schedule')}
          className="mt-4 w-full text-center text-sm text-blue-600 hover:underline"
        >
          전체 일정 보기 →
        </button>
      </Card>

      {/* Recent Activity */}
      <Card className="p-6">
        <h3 className="mb-4">최근 활동</h3>
        <div className="space-y-3">
          {[
            { action: '민사 시스템 SQL 쿼리 생성', time: '2분 전' },
            { action: 'React 컴포넌트 구조 분석 완료', time: '15분 전' },
            { action: '고객 메일 회신 초안 작성', time: '1시간 전' },
            { action: '주간 보고서 자동 생성', time: '2시간 전' },
          ].map((activity, i) => (
            <div key={i} className="flex items-center justify-between border-b border-border pb-3 last:border-0">
              <p className="text-sm">{activity.action}</p>
              <p className="text-xs text-muted-foreground">{activity.time}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

import { useState } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Label } from '../ui/label';
import { Calendar, Clock, Plus, Edit, Trash2, Bell, Users } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

type ViewMode = 'day' | 'week' | 'month';

interface Event {
  id: number;
  title: string;
  date: string;
  time: string;
  type: 'personal' | 'team' | 'admin';
  priority: 'low' | 'medium' | 'high';
  description?: string;
  attendees?: string[];
}

export function Schedule() {
  const [viewMode, setViewMode] = useState<ViewMode>('week');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    date: '',
    time: '',
    type: 'personal' as const,
    priority: 'medium' as const,
    description: '',
  });

  const events: Event[] = [
    {
      id: 1,
      title: '프로젝트 킥오프 회의',
      date: '2024-10-20',
      time: '10:00',
      type: 'team',
      priority: 'high',
      description: '민사 시스템 개발 프로젝트 시작',
      attendees: ['홍길동', '김철수', '이영희'],
    },
    {
      id: 2,
      title: '코드 리뷰',
      date: '2024-10-20',
      time: '14:00',
      type: 'personal',
      priority: 'medium',
      description: '형사 시스템 코드 검토',
    },
    {
      id: 3,
      title: '[공지] 전사 워크숍',
      date: '2024-10-22',
      time: '09:00',
      type: 'admin',
      priority: 'high',
      description: '관리자가 등록한 전체 일정',
      attendees: ['전직원'],
    },
    {
      id: 4,
      title: '주간 정기 회의',
      date: '2024-10-24',
      time: '14:00',
      type: 'team',
      priority: 'medium',
      description: '주간 진행 상황 공유',
      attendees: ['개발팀'],
    },
    {
      id: 5,
      title: 'DB 성능 점검',
      date: '2024-10-21',
      time: '16:00',
      type: 'personal',
      priority: 'high',
    },
  ];

  const todayEvents = events.filter(e => e.date === '2024-10-20');

  const handleAddEvent = () => {
    if (!newEvent.title || !newEvent.date || !newEvent.time) {
      toast.error('모든 필수 항목을 입력해주세요');
      return;
    }

    toast.success('일정이 추가되었습니다!');
    setIsDialogOpen(false);
    setNewEvent({
      title: '',
      date: '',
      time: '',
      type: 'personal',
      priority: 'medium',
      description: '',
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'border-l-4 border-l-red-500 bg-red-50/50';
      case 'medium':
        return 'border-l-4 border-l-yellow-500 bg-yellow-50/50';
      default:
        return 'border-l-4 border-l-blue-500 bg-blue-50/50';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'admin':
        return 'bg-purple-100 text-purple-700 border-purple-300';
      case 'team':
        return 'bg-blue-100 text-blue-700 border-blue-300';
      default:
        return 'bg-green-100 text-green-700 border-green-300';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1>일정 관리</h1>
          <p className="text-muted-foreground">
            개인 및 팀 일정을 관리하고 중요 일정을 확인하세요
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700">
              <Plus className="h-4 w-4 mr-2" />
              일정 추가
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>새 일정 추가</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div>
                <Label>일정 제목 *</Label>
                <Input
                  value={newEvent.title}
                  onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })}
                  placeholder="회의 제목 또는 업무명"
                  className="mt-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>날짜 *</Label>
                  <Input
                    type="date"
                    value={newEvent.date}
                    onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })}
                    className="mt-2"
                  />
                </div>
                <div>
                  <Label>시간 *</Label>
                  <Input
                    type="time"
                    value={newEvent.time}
                    onChange={(e) => setNewEvent({ ...newEvent, time: e.target.value })}
                    className="mt-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>일정 유형</Label>
                  <select
                    value={newEvent.type}
                    onChange={(e) => setNewEvent({ ...newEvent, type: e.target.value as any })}
                    className="mt-2 w-full rounded-lg border border-input bg-input-background px-3 py-2"
                  >
                    <option value="personal">개인</option>
                    <option value="team">팀</option>
                  </select>
                </div>
                <div>
                  <Label>우선순위</Label>
                  <select
                    value={newEvent.priority}
                    onChange={(e) => setNewEvent({ ...newEvent, priority: e.target.value as any })}
                    className="mt-2 w-full rounded-lg border border-input bg-input-background px-3 py-2"
                  >
                    <option value="low">낮음</option>
                    <option value="medium">보통</option>
                    <option value="high">높음</option>
                  </select>
                </div>
              </div>

              <div>
                <Label>설명</Label>
                <Textarea
                  value={newEvent.description}
                  onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })}
                  placeholder="일정에 대한 상세 설명"
                  className="mt-2"
                />
              </div>

              <Button onClick={handleAddEvent} className="w-full">
                일정 저장
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Today's Summary Card */}
      <Card className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Calendar className="h-6 w-6 text-blue-600" />
            <div>
              <h3>오늘의 일정</h3>
              <p className="text-sm text-muted-foreground">2024년 10월 20일 월요일</p>
            </div>
          </div>
          <Badge className="bg-blue-600">
            {todayEvents.length}개 일정
          </Badge>
        </div>

        <div className="space-y-2">
          {todayEvents.slice(0, 3).map((event) => (
            <div
              key={event.id}
              className={`p-3 rounded-lg ${getPriorityColor(event.priority)} border border-border`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Clock className="h-4 w-4" />
                    <span className="text-sm">{event.time}</span>
                    <Badge variant="outline" className={getTypeColor(event.type)}>
                      {event.type === 'admin' ? '전체' : event.type === 'team' ? '팀' : '개인'}
                    </Badge>
                  </div>
                  <p className="text-sm">{event.title}</p>
                </div>
                {event.priority === 'high' && (
                  <Bell className="h-4 w-4 text-red-600" />
                )}
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* View Mode Tabs */}
      <Card className="p-6">
        <Tabs value={viewMode} onValueChange={(v) => setViewMode(v as ViewMode)}>
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="day">일간</TabsTrigger>
            <TabsTrigger value="week">주간</TabsTrigger>
            <TabsTrigger value="month">월간</TabsTrigger>
          </TabsList>

          <TabsContent value="day">
            <ScrollArea className="h-[600px]">
              <div className="space-y-3">
                {todayEvents.map((event) => (
                  <div
                    key={event.id}
                    className={`p-4 rounded-lg ${getPriorityColor(event.priority)} border border-border`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Clock className="h-4 w-4" />
                          <span className="text-sm">{event.time}</span>
                          <Badge variant="outline" className={getTypeColor(event.type)}>
                            {event.type === 'admin' ? '전체' : event.type === 'team' ? '팀' : '개인'}
                          </Badge>
                          {event.priority === 'high' && (
                            <Badge className="bg-red-600">긴급</Badge>
                          )}
                        </div>
                        <h4>{event.title}</h4>
                        {event.description && (
                          <p className="text-sm text-muted-foreground mt-1">{event.description}</p>
                        )}
                        {event.attendees && (
                          <div className="flex items-center gap-2 mt-2">
                            <Users className="h-4 w-4 text-muted-foreground" />
                            <p className="text-xs text-muted-foreground">
                              {event.attendees.join(', ')}
                            </p>
                          </div>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="ghost">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          <TabsContent value="week">
            <div className="space-y-4">
              {['월', '화', '수', '목', '금'].map((day, index) => {
                const date = `2024-10-${20 + index}`;
                const dayEvents = events.filter(e => e.date === date);
                
                return (
                  <div key={day} className="border border-border rounded-lg p-4">
                    <h4 className="mb-3">{day}요일 (10/{20 + index})</h4>
                    {dayEvents.length === 0 ? (
                      <p className="text-sm text-muted-foreground">일정 없음</p>
                    ) : (
                      <div className="space-y-2">
                        {dayEvents.map((event) => (
                          <div
                            key={event.id}
                            className={`p-3 rounded ${getPriorityColor(event.priority)} border border-border`}
                          >
                            <div className="flex items-center gap-2">
                              <Clock className="h-4 w-4" />
                              <span className="text-sm">{event.time}</span>
                              <span className="text-sm">-</span>
                              <span className="text-sm">{event.title}</span>
                              <Badge variant="outline" className={getTypeColor(event.type)}>
                                {event.type === 'admin' ? '전체' : event.type === 'team' ? '팀' : '개인'}
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="month">
            <div className="grid grid-cols-7 gap-2">
              {['일', '월', '화', '수', '목', '금', '토'].map((day) => (
                <div key={day} className="text-center p-2">
                  <p className="text-sm">{day}</p>
                </div>
              ))}
              {Array.from({ length: 35 }, (_, i) => {
                const dayNum = i - 1;
                const hasEvent = events.some(e => {
                  const eventDay = parseInt(e.date.split('-')[2]);
                  return eventDay === dayNum;
                });
                
                return (
                  <div
                    key={i}
                    className={`aspect-square border border-border rounded-lg p-2 ${
                      dayNum === 20 ? 'bg-blue-50 border-blue-500' : 'bg-white'
                    } ${hasEvent ? 'ring-2 ring-blue-300' : ''}`}
                  >
                    {dayNum > 0 && dayNum <= 31 && (
                      <>
                        <p className="text-sm">{dayNum}</p>
                        {hasEvent && (
                          <div className="h-1 w-1 rounded-full bg-blue-600 mx-auto mt-1" />
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </Card>

      <Card className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
        <h4 className="mb-3">📅 일정 관리 안내</h4>
        <div className="space-y-2 text-sm text-muted-foreground">
          <p>• <strong>개인 일정:</strong> 본인만 볼 수 있는 일정입니다</p>
          <p>• <strong>팀 일정:</strong> 팀원들과 공유되는 일정입니다</p>
          <p>• <strong>전체 일정:</strong> 관리자가 등록한 전사 일정입니다</p>
          <p>• 우선순위가 높은 일정은 알림으로 표시됩니다</p>
        </div>
      </Card>
    </div>
  );
}

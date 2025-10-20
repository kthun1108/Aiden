import { useState } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Label } from '../ui/label';
import { Switch } from '../ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Badge } from '../ui/badge';
import { Separator } from '../ui/separator';
import { ScrollArea } from '../ui/scroll-area';
import { Network, Cpu, Database, MessageSquare, Save, RotateCcw, PlayCircle, StopCircle, Terminal, Activity, Plus, Edit, Trash2, Folder, Table, Upload, Sparkles, Check, X, AlertCircle } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { toast } from 'sonner@2.0.3';

interface SystemConfig {
  id: number;
  category: '민사' | '형사';
  name: string;
  code: string;
  description: string;
  active: boolean;
}

export function Settings() {
  const [serverStatus, setServerStatus] = useState<'stopped' | 'starting' | 'running' | 'stopping'>('stopped');
  const [serverLogs, setServerLogs] = useState([
    { time: '14:23:45', level: 'INFO', message: 'FastAPI 서버가 준비되었습니다' },
    { time: '14:23:46', level: 'INFO', message: 'Ollama 연결 확인 완료' },
    { time: '14:23:47', level: 'SUCCESS', message: '서버가 http://0.0.0.0:8000 에서 실행 중입니다' },
  ]);

  const [systems, setSystems] = useState<SystemConfig[]>([
    { id: 1, category: '민사', name: '전자소송포털', code: 'CIVIL_PORTAL', description: '민사 전자소송 포털 시스템', active: true },
    { id: 2, category: '민사', name: '본안사무', code: 'CIVIL_MAIN', description: '민사 본안사무 처리 시스템', active: true },
    { id: 3, category: '민사', name: '신청사무', code: 'CIVIL_REQUEST', description: '민사 신청사무 관리 시스템', active: true },
    { id: 4, category: '민사', name: '집행사무', code: 'CIVIL_EXEC', description: '민사 집행사무 시스템', active: false },
    { id: 5, category: '민사', name: '기록관리', code: 'CIVIL_RECORD', description: '민사 기록 관리 시스템', active: true },
    { id: 6, category: '형사', name: '전자소송포털', code: 'CRIMINAL_PORTAL', description: '형사 전자소송 포털 시스템', active: true },
    { id: 7, category: '형사', name: '본안사무', code: 'CRIMINAL_MAIN', description: '형사 본안사무 처리 시스템', active: true },
    { id: 8, category: '형사', name: '신청사무', code: 'CRIMINAL_REQUEST', description: '형사 신청사무 관리 시스템', active: false },
    { id: 9, category: '형사', name: '집행사무', code: 'CRIMINAL_EXEC', description: '형사 집행사무 시스템', active: true },
    { id: 10, category: '형사', name: '기록관리', code: 'CRIMINAL_RECORD', description: '형사 기록 관리 시스템', active: true },
  ]);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newSystem, setNewSystem] = useState({
    category: '민사' as '민사' | '형사',
    name: '',
    code: '',
    description: '',
  });

  const handleSave = () => {
    toast.success('설정이 저장되었습니다!');
  };

  const handleStartServer = () => {
    setServerStatus('starting');
    setServerLogs(prev => [...prev, { 
      time: new Date().toLocaleTimeString('ko-KR'), 
      level: 'INFO', 
      message: '서버 시작 중...' 
    }]);
    
    setTimeout(() => {
      setServerStatus('running');
      setServerLogs(prev => [...prev, { 
        time: new Date().toLocaleTimeString('ko-KR'), 
        level: 'SUCCESS', 
        message: '서버가 성공적으로 시작되었습니다' 
      }]);
      toast.success('서버가 시작되었습니다!');
    }, 2000);
  };

  const handleStopServer = () => {
    setServerStatus('stopping');
    setServerLogs(prev => [...prev, { 
      time: new Date().toLocaleTimeString('ko-KR'), 
      level: 'INFO', 
      message: '서버 중지 중...' 
    }]);
    
    setTimeout(() => {
      setServerStatus('stopped');
      setServerLogs(prev => [...prev, { 
        time: new Date().toLocaleTimeString('ko-KR'), 
        level: 'INFO', 
        message: '서버가 중지되었습니다' 
      }]);
      toast.info('서버가 중지되었습니다');
    }, 1500);
  };

  const handleClearLogs = () => {
    setServerLogs([]);
    toast.success('로그가 삭제되었습니다');
  };

  const handleAddSystem = () => {
    if (!newSystem.name || !newSystem.code) {
      toast.error('필수 항목을 입력해주세요');
      return;
    }
    
    const newId = Math.max(...systems.map(s => s.id)) + 1;
    setSystems([...systems, { ...newSystem, id: newId, active: true }]);
    setIsAddDialogOpen(false);
    setNewSystem({ category: '민사', name: '', code: '', description: '' });
    toast.success('시스템이 추가되었습니다!');
  };

  const handleToggleSystem = (id: number) => {
    setSystems(systems.map(s => s.id === id ? { ...s, active: !s.active } : s));
    toast.success('시스템 상태가 변경되었습니다');
  };

  const handleDeleteSystem = (id: number) => {
    setSystems(systems.filter(s => s.id !== id));
    toast.success('시스템이 삭제되었습니다');
  };

  return (
    <div className="p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div>
          <h1>설정</h1>
          <p className="text-muted-foreground">
            LangGraph, 모델, 프롬프트 및 서버 연결 구성
          </p>
        </div>

        <Tabs defaultValue="server" className="w-full">
          <TabsList className="grid grid-cols-4 lg:grid-cols-8">
            <TabsTrigger value="server">서버</TabsTrigger>
            <TabsTrigger value="systems">시스템</TabsTrigger>
            <TabsTrigger value="schema">스키마</TabsTrigger>
            <TabsTrigger value="connection">연결</TabsTrigger>
            <TabsTrigger value="model">모델</TabsTrigger>
            <TabsTrigger value="prompts">프롬프트</TabsTrigger>
            <TabsTrigger value="langgraph">LangGraph</TabsTrigger>
            <TabsTrigger value="database">DB</TabsTrigger>
          </TabsList>

          {/* Server Management */}
          <TabsContent value="server" className="space-y-4">
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <PlayCircle className="h-5 w-5 text-blue-600" />
                <h3>로컬 서버 제어</h3>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <Activity className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="text-sm">서버 상태</p>
                        <p className="text-xs text-muted-foreground">FastAPI Backend + Ollama</p>
                      </div>
                    </div>
                    <Badge 
                      variant={serverStatus === 'running' ? 'default' : 'secondary'}
                      className={serverStatus === 'running' ? 'bg-green-500 gap-2' : 'gap-2'}
                    >
                      {serverStatus === 'running' && <div className="h-2 w-2 rounded-full bg-white animate-pulse" />}
                      {serverStatus === 'stopped' && '중지됨'}
                      {serverStatus === 'starting' && '시작 중...'}
                      {serverStatus === 'running' && '실행 중'}
                      {serverStatus === 'stopping' && '중지 중...'}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      onClick={handleStartServer}
                      disabled={serverStatus === 'running' || serverStatus === 'starting'}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <PlayCircle className="h-4 w-4 mr-2" />
                      서버 시작
                    </Button>
                    <Button
                      onClick={handleStopServer}
                      disabled={serverStatus === 'stopped' || serverStatus === 'stopping'}
                      variant="destructive"
                    >
                      <StopCircle className="h-4 w-4 mr-2" />
                      서버 중지
                    </Button>
                  </div>
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>호스트 주소</Label>
                    <Input
                      placeholder="0.0.0.0"
                      defaultValue="0.0.0.0"
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label>포트</Label>
                    <Input
                      type="number"
                      placeholder="8000"
                      defaultValue="8000"
                      className="mt-2"
                    />
                  </div>
                </div>

                <div>
                  <Label>작업 디렉토리</Label>
                  <Input
                    placeholder="/home/user/aiden-server"
                    defaultValue="/home/user/aiden-server"
                    className="mt-2"
                  />
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <Label>시스템 시작 시 자동 실행</Label>
                    <p className="text-sm text-muted-foreground">
                      부팅 시 자동으로 서버 시작
                    </p>
                  </div>
                  <Switch />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>GPU 가속 활성화</Label>
                    <p className="text-sm text-muted-foreground">
                      CUDA를 사용하여 GPU에서 모델 실행
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>
            </Card>

            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Terminal className="h-5 w-5 text-blue-600" />
                  <h3>서버 로그</h3>
                </div>
                <Button variant="outline" size="sm" onClick={handleClearLogs}>
                  로그 지우기
                </Button>
              </div>

              <ScrollArea className="h-64 rounded-lg bg-slate-950 p-4">
                <div className="space-y-1 font-mono text-xs">
                  {serverLogs.map((log, i) => (
                    <div key={i} className="flex gap-3">
                      <span className="text-slate-500">{log.time}</span>
                      <span className={
                        log.level === 'SUCCESS' ? 'text-green-400' :
                        log.level === 'ERROR' ? 'text-red-400' :
                        log.level === 'WARNING' ? 'text-yellow-400' :
                        'text-blue-400'
                      }>
                        [{log.level}]
                      </span>
                      <span className="text-slate-300">{log.message}</span>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </Card>

            <Card className="p-6">
              <h3 className="mb-4">시스템 리소스</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>CPU 사용률</Label>
                    <span className="text-sm">24%</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500" style={{ width: '24%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>RAM 사용량</Label>
                    <span className="text-sm">12.4 GB / 32 GB</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-green-500" style={{ width: '38%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>GPU VRAM</Label>
                    <span className="text-sm">18.2 GB / 24 GB</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-purple-500" style={{ width: '76%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Label>디스크 사용량</Label>
                    <span className="text-sm">245 GB / 1 TB</span>
                  </div>
                  <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div className="h-full bg-orange-500" style={{ width: '24%' }} />
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* System Management */}
          <TabsContent value="systems" className="space-y-4">
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Folder className="h-5 w-5 text-blue-600" />
                  <div>
                    <h3>시스템 관리</h3>
                    <p className="text-sm text-muted-foreground">
                      민사/형사 하위 시스템 추가 및 관리
                    </p>
                  </div>
                </div>

                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-gradient-to-r from-blue-600 to-cyan-600">
                      <Plus className="h-4 w-4 mr-2" />
                      시스템 추가
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>새 시스템 추가</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                      <div>
                        <Label>카테고리 *</Label>
                        <select
                          value={newSystem.category}
                          onChange={(e) => setNewSystem({ ...newSystem, category: e.target.value as '민사' | '형사' })}
                          className="mt-2 w-full rounded-lg border border-input bg-input-background px-3 py-2"
                        >
                          <option value="민사">민사</option>
                          <option value="형사">형사</option>
                        </select>
                      </div>

                      <div>
                        <Label>시스템명 *</Label>
                        <Input
                          value={newSystem.name}
                          onChange={(e) => setNewSystem({ ...newSystem, name: e.target.value })}
                          placeholder="예: 전자소송포털"
                          className="mt-2"
                        />
                      </div>

                      <div>
                        <Label>시스템 코드 *</Label>
                        <Input
                          value={newSystem.code}
                          onChange={(e) => setNewSystem({ ...newSystem, code: e.target.value.toUpperCase() })}
                          placeholder="예: CIVIL_PORTAL"
                          className="mt-2"
                        />
                      </div>

                      <div>
                        <Label>설명</Label>
                        <Textarea
                          value={newSystem.description}
                          onChange={(e) => setNewSystem({ ...newSystem, description: e.target.value })}
                          placeholder="시스템 설명 입력"
                          className="mt-2"
                        />
                      </div>

                      <Button onClick={handleAddSystem} className="w-full">
                        추가하기
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="space-y-6">
                {/* 민사 시스템 */}
                <div>
                  <h4 className="mb-3 flex items-center gap-2">
                    <Badge className="bg-blue-600">민사</Badge>
                    <span className="text-sm text-muted-foreground">
                      {systems.filter(s => s.category === '민사').length}개 시스템
                    </span>
                  </h4>
                  <div className="space-y-2">
                    {systems.filter(s => s.category === '민사').map((system) => (
                      <div
                        key={system.id}
                        className="flex items-center justify-between p-4 rounded-lg border border-border bg-white"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-sm">{system.name}</p>
                            <Badge variant="outline" className="text-xs">{system.code}</Badge>
                            {system.active ? (
                              <Badge className="bg-green-600 text-xs">활성</Badge>
                            ) : (
                              <Badge variant="secondary" className="text-xs">비활성</Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">{system.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={system.active}
                            onCheckedChange={() => handleToggleSystem(system.id)}
                          />
                          <Button size="sm" variant="ghost">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteSystem(system.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 형사 시스템 */}
                <div>
                  <h4 className="mb-3 flex items-center gap-2">
                    <Badge className="bg-green-600">형사</Badge>
                    <span className="text-sm text-muted-foreground">
                      {systems.filter(s => s.category === '형사').length}개 시스템
                    </span>
                  </h4>
                  <div className="space-y-2">
                    {systems.filter(s => s.category === '형사').map((system) => (
                      <div
                        key={system.id}
                        className="flex items-center justify-between p-4 rounded-lg border border-border bg-white"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <p className="text-sm">{system.name}</p>
                            <Badge variant="outline" className="text-xs">{system.code}</Badge>
                            {system.active ? (
                              <Badge className="bg-green-600 text-xs">활성</Badge>
                            ) : (
                              <Badge variant="secondary" className="text-xs">비활성</Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground">{system.description}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={system.active}
                            onCheckedChange={() => handleToggleSystem(system.id)}
                          />
                          <Button size="sm" variant="ghost">
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleDeleteSystem(system.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 rounded-lg bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200">
                <h4 className="mb-2">📌 시스템 관리 안내</h4>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <p>• 시스템 추가 시 관련 스키마, SQL 생성, 문서 업로드 화면에 자동 반영됩니다</p>
                  <p>• 비활성화된 시스템은 사용자에게 표시되지 않습니다</p>
                  <p>• 시스템 삭제 시 관련 데이터도 함께 제거되니 주의하세요</p>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Schema Management */}
          <TabsContent value="schema" className="space-y-4">
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Table className="h-5 w-5 text-blue-600" />
                <div>
                  <h3>스키마 관리</h3>
                  <p className="text-sm text-muted-foreground">
                    테이블/컬럼 정의서 업로드 및 AI PK/FK 판단
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-blue-500 transition-colors cursor-pointer bg-blue-50/30">
                    <Upload className="h-10 w-10 mx-auto mb-2 text-blue-500" />
                    <p className="text-sm mb-2">테이블 정의서</p>
                    <p className="text-xs text-muted-foreground mb-3">
                      DB명, 소유자, 테이블명, 유형 등
                    </p>
                    <Button size="sm" variant="secondary" onClick={() => toast.success('테이블 정의서 업로드 완료!')}>
                      엑셀 업로드
                    </Button>
                  </div>

                  <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-green-500 transition-colors cursor-pointer bg-green-50/30">
                    <Upload className="h-10 w-10 mx-auto mb-2 text-green-500" />
                    <p className="text-sm mb-2">컬럼 정의서</p>
                    <p className="text-xs text-muted-foreground mb-3">
                      컬럼명, 데이터타입, NotNull, 암호화 등
                    </p>
                    <Button size="sm" variant="secondary" onClick={() => {
                      toast.success('컬럼 정의서 업로드 완료!');
                      setTimeout(() => toast.info('AI가 PK/FK를 분석 중입니다...'), 500);
                    }}>
                      엑셀 업로드
                    </Button>
                  </div>
                </div>

                <div className="p-4 rounded-lg bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200">
                  <div className="flex items-start gap-3">
                    <Sparkles className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <h4 className="mb-2">AI 자동 판단</h4>
                      <div className="space-y-1 text-sm text-muted-foreground">
                        <p>• 컬럼명을 분석하여 PK/FK를 자동으로 판단합니다</p>
                        <p>• AI가 제안한 PK/FK는 직접 수정할 수 있습니다</p>
                        <p>• 관리된 스키마는 SQL 생성에 자동 반영됩니다</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="mb-3">업로드된 테이블</h4>
                  <div className="space-y-2">
                    {[
                      { name: 'civil_cases', korName: '민사사건', system: '민사', columns: 6, hasPK: true },
                      { name: 'civil_documents', korName: '민사문서', system: '민사', columns: 8, hasPK: true },
                      { name: 'criminal_cases', korName: '형사사건', system: '형사', columns: 7, hasPK: true },
                    ].map((table, i) => (
                      <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-border bg-white">
                        <div className="flex items-center gap-3">
                          <Table className="h-4 w-4 text-blue-500" />
                          <div>
                            <p className="text-sm">{table.name}</p>
                            <p className="text-xs text-muted-foreground">{table.korName}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">{table.system}</Badge>
                          <Badge variant="outline" className="text-xs">{table.columns}개 컬럼</Badge>
                          {table.hasPK && (
                            <Badge className="bg-blue-600 text-xs">
                              <Check className="h-3 w-3 mr-1" />
                              PK 설정됨
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
              <h4 className="mb-3">📌 스키마 관리 안내</h4>
              <div className="space-y-2 text-sm text-muted-foreground">
                <p>• 엑셀 파일로 테이블/컬럼 정의서를 업로드할 수 있습니다</p>
                <p>• AI가 컬럼명을 분석하여 PK/FK를 자동으로 판단합니다</p>
                <p>• 잘못된 PK/FK 판단은 직접 수정할 수 있습니다</p>
                <p>• 관리된 스키마는 SQL 생성 화면에서 자동으로 반영됩니다</p>
                <p>• 시스템별로 스키마가 독립적으로 관리됩니다</p>
              </div>
            </Card>
          </TabsContent>

          {/* Server Connection Settings */}
          <TabsContent value="connection" className="space-y-4">
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Network className="h-5 w-5 text-blue-600" />
                <h3>서버 연결</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <Label>FastAPI 서버 URL</Label>
                  <Input
                    placeholder="http://localhost:8000"
                    defaultValue="http://192.168.1.100:8000"
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label>연결 상태</Label>
                  <div className="mt-2 flex items-center gap-2">
                    <Badge variant="default" className="gap-2">
                      <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                      연결됨
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      지연 시간: 12ms
                    </span>
                  </div>
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <Label>오프라인 모드</Label>
                    <p className="text-sm text-muted-foreground">
                      서버 연결 없이 실행 (제한된 기능)
                    </p>
                  </div>
                  <Switch />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>자동 재연결</Label>
                    <p className="text-sm text-muted-foreground">
                      연결 끊김 시 자동으로 재연결
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Model Settings */}
          <TabsContent value="model" className="space-y-4">
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Cpu className="h-5 w-5 text-blue-600" />
                <h3>AI 모델 구성</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <Label>활성 모델</Label>
                  <select className="mt-2 w-full rounded-lg border border-input bg-input-background px-4 py-2">
                    <option>Llama 3.1 70B</option>
                    <option>CodeLlama 34B</option>
                    <option>Mistral 7B</option>
                    <option>DeepSeek Coder</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>온도 (Temperature)</Label>
                    <Input type="number" defaultValue="0.7" step="0.1" min="0" max="2" className="mt-2" />
                  </div>
                  <div>
                    <Label>최대 토큰</Label>
                    <Input type="number" defaultValue="2048" className="mt-2" />
                  </div>
                </div>

                <Separator />

                <div>
                  <Label>GPU 상태</Label>
                  <div className="mt-2 p-4 rounded-lg bg-blue-50">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm">NVIDIA RTX 4090</span>
                      <Badge variant="secondary">활성</Badge>
                    </div>
                    <div className="space-y-1 text-sm text-muted-foreground">
                      <div className="flex justify-between">
                        <span>VRAM 사용량:</span>
                        <span>18.2 GB / 24 GB</span>
                      </div>
                      <div className="h-2 bg-white rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500" style={{ width: '76%' }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Prompts */}
          <TabsContent value="prompts" className="space-y-4">
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <MessageSquare className="h-5 w-5 text-blue-600" />
                <h3>시스템 프롬프트</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <Label>코드 분��� 프롬프트</Label>
                  <Textarea
                    className="mt-2 h-32"
                    defaultValue="당신은 전문 코드 분석가입니다. 제공된 코드를 분석하고 복잡도, 유지보수성, 리팩토링 제안을 포함한 종합적인 인사이트를 생성하세요."
                  />
                </div>

                <div>
                  <Label>SQL 생성 프롬프트</Label>
                  <Textarea
                    className="mt-2 h-32"
                    defaultValue="당신은 PostgreSQL 전문가입니다. 자연어 쿼리를 효율적인 SQL 문으로 변환하세요. 항상 설명과 최적화 팁을 포함하세요."
                  />
                </div>

                <div>
                  <Label>테스트 생성 프롬프트</Label>
                  <Textarea
                    className="mt-2 h-32"
                    defaultValue="당신은 테스트 전문가입니다. 단위 테스트, 엣지 케이스, 에러 처리 시나리오를 포함한 포괄적인 테스트 케이스를 생성하세요."
                  />
                </div>

                <Button variant="outline" size="sm">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  기본값으로 재설정
                </Button>
              </div>
            </Card>
          </TabsContent>

          {/* LangGraph */}
          <TabsContent value="langgraph" className="space-y-4">
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Network className="h-5 w-5 text-blue-600" />
                <h3>LangGraph 구성</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <Label>워크플로우 시각화</Label>
                  <div className="mt-2 p-8 rounded-lg border-2 border-dashed border-border bg-gradient-to-br from-blue-50 to-cyan-50 text-center">
                    <p className="text-sm text-muted-foreground">
                      LangGraph 노드 시각화가 여기에 표시됩니다
                    </p>
                    <div className="mt-4 flex justify-center gap-2">
                      <div className="px-3 py-1 rounded bg-blue-500 text-white text-xs">
                        의도 파서
                      </div>
                      <span className="text-muted-foreground">→</span>
                      <div className="px-3 py-1 rounded bg-green-500 text-white text-xs">
                        도구 노드
                      </div>
                      <span className="text-muted-foreground">→</span>
                      <div className="px-3 py-1 rounded bg-purple-500 text-white text-xs">
                        LLM
                      </div>
                    </div>
                  </div>
                </div>

                <Separator />

                <div className="flex items-center justify-between">
                  <div>
                    <Label>에이전트 모드 활성화</Label>
                    <p className="text-sm text-muted-foreground">
                      AI가 여러 도구를 자율적으로 사용하도록 허용
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>

                <div className="flex items-center justify-between">
                  <div>
                    <Label>상세 로깅</Label>
                    <p className="text-sm text-muted-foreground">
                      워크플로우 실행 단계를 자세히 기록
                    </p>
                  </div>
                  <Switch />
                </div>
              </div>
            </Card>
          </TabsContent>

          {/* Database */}
          <TabsContent value="database" className="space-y-4">
            <Card className="p-6">
              <div className="flex items-center gap-2 mb-4">
                <Database className="h-5 w-5 text-blue-600" />
                <h3>데이터베이스 구성</h3>
              </div>

              <div className="space-y-4">
                <div>
                  <Label>PostgreSQL 연결 문자열</Label>
                  <Input
                    type="password"
                    placeholder="postgresql://user:password@localhost:5432/aiden_db"
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label>연결 상태</Label>
                  <div className="mt-2 flex items-center gap-2">
                    <Badge variant="default" className="gap-2">
                      <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                      연결됨
                    </Badge>
                    <span className="text-sm text-muted-foreground">
                      풀: 5/20 연결
                    </span>
                  </div>
                </div>

                <Separator />

                <div>
                  <Label>벡터 저장소 설정</Label>
                  <div className="mt-2 space-y-2">
                    <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50">
                      <span className="text-sm">임베딩 모델</span>
                      <Badge variant="outline">all-MiniLM-L6-v2</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50">
                      <span className="text-sm">벡터 차원</span>
                      <Badge variant="outline">384</Badge>
                    </div>
                  </div>
                </div>

                <Button variant="outline" size="sm">
                  연결 테스트
                </Button>
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2">
          <Button variant="outline">취소</Button>
          <Button onClick={handleSave} className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700">
            <Save className="h-4 w-4 mr-2" />
            설정 저장
          </Button>
        </div>
      </div>
    </div>
  );
}

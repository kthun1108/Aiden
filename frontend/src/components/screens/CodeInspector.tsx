import { useState } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';
import { Progress } from '../ui/progress';
import { Upload, FileCode, Download, Sparkles, AlertCircle, CheckCircle } from 'lucide-react';

export function CodeInspector() {
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const mockCode = `import { useState, useEffect } from 'react';

export function UserDashboard({ userId }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUserData();
  }, [userId]);

  const fetchUserData = async () => {
    const response = await fetch(\`/api/users/\${userId}\`);
    const data = await response.json();
    setUser(data);
    setLoading(false);
  };

  return (
    <div className="dashboard">
      {loading ? <Spinner /> : <UserInfo user={user} />}
    </div>
  );
}`;

  const insights = [
    { type: 'success', title: '깔끔한 구조', desc: 'React 모범 사례를 따르는 컴포넌트입니다' },
    { type: 'warning', title: '에러 처리 누락', desc: 'API 호출에 try-catch 추가 필요' },
    { type: 'info', title: '최적화 기회', desc: 'fetchUserData 메모이제이션 고려' },
    { type: 'success', title: '좋은 네이밍', desc: '변수와 함수명이 명확합니다' },
  ];

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    setAnalysisProgress(0);
    const interval = setInterval(() => {
      setAnalysisProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsAnalyzing(false);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  return (
    <div className="grid h-full grid-cols-1 lg:grid-cols-2 gap-4 p-6">
      {/* Left Panel - Code Upload & View */}
      <div className="space-y-4">
        <Card className="p-6">
          <div className="mb-4">
            <h3>코드 업로드</h3>
            <p className="text-sm text-muted-foreground mt-1">
              코드 구조를 분석하고 자동으로 문서화합니다
            </p>
          </div>
          
          <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-blue-500 transition-colors cursor-pointer bg-blue-50/30">
            <Upload className="h-12 w-12 mx-auto mb-3 text-blue-500" />
            <p className="mb-1">코드 파일을 드래그하거나</p>
            <p className="text-sm text-muted-foreground mb-4">클릭하여 선택하세요</p>
            <Button variant="secondary">
              <FileCode className="h-4 w-4 mr-2" />
              파일 선택
            </Button>
          </div>

          {isAnalyzing && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm">코드 분석 중...</p>
                <p className="text-sm text-muted-foreground">{analysisProgress}%</p>
              </div>
              <Progress value={analysisProgress} />
            </div>
          )}
        </Card>

        <Card className="flex-1">
          <div className="border-b border-border p-4 flex items-center justify-between">
            <div>
              <h3>코드 뷰어</h3>
              <p className="text-sm text-muted-foreground">UserDashboard.tsx</p>
            </div>
            <Button size="sm" onClick={handleAnalyze}>
              <Sparkles className="h-4 w-4 mr-2" />
              분석하기
            </Button>
          </div>
          
          <ScrollArea className="h-96">
            <pre className="p-4 text-sm bg-muted/30">
              <code>{mockCode}</code>
            </pre>
          </ScrollArea>
        </Card>
      </div>

      {/* Right Panel - Analysis Results */}
      <div className="space-y-4">
        <Card className="p-6">
          <h3 className="mb-4">코드 지표</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-blue-50">
              <p className="text-sm text-muted-foreground">복잡도</p>
              <p className="mt-1">낮음 (3)</p>
            </div>
            <div className="p-4 rounded-lg bg-green-50">
              <p className="text-sm text-muted-foreground">유지보수성</p>
              <p className="mt-1">85/100</p>
            </div>
            <div className="p-4 rounded-lg bg-purple-50">
              <p className="text-sm text-muted-foreground">함수 수</p>
              <p className="mt-1">2개</p>
            </div>
            <div className="p-4 rounded-lg bg-cyan-50">
              <p className="text-sm text-muted-foreground">코드 라인</p>
              <p className="mt-1">24줄</p>
            </div>
          </div>
        </Card>

        <Card>
          <Tabs defaultValue="insights" className="w-full">
            <div className="border-b border-border px-4">
              <TabsList className="bg-transparent">
                <TabsTrigger value="insights">인사이트</TabsTrigger>
                <TabsTrigger value="refactor">리팩토링</TabsTrigger>
                <TabsTrigger value="docs">설계서</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="insights" className="p-4">
              <ScrollArea className="h-96">
                <div className="space-y-3">
                  {insights.map((insight, i) => (
                    <div key={i} className="flex gap-3 p-3 rounded-lg border border-border bg-white">
                      {insight.type === 'success' && (
                        <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
                      )}
                      {insight.type === 'warning' && (
                        <AlertCircle className="h-5 w-5 text-yellow-500 flex-shrink-0 mt-0.5" />
                      )}
                      {insight.type === 'info' && (
                        <Sparkles className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
                      )}
                      <div>
                        <p className="text-sm">{insight.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">{insight.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="refactor" className="p-4">
              <div className="space-y-4">
                <div className="p-4 rounded-lg bg-blue-50">
                  <h4 className="mb-2">개선 제안사항</h4>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• 에러 바운더리 추가로 에러 처리 개선</li>
                    <li>• fetchUserData를 커스텀 훅으로 추출</li>
                    <li>• PropTypes 또는 TypeScript 인터페이스 추가</li>
                    <li>• 스피너 대신 스켈레톤 로딩 구현</li>
                  </ul>
                </div>
                <Button className="w-full">
                  <Download className="h-4 w-4 mr-2" />
                  리팩토링된 코드 다운로드
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="docs" className="p-4">
              <ScrollArea className="h-96">
                <div className="prose prose-sm max-w-none">
                  <h4>UserDashboard 컴포넌트</h4>
                  <p>API에서 데이터를 가져와 사용자 정보를 표시하는 React 컴포넌트입니다.</p>
                  
                  <h5>Props</h5>
                  <ul>
                    <li><code>userId</code> (문자열): 표시할 사용자의 ID</li>
                  </ul>
                  
                  <h5>동작 방식</h5>
                  <p>컴포넌트가 마운트되거나 userId prop이 변경되면 자동으로 사용자 데이터를 가져옵니다.</p>
                  
                  <h5>상태</h5>
                  <ul>
                    <li>로딩: 데이터를 가져오는 동안 스피너 표시</li>
                    <li>성공: 가져온 데이터로 UserInfo 컴포넌트 표시</li>
                  </ul>

                  <div className="mt-6">
                    <Button className="w-full">
                      <Download className="h-4 w-4 mr-2" />
                      설계서 다운로드 (Markdown)
                    </Button>
                  </div>
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </Card>
      </div>
    </div>
  );
}

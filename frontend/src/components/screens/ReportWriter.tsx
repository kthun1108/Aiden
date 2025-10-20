import { useState } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { Input } from '../ui/input';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Label } from '../ui/label';
import { FileText, Copy, Download, Sparkles, RefreshCw, Save, FolderOpen } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

type ReportType = 'meeting' | 'report' | 'memo';

interface SavedReport {
  id: number;
  title: string;
  type: ReportType;
  content: string;
  savedAt: string;
}

export function ReportWriter() {
  const [reportType, setReportType] = useState<ReportType>('meeting');
  const [inputNotes, setInputNotes] = useState('');
  const [reportTitle, setReportTitle] = useState('');
  const [generatedDraft, setGeneratedDraft] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [isLoadDialogOpen, setIsLoadDialogOpen] = useState(false);
  const [saveTitle, setSaveTitle] = useState('');
  const [savedReports, setSavedReports] = useState<SavedReport[]>([
    {
      id: 1,
      title: '주간 프로젝트 회의록',
      type: 'meeting',
      content: '# 회의록\n\n...',
      savedAt: '2024-10-19 16:00',
    },
  ]);

  const handleGenerate = () => {
    if (!inputNotes.trim()) {
      toast.error('메모 내용을 입력해주세요');
      return;
    }

    setIsGenerating(true);
    setTimeout(() => {
      let draft = '';
      
      if (reportType === 'meeting') {
        draft = `# 회의록

**일시:** 2024년 10월 20일 14:00 ~ 15:30
**장소:** 본관 3층 회의실
**참석자:** 홍길동, 김철수, 이영희, 박민수
**작성자:** ${reportTitle || '홍길동'}

---

## 1. 회의 목적
${inputNotes.split('\n')[0] || '프로젝트 진행 상황 점검 및 이슈 논의'}

## 2. 주요 안건

### 2.1 진행 상황 보고
- 민사 시스템 개발 진행률: 85%
- 형사 시스템 DB 마이그레이션 완료
- 공통 인프라 구축 90% 진행

### 2.2 논의 사항
${inputNotes}

### 2.3 결정 사항
- 민사 시스템 베타 테스트 일정: 2024년 11월 1일
- 형사 시스템 통합 테스트 진행
- 주간 정기 회의 매주 목요일 오후 2시

## 3. 액션 아이템

| 담당자 | 업무 | 기한 |
|--------|------|------|
| 홍길동 | 민사 시스템 테스트 준비 | 10/25 |
| 김철수 | 형사 DB 성능 최적화 | 10/27 |
| 이영희 | 공통 API 문서화 | 10/30 |

## 4. 다음 회의
- 일시: 2024년 10월 27일 14:00
- 안건: 베타 테스트 결과 검토

---
**작성일:** 2024년 10월 20일`;
      } else if (reportType === 'report') {
        draft = `# ${reportTitle || '업무 보고서'}

**보고 일자:** 2024년 10월 20일  
**보고자:** 홍길동  
**부서:** 개발팀  

---

## 1. 개요
${inputNotes.split('\n').slice(0, 2).join('\n')}

## 2. 주요 내용

### 2.1 진행 사항
${inputNotes}

### 2.2 성과
- AI 기반 개발 지원 시스템 구축
- 시스템 통합 및 최적화 완료
- 사용자 피드백 반영

### 2.3 이슈 및 해결 방안
- **이슈:** 데이터베이스 성능 저하
- **원인:** 대용량 데이터 처리 시 부하 증가
- **해결:** 쿼리 최적화 및 인덱스 추가

## 3. 향후 계획
- 베타 테스트 진행 (11월 1일~15일)
- 최종 사용자 교육 실시
- 정식 서비스 오픈 (12월 1일)

## 4. 결론
프로젝트는 계획대로 순조롭게 진행 중이며, 목표 일정 내 완료 가능할 것으로 예상됩니다.

---
**첨부 자료:** 없음  
**검토자:** 김부장`;
      } else {
        draft = `# ${reportTitle || '업무 메모'}

**작성일:** 2024년 10월 20일  
**작성자:** 홍길동  

---

## 메모 내용

${inputNotes}

---

## 참고 사항
- 추가 검토 필요
- 관련 부서와 협의 예정

**다음 액션:** TBD`;
      }

      setGeneratedDraft(draft);
      setIsGenerating(false);
      toast.success('초안이 생성되었습니다!');
    }, 2000);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedDraft);
    toast.success('내용이 복사되었습니다!');
  };

  const handleSave = () => {
    if (!saveTitle.trim()) {
      toast.error('제목을 입력해주세요');
      return;
    }
    
    const newReport: SavedReport = {
      id: savedReports.length + 1,
      title: saveTitle,
      type: reportType,
      content: generatedDraft,
      savedAt: new Date().toLocaleString('ko-KR'),
    };
    
    setSavedReports([newReport, ...savedReports]);
    setIsSaveDialogOpen(false);
    setSaveTitle('');
    toast.success('보고서가 저장되었습니다!');
  };

  const handleLoad = (savedReport: SavedReport) => {
    setReportType(savedReport.type);
    setReportTitle(savedReport.title);
    setGeneratedDraft(savedReport.content);
    setIsLoadDialogOpen(false);
    toast.success('저장된 보고서를 불러왔습니다!');
  };

  const templates = {
    meeting: [
      '프로젝트 킥오프 회의',
      '주간 정기 회의',
      '이슈 해결 회의',
    ],
    report: [
      '주간 업무 보고',
      '프로젝트 진행 보고',
      '월간 실적 보고',
    ],
    memo: [
      '아이디어 메모',
      '업무 체크리스트',
      '회의 메모',
    ],
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1>보고서 / 회의록 작성</h1>
          <p className="text-muted-foreground">
            메모를 입력하면 AI가 자동으로 보고서 또는 회의록 형식으로 정리합니다
          </p>
        </div>

        <Dialog open={isLoadDialogOpen} onOpenChange={setIsLoadDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline">
              <FolderOpen className="h-4 w-4 mr-2" />
              저장된 보고서 불러오기
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>저장된 보고서 불러오기</DialogTitle>
            </DialogHeader>
            <ScrollArea className="h-96 mt-4">
              <div className="space-y-3">
                {savedReports.map((saved) => (
                  <div
                    key={saved.id}
                    className="p-4 rounded-lg border border-border hover:bg-muted/50 cursor-pointer"
                    onClick={() => handleLoad(saved)}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <h4>{saved.title}</h4>
                      <Badge variant="outline">
                        {saved.type === 'meeting' ? '회의록' : saved.type === 'report' ? '보고서' : '메모'}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      저장 시간: {saved.savedAt}
                    </p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </DialogContent>
        </Dialog>
      </div>

      <Card className="p-6">
        <h3 className="mb-4">문서 유형 선택</h3>
        <Tabs value={reportType} onValueChange={(v) => setReportType(v as ReportType)}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="meeting">회의록</TabsTrigger>
            <TabsTrigger value="report">보고서</TabsTrigger>
            <TabsTrigger value="memo">메모</TabsTrigger>
          </TabsList>
        </Tabs>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left - Input */}
        <div className="space-y-4">
          <Card className="p-6">
            <h3 className="mb-4">
              {reportType === 'meeting' ? '회의 메모' : reportType === 'report' ? '보고 내용' : '메모'}
            </h3>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm">
                  {reportType === 'meeting' ? '회의 제목' : '문서 제목'}
                </label>
                <Input
                  placeholder={reportType === 'meeting' ? '예: 프로젝트 진행 상황 점검 회의' : '제목 입력'}
                  value={reportTitle}
                  onChange={(e) => setReportTitle(e.target.value)}
                />
              </div>

              <div>
                <label className="mb-2 block text-sm">내용 입력</label>
                <Textarea
                  placeholder={`자유롭게 메모를 입력하세요...\n\n예시:\n- 민사 시스템 개발 85% 완료\n- DB 마이그레이션 이슈 발견\n- 다음 주 베타 테스트 예정`}
                  value={inputNotes}
                  onChange={(e) => setInputNotes(e.target.value)}
                  className="h-64"
                />
              </div>

              <Button
                onClick={handleGenerate}
                disabled={isGenerating || !inputNotes.trim()}
                className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
              >
                {isGenerating ? (
                  <>
                    <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                    초안 생성 중...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 mr-2" />
                    AI 초안 생성
                  </>
                )}
              </Button>
            </div>
          </Card>

          <Card className="p-6">
            <h4 className="mb-3">빠른 템플릿</h4>
            <div className="space-y-2">
              {templates[reportType].map((template) => (
                <Button
                  key={template}
                  variant="outline"
                  size="sm"
                  className="w-full justify-start"
                  onClick={() => setReportTitle(template)}
                >
                  {template}
                </Button>
              ))}
            </div>
          </Card>

          <Card className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
            <h4 className="mb-3">💡 작성 팁</h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>• 핵심 내용만 간단히 입력하세요</p>
              <p>• AI가 체계적인 문서 형식으로 정리합니다</p>
              <p>• 생성된 초안을 검토하고 수정할 수 있습니다</p>
              <p>• 마크다운 형식으로 다운로드 가능합니다</p>
            </div>
          </Card>
        </div>

        {/* Right - Generated Draft */}
        <div className="space-y-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3>생성된 초안</h3>
              {generatedDraft && (
                <div className="flex gap-2">
                  <Dialog open={isSaveDialogOpen} onOpenChange={setIsSaveDialogOpen}>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline">
                        <Save className="h-4 w-4 mr-2" />
                        저장
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>보고서 저장</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div>
                          <Label>제목</Label>
                          <Input
                            value={saveTitle}
                            onChange={(e) => setSaveTitle(e.target.value)}
                            placeholder="예: 주간 프로젝트 회의록"
                            className="mt-2"
                          />
                        </div>
                        <Button onClick={handleSave} className="w-full">
                          저장하기
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                  <Button size="sm" variant="outline" onClick={handleCopy}>
                    <Copy className="h-4 w-4 mr-2" />
                    복사
                  </Button>
                  <Button size="sm" variant="outline">
                    <Download className="h-4 w-4 mr-2" />
                    다운로드
                  </Button>
                </div>
              )}
            </div>

            {!generatedDraft ? (
              <div className="py-20 text-center">
                <FileText className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground">
                  메모를 입력하고 AI 초안 생성 버튼을 클릭하세요
                </p>
              </div>
            ) : (
              <div>
                <ScrollArea className="h-[600px]">
                  <Textarea
                    value={generatedDraft}
                    onChange={(e) => setGeneratedDraft(e.target.value)}
                    className="min-h-[600px] font-mono text-sm border-0 focus-visible:ring-0"
                  />
                </ScrollArea>
                <div className="flex gap-2 mt-4">
                  <Button 
                    onClick={handleGenerate}
                    variant="outline"
                    size="sm"
                  >
                    <RefreshCw className="h-4 w-4 mr-2" />
                    다시 생성
                  </Button>
                  <Button 
                    className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
                    size="sm"
                  >
                    문서로 저장
                  </Button>
                </div>
              </div>
            )}
          </Card>

          {generatedDraft && (
            <Card className="p-6">
              <h4 className="mb-3">📄 문서 정보</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between p-2 rounded bg-muted/50">
                  <span className="text-muted-foreground">문서 유형</span>
                  <Badge variant="outline">
                    {reportType === 'meeting' ? '회의록' : reportType === 'report' ? '보고서' : '메모'}
                  </Badge>
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-muted/50">
                  <span className="text-muted-foreground">작성 날짜</span>
                  <span>2024-10-20</span>
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-muted/50">
                  <span className="text-muted-foreground">문자 수</span>
                  <span>{generatedDraft.length}자</span>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

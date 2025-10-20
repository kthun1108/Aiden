import { useState } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Upload, Mail, Copy, Download, Sparkles, RefreshCw, Save, FolderOpen, FileText } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface SavedReply {
  id: number;
  title: string;
  email: any;
  reply: string;
  savedAt: string;
}

export function EmailAnalysis() {
  const [uploadedEmail, setUploadedEmail] = useState<any>(null);
  const [draftReply, setDraftReply] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaveDialogOpen, setIsSaveDialogOpen] = useState(false);
  const [isLoadDialogOpen, setIsLoadDialogOpen] = useState(false);
  const [saveTitle, setSaveTitle] = useState('');
  const [emailText, setEmailText] = useState('');
  const [showTextInput, setShowTextInput] = useState(false);
  const [savedReplies, setSavedReplies] = useState<SavedReply[]>([
    {
      id: 1,
      title: '시스템 오류 대응 회신',
      email: {
        from: 'client@example.com',
        subject: '시스템 오류 문의',
        date: '2024-10-20 14:30',
      },
      reply: '안녕하세요, 고객님...',
      savedAt: '2024-10-20 15:30',
    },
  ]);

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      setUploadedEmail({
        from: 'client@example.com',
        to: 'me@scourt.ai',
        subject: '시스템 오류 문의',
        date: '2024-10-20 14:30',
        content: `안녕하세요,\n\n민사 시스템에서 사건 조회 시 오류가 발생합니다.\n오류 메시지: "Database connection timeout"\n\n빠른 조치 부탁드립니다.\n\n감사합니다.\n고객 홍길동`,
      });
      setIsAnalyzing(false);
      toast.success('메일이 분석되었습니다!');
    }, 1500);
  };

  const handleAnalyzeText = () => {
    if (!emailText.trim()) {
      toast.error('메일 내용을 입력해주세요');
      return;
    }

    setIsAnalyzing(true);
    setTimeout(() => {
      setUploadedEmail({
        from: '텍스트 입력',
        to: 'me@scourt.ai',
        subject: '텍스트로 입력된 메일',
        date: new Date().toLocaleString('ko-KR'),
        content: emailText,
      });
      setIsAnalyzing(false);
      setShowTextInput(false);
      setEmailText('');
      toast.success('메일이 분석되었습니다!');
    }, 1500);
  };

  const handleGenerateReply = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setDraftReply(`안녕하세요, 홍길동님.

AIDEN 고객지원팀입니다.

민사 시스템 사건 조회 시 발생한 데이터베이스 연결 오류에 대해 문의주셔서 감사합니다.

**문제 분석 결과:**
- 오류 유형: Database connection timeout
- 발생 시스템: 민사 시스템
- 예상 원인: 데이터베이스 서버 부하 또는 네트워크 지연

**조치 사항:**
1. 데이터베이스 연결 풀 설정을 확인하여 최적화하겠습니다.
2. 서버 상태를 모니터링하고 필요 시 리소스를 증설하겠습니다.
3. 임시 조치로 캐시 서버를 통한 데이터 조회를 활성화하였습니다.

현재 문제가 해결되었는지 확인 부탁드리며, 추가 문의사항이 있으시면 언제든지 연락 주시기 바랍니다.

감사합니다.

AIDEN 개발팀 드림`);
      setIsGenerating(false);
      toast.success('회신 초안이 생성되었습니다!');
    }, 2000);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(draftReply);
    toast.success('회신 내용이 복사되었습니다!');
  };

  const handleSave = () => {
    if (!saveTitle.trim()) {
      toast.error('제목을 입력해주세요');
      return;
    }
    
    const newReply: SavedReply = {
      id: savedReplies.length + 1,
      title: saveTitle,
      email: uploadedEmail,
      reply: draftReply,
      savedAt: new Date().toLocaleString('ko-KR'),
    };
    
    setSavedReplies([newReply, ...savedReplies]);
    setIsSaveDialogOpen(false);
    setSaveTitle('');
    toast.success('회신이 저장되었습니다!');
  };

  const handleLoad = (savedReply: SavedReply) => {
    setUploadedEmail(savedReply.email);
    setDraftReply(savedReply.reply);
    setIsLoadDialogOpen(false);
    toast.success('저장된 회신을 불러왔습니다!');
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1>메일 분석 및 회신 작성</h1>
          <p className="text-muted-foreground">
            고객 메일을 분석하고 AI가 자동으로 회신 초안을 작성합니다
          </p>
        </div>

        <Dialog open={isLoadDialogOpen} onOpenChange={setIsLoadDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline">
              <FolderOpen className="h-4 w-4 mr-2" />
              저장된 회신 불러오기
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>저장된 회신 불러오기</DialogTitle>
            </DialogHeader>
            <ScrollArea className="h-96 mt-4">
              <div className="space-y-3">
                {savedReplies.map((saved) => (
                  <div
                    key={saved.id}
                    className="p-4 rounded-lg border border-border hover:bg-muted/50 cursor-pointer"
                    onClick={() => handleLoad(saved)}
                  >
                    <h4 className="mb-2">{saved.title}</h4>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Mail className="h-4 w-4" />
                      <span>{saved.email.from}</span>
                      <span>•</span>
                      <span>{saved.email.subject}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      저장 시간: {saved.savedAt}
                    </p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left - Email Upload & Analysis */}
        <div className="space-y-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3>메일 입력</h3>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => setShowTextInput(!showTextInput)}
              >
                {showTextInput ? (
                  <>
                    <Upload className="h-4 w-4 mr-2" />
                    파일 업로드
                  </>
                ) : (
                  <>
                    <FileText className="h-4 w-4 mr-2" />
                    텍스트 입력
                  </>
                )}
              </Button>
            </div>
            
            {!showTextInput ? (
              <>
                <div className="border-2 border-dashed border-border rounded-lg p-8 text-center hover:border-blue-500 transition-colors cursor-pointer bg-blue-50/30">
                  <Upload className="h-12 w-12 mx-auto mb-3 text-blue-500" />
                  <p className="mb-1">이메일 파일을 드래그하거나</p>
                  <p className="text-sm text-muted-foreground mb-4">클릭하여 선택하세요</p>
                  <Button variant="secondary" onClick={handleAnalyze}>
                    <Mail className="h-4 w-4 mr-2" />
                    .eml 파일 선택
                  </Button>
                </div>

                <div className="mt-4 p-4 rounded-lg bg-blue-50 border border-blue-200">
                  <h4 className="text-sm mb-2">지원 형식</h4>
                  <div className="space-y-1 text-xs text-muted-foreground">
                    <p>• 이메일 파일 (.eml)</p>
                    <p>• 텍스트 복사 & 붙여넣기</p>
                    <p>• Outlook, Gmail 내보내기 형식</p>
                  </div>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <div>
                  <Label>메일 내용을 직접 입력하세요</Label>
                  <Textarea
                    value={emailText}
                    onChange={(e) => setEmailText(e.target.value)}
                    placeholder={`메일 내용을 복사하여 붙여넣거나 직접 입력하세요...\n\n예시:\n발신: client@example.com\n제목: 시스템 문의\n\n안녕하세요,\n민사 시스템 사용 중 궁금한 점이 있어 문의드립니다...`}
                    className="h-64 mt-2"
                  />
                </div>
                <Button 
                  onClick={handleAnalyzeText}
                  disabled={isAnalyzing}
                  className="w-full bg-gradient-to-r from-blue-600 to-cyan-600"
                >
                  {isAnalyzing ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      분석 중...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      메일 분석하기
                    </>
                  )}
                </Button>
              </div>
            )}
          </Card>

          {uploadedEmail && (
            <Card className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3>원본 메일</h3>
                <Badge variant="secondary">분석 완료</Badge>
              </div>

              <ScrollArea className="h-96">
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground">발신</p>
                    <p className="text-sm">{uploadedEmail.from}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">수신</p>
                    <p className="text-sm">{uploadedEmail.to}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">제목</p>
                    <p className="text-sm">{uploadedEmail.subject}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">날짜</p>
                    <p className="text-sm">{uploadedEmail.date}</p>
                  </div>
                  <div className="pt-3 border-t">
                    <p className="text-xs text-muted-foreground mb-2">내용</p>
                    <div className="p-3 rounded-lg bg-muted/50 whitespace-pre-wrap text-sm">
                      {uploadedEmail.content}
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </Card>
          )}

          {uploadedEmail && (
            <Card className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
              <h4 className="mb-3">📊 AI 분석 결과</h4>
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between p-2 rounded bg-white">
                  <span className="text-muted-foreground">감정 톤</span>
                  <Badge variant="outline">긴급</Badge>
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-white">
                  <span className="text-muted-foreground">주요 주제</span>
                  <Badge variant="outline">시스템 오류</Badge>
                </div>
                <div className="flex items-center justify-between p-2 rounded bg-white">
                  <span className="text-muted-foreground">응답 우선순위</span>
                  <Badge className="bg-red-600">높음</Badge>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Right - AI Reply Draft */}
        <div className="space-y-4">
          <Card className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3>AI 회신 초안</h3>
              {draftReply && (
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
                        <DialogTitle>회신 저장</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div>
                          <Label>제목</Label>
                          <Input
                            value={saveTitle}
                            onChange={(e) => setSaveTitle(e.target.value)}
                            placeholder="예: 시스템 오류 대응 회신"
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

            {!uploadedEmail ? (
              <div className="py-20 text-center">
                <Mail className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground">
                  메일을 업로드하면 AI가 회신 초안을 작성합니다
                </p>
              </div>
            ) : !draftReply ? (
              <div className="py-20 text-center">
                <Button 
                  onClick={handleGenerateReply}
                  disabled={isGenerating}
                  className="bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
                  size="lg"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="h-5 w-5 mr-2 animate-spin" />
                      회신 생성 중...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-5 w-5 mr-2" />
                      회신 초안 생성
                    </>
                  )}
                </Button>
              </div>
            ) : (
              <div>
                <Textarea
                  value={draftReply}
                  onChange={(e) => setDraftReply(e.target.value)}
                  className="h-[500px] font-mono text-sm"
                />
                <div className="flex gap-2 mt-4">
                  <Button 
                    onClick={handleGenerateReply}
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
                    메일로 보내기
                  </Button>
                </div>
              </div>
            )}
          </Card>

          <Card className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
            <h4 className="mb-3">💡 회신 작성 팁</h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>• AI가 메일 내용을 분석하여 적절한 톤으로 회신을 작성합니다</p>
              <p>• 생성된 초안을 검토하고 필요시 수정하세요</p>
              <p>• 시스템 자료를 참조하여 기술적 답변을 제공합니다</p>
              <p>• 긴급도가 높은 메일은 우선 처리됩니다</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

import { useState } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Input } from '../ui/input';
import { Upload, Sparkles, Send, FileText, Database, Trash2, Filter, CheckCircle } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

type SystemType = '민사' | '형사' | '공통' | '전체';

interface Document {
  id: number;
  name: string;
  type: string;
  system: Exclude<SystemType, '전체'>;
  size: string;
  uploadedAt: string;
}

interface ChatMessage {
  id: number;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  sources?: string[];
}

export function RAGChat() {
  const [selectedSystem, setSelectedSystem] = useState<SystemType>('전체');
  const [inputMessage, setInputMessage] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const [documents, setDocuments] = useState<Document[]>([
    {
      id: 1,
      name: '민사소송법_가이드.pdf',
      type: 'PDF',
      system: '민사',
      size: '2.4 MB',
      uploadedAt: '2024-10-18',
    },
    {
      id: 2,
      name: '형사절차_매뉴얼.docx',
      type: 'DOCX',
      system: '형사',
      size: '1.8 MB',
      uploadedAt: '2024-10-19',
    },
    {
      id: 3,
      name: '시스템_운영_지침.xlsx',
      type: 'XLSX',
      system: '공통',
      size: '856 KB',
      uploadedAt: '2024-10-20',
    },
  ]);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: 'assistant',
      content: '안녕하세요! 업로드된 자료를 기반으로 질문에 답변해드립니다. 어떤 내용이 궁금하신가요?',
      timestamp: '오전 10:30',
    },
  ]);

  const filteredDocuments = selectedSystem === '전체' 
    ? documents 
    : documents.filter(doc => doc.system === selectedSystem);

  const handleSendMessage = () => {
    if (!inputMessage.trim()) {
      toast.error('메시지를 입력해주세요');
      return;
    }

    const userMessage: ChatMessage = {
      id: messages.length + 1,
      role: 'user',
      content: inputMessage,
      timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages([...messages, userMessage]);
    setInputMessage('');
    setIsAnalyzing(true);

    // Simulate AI response
    setTimeout(() => {
      const aiMessage: ChatMessage = {
        id: messages.length + 2,
        role: 'assistant',
        content: `${selectedSystem === '전체' ? '전체 자료' : selectedSystem + ' 시스템 자료'}를 기반으로 답변드립니다.\n\n민사소송에서 증거 제출은 소송의 각 단계에서 가능하며, 특히 변론준비절차나 변론기일에 제출하는 것이 일반적입니다. 증거자료는 원본 또는 인증된 사본을 제출해야 하며, 전자문서의 경우 전자소송시스템을 통해 업로드할 수 있습니다.\n\n주요 절차:\n1. 증거자료 준비 (원본 또는 사본)\n2. 증거설명서 작성\n3. 법원에 제출 (서면 또는 전자)\n4. 상대방에게 사본 송달\n\n추가 질문이 있으시면 말씀해주세요.`,
        timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
        sources: ['민사소송법_가이드.pdf', '시스템_운영_지침.xlsx'],
      };
      setMessages(prev => [...prev, aiMessage]);
      setIsAnalyzing(false);
      toast.success('답변이 생성되었습니다!');
    }, 2000);
  };

  const handleUpload = () => {
    toast.success('문서가 업로드되었습니다!');
    const newDoc: Document = {
      id: documents.length + 1,
      name: '새로운_문서.pdf',
      type: 'PDF',
      system: selectedSystem === '전체' ? '민사' : (selectedSystem as Exclude<SystemType, '전체'>),
      size: '1.2 MB',
      uploadedAt: new Date().toISOString().split('T')[0],
    };
    setDocuments([...documents, newDoc]);
  };

  const handleDeleteDoc = (id: number) => {
    setDocuments(documents.filter(doc => doc.id !== id));
    toast.success('문서가 삭제되었습니다');
  };

  return (
    <div className="h-full p-6 space-y-6">
      <div>
        <h1>RAG 기반 AI 채팅</h1>
        <p className="text-muted-foreground">
          업로드한 문서를 기반으로 AI가 정확한 답변을 제공합니다
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
        {/* Left - Document Upload & Management */}
        <div className="space-y-4">
          <Card className="p-6">
            <h3 className="mb-4">자료 업로드</h3>
            
            <Tabs value={selectedSystem} onValueChange={(v) => setSelectedSystem(v as SystemType)}>
              <TabsList className="grid w-full grid-cols-4 mb-4">
                <TabsTrigger value="전체">전체</TabsTrigger>
                <TabsTrigger value="민사">민사</TabsTrigger>
                <TabsTrigger value="형사">형사</TabsTrigger>
                <TabsTrigger value="공통">공통</TabsTrigger>
              </TabsList>
            </Tabs>

            <div 
              className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-blue-500 transition-colors cursor-pointer bg-blue-50/30 mb-4"
              onClick={handleUpload}
            >
              <Upload className="h-10 w-10 mx-auto mb-2 text-blue-500" />
              <p className="text-sm mb-1">문서를 드래그하거나</p>
              <p className="text-xs text-muted-foreground mb-3">클릭하여 업로드</p>
              <Badge variant="outline" className="text-xs">
                PDF, DOCX, XLSX, TXT 지원
              </Badge>
            </div>

            <div className="p-3 rounded-lg bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200">
              <div className="flex items-center gap-2 mb-2">
                <Filter className="h-4 w-4 text-blue-600" />
                <p className="text-sm">현재 필터</p>
              </div>
              <Badge className="bg-blue-600">{selectedSystem} 시스템</Badge>
            </div>
          </Card>

          <Card className="flex-1">
            <div className="border-b border-border p-4 flex items-center justify-between">
              <div>
                <h3>업로드된 자료</h3>
                <p className="text-sm text-muted-foreground">
                  {filteredDocuments.length}개 문서
                </p>
              </div>
            </div>

            <ScrollArea className="h-[400px]">
              <div className="p-4 space-y-3">
                {filteredDocuments.map((doc) => (
                  <div
                    key={doc.id}
                    className="p-3 rounded-lg border border-border bg-white hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4 text-blue-500" />
                        <p className="text-sm">{doc.name}</p>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteDoc(doc.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Badge variant="outline" className="text-xs">{doc.type}</Badge>
                      <Badge variant="outline" className="text-xs">{doc.system}</Badge>
                      <span>{doc.size}</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      업로드: {doc.uploadedAt}
                    </p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </Card>

          <Card className="p-4 bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
            <div className="flex items-start gap-2">
              <Sparkles className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="space-y-1 text-sm text-muted-foreground">
                <p>• 시스템별로 자료를 구분하여 업로드</p>
                <p>• AI가 관련 자료만 참조하여 답변</p>
                <p>• 출처가 명확한 정확한 정보 제공</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Right - Chat Interface */}
        <div className="lg:col-span-2 flex flex-col">
          <Card className="flex-1 flex flex-col">
            <div className="border-b border-border p-4 bg-gradient-to-r from-blue-50 to-cyan-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center">
                    <Database className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <h3>RAG AI 어시스턴트</h3>
                    <p className="text-sm text-muted-foreground">
                      {filteredDocuments.length}개 문서 참조 중
                    </p>
                  </div>
                </div>
                <Badge className="bg-green-600">
                  <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse" />
                  활성
                </Badge>
              </div>
            </div>

            <ScrollArea className="flex-1 p-6">
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl p-4 ${
                        message.role === 'user'
                          ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white'
                          : 'bg-muted'
                      }`}
                    >
                      <p className="whitespace-pre-wrap mb-2">{message.content}</p>
                      
                      {message.sources && message.sources.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-white/20">
                          <p className="text-xs mb-2 opacity-80">📚 참조 자료:</p>
                          <div className="space-y-1">
                            {message.sources.map((source, i) => (
                              <div key={i} className="flex items-center gap-2 text-xs">
                                <CheckCircle className="h-3 w-3" />
                                <span>{source}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <p className="text-xs opacity-70 mt-2">{message.timestamp}</p>
                    </div>
                  </div>
                ))}

                {isAnalyzing && (
                  <div className="flex justify-start">
                    <div className="bg-muted rounded-2xl p-4">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-blue-600 animate-spin" />
                        <p className="text-sm">AI가 자료를 분석하고 있습니다...</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>

            <div className="border-t border-border p-4">
              <div className="flex gap-3">
                <Input
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder={`${selectedSystem} 시스템 자료에 대해 질문하세요...`}
                  className="flex-1"
                />
                <Button
                  onClick={handleSendMessage}
                  disabled={isAnalyzing}
                  className="bg-gradient-to-r from-blue-600 to-cyan-600"
                >
                  <Send className="h-4 w-4 mr-2" />
                  전송
                </Button>
              </div>

              <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                <Sparkles className="h-3 w-3" />
                <span>AI가 업로드된 자료를 기반으로 정확한 답변을 제공합니다</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

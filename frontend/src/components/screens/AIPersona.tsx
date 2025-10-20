import React, { useState } from 'react';
import { Button } from '../ui/button';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';
import { Switch } from '../ui/switch';
import { Label } from '../ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Mic, MicOff, Volume2, VolumeX, Video, VideoOff, MessageSquare, Sparkles, Settings, Database, Mail, Code2, FileText, Info } from 'lucide-react';

type AgentType = 'sql' | 'rag' | 'email' | 'code' | 'report' | null;

interface Message {
  id: number;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  agent?: AgentType;
  agentDetails?: string;
}

const agentConfig = {
  sql: {
    name: 'SQL Agent',
    icon: Database,
    color: 'bg-green-600',
    description: '자연어를 SQL 쿼리로 변환하고 데이터베이스 작업을 수행합니다.',
  },
  rag: {
    name: 'RAG Agent',
    icon: FileText,
    color: 'bg-blue-600',
    description: '업로드된 문서를 검색하여 정확한 답변을 제공합니다.',
  },
  email: {
    name: '메일 Agent',
    icon: Mail,
    color: 'bg-purple-600',
    description: '메일 내용을 분석하고 회신 초안을 작성합니다.',
  },
  code: {
    name: '코드 Agent',
    icon: Code2,
    color: 'bg-orange-600',
    description: '코드를 분석하고 문서화 및 개선 제안을 제공합니다.',
  },
  report: {
    name: '보고서 Agent',
    icon: FileText,
    color: 'bg-pink-600',
    description: '메모를 정리하여 보고서 형식으로 작성합니다.',
  },
};

export function AIPersona() {
  const [mode, setMode] = useState<'chat' | 'voice'>('chat');
  const [isAgenticMode, setIsAgenticMode] = useState(true);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [inputMessage, setInputMessage] = useState('');
  const [selectedAgent, setSelectedAgent] = useState<AgentType>(null);
  const [isAgentDialogOpen, setIsAgentDialogOpen] = useState(false);
  
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: 1, 
      role: 'assistant', 
      text: '안녕하세요! 저는 AIDEN AI 개발 파트너입니다. Agentic AI 모드가 활성화되어 있어, 요청에 따라 적절한 전문 Agent를 자동으로 실행합니다.', 
      timestamp: '오전 10:30',
    },
    { 
      id: 2, 
      role: 'user', 
      text: '민사 시스템에서 최근 3개월 사건 조회 SQL 만들어줘', 
      timestamp: '오전 10:31',
    },
    { 
      id: 3, 
      role: 'assistant', 
      text: 'SQL 쿼리를 생성했습니다.\n\nSELECT * FROM civil_cases\nWHERE created_at >= DATE_SUB(NOW(), INTERVAL 3 MONTH)\nORDER BY created_at DESC;', 
      timestamp: '오전 10:31',
      agent: 'sql',
      agentDetails: '민사 시스템 데이터베이스에서 쿼리 실행',
    },
    { 
      id: 4, 
      role: 'user', 
      text: '민사소송법 가이드 문서에서 증거 제출 절차 알려줘', 
      timestamp: '오전 10:32',
    },
    { 
      id: 5, 
      role: 'assistant', 
      text: '업로드된 "민사소송법_가이드.pdf" 문서를 참조하여 답변드립니다.\n\n증거 제출 절차:\n1. 증거자료 준비 (원본 또는 사본)\n2. 증거설명서 작성\n3. 법원에 제출 (서면 또는 전자)\n4. 상대방에게 사본 송달', 
      timestamp: '오전 10:32',
      agent: 'rag',
      agentDetails: '민사소송법_가이드.pdf 참조',
    },
  ]);

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    const newMessage: Message = {
      id: messages.length + 1,
      role: 'user',
      text: inputMessage,
      timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages([...messages, newMessage]);
    setInputMessage('');

    // Simulate AI response with agent detection
    setTimeout(() => {
      let agent: AgentType = null;
      let responseText = '네, 도움을 드리겠습니다.';

      if (isAgenticMode) {
        // Auto-detect agent based on input
        if (inputMessage.toLowerCase().includes('sql') || inputMessage.includes('쿼리') || inputMessage.includes('데이터베이스')) {
          agent = 'sql';
          responseText = 'SQL 쿼리를 생성하여 제공합니다.';
        } else if (inputMessage.includes('문서') || inputMessage.includes('자료') || inputMessage.includes('검색')) {
          agent = 'rag';
          responseText = '관련 문서를 검색하여 답변드립니다.';
        } else if (inputMessage.includes('메일') || inputMessage.includes('이메일')) {
          agent = 'email';
          responseText = '메일 내용을 분석하고 회신 초안을 작성합니다.';
        } else if (inputMessage.includes('코드') || inputMessage.includes('함수')) {
          agent = 'code';
          responseText = '코드를 분석하여 설명드립니다.';
        }
      }

      const aiMessage: Message = {
        id: messages.length + 2,
        role: 'assistant',
        text: responseText,
        timestamp: new Date().toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' }),
        agent: agent,
        agentDetails: agent ? `${agentConfig[agent].name}가 처리했습니다` : undefined,
      };

      setMessages(prev => [...prev, aiMessage]);
    }, 1000);
  };

  const handleAgentClick = (agent: AgentType) => {
    setSelectedAgent(agent);
    setIsAgentDialogOpen(true);
  };

  return (
    <div className="h-full w-full flex flex-col bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50">
      {/* Top Bar - AI Info & Mode Controls */}
      <div className="flex items-center justify-between px-6 py-4 bg-white/80 backdrop-blur-sm border-b border-border shadow-sm">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center shadow-lg">
              <Sparkles className="h-6 w-6 text-white" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white" />
          </div>
          <div>
            <h2 className="text-foreground">AIDEN AI</h2>
            <p className="text-sm text-muted-foreground">AI 개발 파트너</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* Agentic Mode Toggle */}
          <div className="flex items-center gap-3 px-4 py-2 rounded-lg bg-gradient-to-r from-blue-50 to-cyan-50 border border-blue-200">
            <Switch
              checked={isAgenticMode}
              onCheckedChange={setIsAgenticMode}
              className="data-[state=checked]:bg-blue-600"
            />
            <div>
              <Label className="cursor-pointer text-sm">Agentic AI 모드</Label>
              <p className="text-xs text-muted-foreground">
                {isAgenticMode ? '자동 Agent 판단' : '일반 대화'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant={mode === 'chat' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setMode('chat')}
              className={mode === 'chat' ? 'bg-blue-600' : ''}
            >
              <MessageSquare className="h-4 w-4 mr-2" />
              채팅
            </Button>
            <Button
              variant={mode === 'voice' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setMode('voice')}
              className={mode === 'voice' ? 'bg-blue-600' : ''}
            >
              <Video className="h-4 w-4 mr-2" />
              음성
            </Button>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left - AI Visual/Character Area (30%) */}
        <div className="w-[30%] flex flex-col items-center justify-center bg-white/60 backdrop-blur-sm border-r border-border p-8">
          <div className="relative">
            {/* AI Avatar / Character */}
            <div className="w-64 h-64 rounded-full bg-gradient-to-br from-blue-100 via-cyan-100 to-blue-200 flex items-center justify-center shadow-2xl shadow-blue-500/20 mb-8 border-4 border-white">
              <div className={`w-56 h-56 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center ${isSpeaking ? 'animate-pulse' : ''}`}>
                <Sparkles className="h-24 w-24 text-white" />
              </div>
            </div>

            {/* Speaking Indicator */}
            {isSpeaking && (
              <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    className="w-1 bg-cyan-500 rounded-full animate-pulse"
                    style={{
                      height: `${Math.random() * 30 + 10}px`,
                      animationDelay: `${i * 0.1}s`,
                    }}
                  />
                ))}
              </div>
            )}
          </div>

          <div className="text-center space-y-3 mb-6">
            <Badge className="bg-green-600 text-white">
              <div className="w-2 h-2 bg-white rounded-full mr-2 animate-pulse" />
              활성 대화 중
            </Badge>
            <p className="text-sm text-muted-foreground">
              {isListening ? '듣고 있습니다...' : isSpeaking ? '말하고 있습니다...' : '대기 중'}
            </p>
            {isAgenticMode && (
              <Badge variant="outline" className="bg-blue-50 text-blue-600 border-blue-300">
                <Sparkles className="h-3 w-3 mr-1" />
                Agentic AI 활성
              </Badge>
            )}
          </div>

          {/* Control Buttons */}
          <div className="flex gap-3 mb-6">
            <Button
              variant={isVideoOn ? 'default' : 'outline'}
              size="lg"
              onClick={() => setIsVideoOn(!isVideoOn)}
              className={isVideoOn ? 'bg-blue-600 hover:bg-blue-700' : 'bg-red-600 hover:bg-red-700 text-white'}
            >
              {isVideoOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
            </Button>
            <Button
              variant={isListening ? 'default' : 'outline'}
              size="lg"
              onClick={() => setIsListening(!isListening)}
              className={isListening ? 'bg-green-600 hover:bg-green-700' : ''}
            >
              {isListening ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
            </Button>
            <Button
              variant={isSpeaking ? 'default' : 'outline'}
              size="lg"
              onClick={() => setIsSpeaking(!isSpeaking)}
              className={isSpeaking ? 'bg-blue-600 hover:bg-blue-700' : ''}
            >
              {isSpeaking ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
            </Button>
          </div>

          {/* Voice Wave Animation */}
          {isListening && (
            <div className="flex items-center gap-1">
              {[...Array(20)].map((_, i) => (
                <div
                  key={i}
                  className="w-1 bg-green-500 rounded-full animate-pulse"
                  style={{
                    height: `${Math.random() * 40 + 10}px`,
                    animationDelay: `${i * 0.05}s`,
                  }}
                />
              ))}
            </div>
          )}

          {/* Agent Status */}
          {isAgenticMode && (
            <div className="mt-8 w-full space-y-2">
              <h4 className="text-sm text-center mb-3">사용 가능한 Agent</h4>
              <div className="grid grid-cols-2 gap-2">
                {Object.entries(agentConfig).map(([key, config]) => {
                  const Icon = config.icon;
                  return (
                    <div
                      key={key}
                      className="flex items-center gap-2 p-2 rounded-lg bg-white/80 border border-border text-xs cursor-pointer hover:bg-blue-50 transition-colors"
                      onClick={() => handleAgentClick(key as AgentType)}
                    >
                      <Icon className="h-3 w-3 text-blue-600" />
                      <span className="text-muted-foreground">{config.name}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Right - Chat/Conversation Area (70%) */}
        <div className="flex-1 flex flex-col bg-white/40 backdrop-blur-sm">
          {mode === 'chat' ? (
            <>
              {/* Chat Messages */}
              <ScrollArea className="flex-1 p-6">
                <div className="space-y-4 max-w-4xl mx-auto">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className="max-w-[70%]">
                        <div
                          className={`rounded-2xl p-4 shadow-sm ${
                            message.role === 'user'
                              ? 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white'
                              : 'bg-white border border-border'
                          }`}
                        >
                          <p className="whitespace-pre-wrap mb-1">{message.text}</p>
                          <p className={`text-xs ${message.role === 'user' ? 'text-blue-100' : 'text-muted-foreground'}`}>
                            {message.timestamp}
                          </p>
                        </div>
                        
                        {/* Agent Label */}
                        {message.agent && (
                          <div className="mt-2 flex items-center gap-2">
                            <Badge
                              className={`${agentConfig[message.agent].color} text-white text-xs cursor-pointer hover:opacity-80 transition-opacity`}
                              onClick={() => handleAgentClick(message.agent!)}
                            >
                              {React.createElement(agentConfig[message.agent].icon, { className: 'h-3 w-3 mr-1' })}
                              {agentConfig[message.agent].name}
                              <Info className="h-3 w-3 ml-1" />
                            </Badge>
                            {message.agentDetails && (
                              <span className="text-xs text-muted-foreground">{message.agentDetails}</span>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>

              {/* Chat Input */}
              <div className="p-6 bg-white/80 backdrop-blur-sm border-t border-border">
                <div className="max-w-4xl mx-auto">
                  {isAgenticMode && (
                    <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
                      <Sparkles className="h-3 w-3 text-blue-600" />
                      <span>Agentic AI가 자동으로 적절한 Agent를 선택합니다</span>
                    </div>
                  )}
                  <div className="flex gap-3">
                    <input
                      type="text"
                      value={inputMessage}
                      onChange={(e) => setInputMessage(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      placeholder={isAgenticMode ? "무엇이든 물어보세요. AI가 자동으로 적절한 Agent를 실행합니다..." : "메시지를 입력하세요..."}
                      className="flex-1 px-4 py-3 rounded-xl bg-white border border-border focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <Button
                      onClick={handleSendMessage}
                      className="bg-gradient-to-r from-blue-600 to-cyan-600 px-6"
                    >
                      전송
                    </Button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            // Voice Mode - Conversation Display
            <div className="flex-1 flex flex-col items-center justify-center p-12">
              <div className="max-w-3xl w-full space-y-8">
                <div className="text-center space-y-4">
                  <h2 className="text-3xl">음성 대화 모드</h2>
                  <p className="text-muted-foreground text-lg">
                    마이크를 활성화하여 AI와 자연스럽게 대화하세요
                  </p>
                  {isAgenticMode && (
                    <Badge className="bg-blue-600 text-white">
                      <Sparkles className="h-4 w-4 mr-2" />
                      Agentic AI 모드 활성화
                    </Badge>
                  )}
                </div>

                {/* Live Transcript */}
                <div className="bg-white rounded-2xl p-8 border border-border shadow-lg">
                  <h3 className="mb-4">실시간 대화 기록</h3>
                  <ScrollArea className="h-64">
                    <div className="space-y-3">
                      {messages.map((msg) => (
                        <div key={msg.id} className="flex items-start gap-2">
                          <span className="text-blue-600 font-medium">
                            {msg.role === 'user' ? '사용자' : 'AI'}:
                          </span>
                          <span className="flex-1">{msg.text}</span>
                          {msg.agent && (
                            <Badge className={`${agentConfig[msg.agent].color} text-white text-xs`}>
                              {agentConfig[msg.agent].name}
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </div>

                {/* Quick Stats */}
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white rounded-xl p-4 border border-border text-center shadow-sm">
                    <p className="text-muted-foreground mb-1">대화 시간</p>
                    <p className="text-cyan-600 text-2xl">12:34</p>
                  </div>
                  <div className="bg-white rounded-xl p-4 border border-border text-center shadow-sm">
                    <p className="text-muted-foreground mb-1">메시지 수</p>
                    <p className="text-cyan-600 text-2xl">{messages.length}</p>
                  </div>
                  <div className="bg-white rounded-xl p-4 border border-border text-center shadow-sm">
                    <p className="text-muted-foreground mb-1">상태</p>
                    <Badge className="bg-green-600 text-white">활성</Badge>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Agent Info Dialog */}
      <Dialog open={isAgentDialogOpen} onOpenChange={setIsAgentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {selectedAgent && (
                <div className="flex items-center gap-2">
                  {React.createElement(agentConfig[selectedAgent].icon, { className: 'h-5 w-5 text-blue-600' })}
                  {agentConfig[selectedAgent].name}
                </div>
              )}
            </DialogTitle>
          </DialogHeader>
          {selectedAgent && (
            <div className="space-y-4">
              <p className="text-muted-foreground">{agentConfig[selectedAgent].description}</p>
              <div className="p-4 rounded-lg bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200">
                <h4 className="mb-2">주요 기능</h4>
                <div className="space-y-1 text-sm text-muted-foreground">
                  {selectedAgent === 'sql' && (
                    <>
                      <p>• 자연어를 SQL 쿼리로 자동 변환</p>
                      <p>• 시스템별 데이터베이스 스키마 참조</p>
                      <p>• 쿼리 최적화 및 검증</p>
                    </>
                  )}
                  {selectedAgent === 'rag' && (
                    <>
                      <p>• 업로드된 문서 검색 및 분석</p>
                      <p>• 정확한 출처 기반 답변</p>
                      <p>• 시스템별 자료 독립 관리</p>
                    </>
                  )}
                  {selectedAgent === 'email' && (
                    <>
                      <p>• 메일 내용 분석 및 요약</p>
                      <p>• 자동 회신 초안 작성</p>
                      <p>• 감정 톤 및 우선순위 판단</p>
                    </>
                  )}
                  {selectedAgent === 'code' && (
                    <>
                      <p>• 코드 구조 분석</p>
                      <p>• 자동 문서화 생성</p>
                      <p>• 개선 제안 및 베스트 프랙티스</p>
                    </>
                  )}
                  {selectedAgent === 'report' && (
                    <>
                      <p>• 메모를 체계적으로 정리</p>
                      <p>• 회의록 및 보고서 형식 자동 생성</p>
                      <p>• 템플릿 기반 문서 작성</p>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

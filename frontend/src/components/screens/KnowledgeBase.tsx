import { useState } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Upload, FileText, FileSpreadsheet, Trash2, Search, ExternalLink, Filter, FolderOpen } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

type SystemType = '민사' | '형사' | '공통' | '전체';
type FileType = 'excel' | 'pdf' | 'markdown' | 'word';

interface KnowledgeFile {
  id: number;
  name: string;
  system: SystemType;
  type: FileType;
  category: '명세서' | '서버정보' | '가이드' | 'API문서' | '기타';
  size: string;
  pages?: number;
  uploadedAt: string;
  status: 'indexed' | 'processing';
}

export function KnowledgeBase() {
  const [selectedSystem, setSelectedSystem] = useState<SystemType>('전체');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);

  const files: KnowledgeFile[] = [
    { id: 1, name: '민사_프로그램명세서_2024.xlsx', system: '민사', type: 'excel', category: '명세서', size: '2.4 MB', uploadedAt: '2시간 전', status: 'indexed' },
    { id: 2, name: '민사_서버취합정보.xlsx', system: '민사', type: 'excel', category: '서버정보', size: '1.1 MB', uploadedAt: '1일 전', status: 'indexed' },
    { id: 3, name: '민사_개발가이드.pdf', system: '민사', type: 'pdf', category: '가이드', size: '3.5 MB', pages: 45, uploadedAt: '3시간 전', status: 'indexed' },
    { id: 4, name: '민사_API명세서.pdf', system: '민사', type: 'pdf', category: 'API문서', size: '2.8 MB', pages: 89, uploadedAt: '1일 전', status: 'indexed' },
    { id: 5, name: '형사_프로그램명세서_2024.xlsx', system: '형사', type: 'excel', category: '명세서', size: '3.2 MB', uploadedAt: '5시간 전', status: 'indexed' },
    { id: 6, name: '형사_함수목록.xlsx', system: '형사', type: 'excel', category: '기타', size: '890 KB', uploadedAt: '1일 전', status: 'processing' },
    { id: 7, name: '형사_시스템매뉴얼.pdf', system: '형사', type: 'pdf', category: '가이드', size: '4.1 MB', pages: 123, uploadedAt: '2일 전', status: 'indexed' },
    { id: 8, name: '공통_서버현황.xlsx', system: '공통', type: 'excel', category: '서버정보', size: '1.8 MB', uploadedAt: '3일 전', status: 'indexed' },
    { id: 9, name: '공통_개발가이드.md', system: '공통', type: 'markdown', category: '가이드', size: '245 KB', uploadedAt: '1주 전', status: 'indexed' },
    { id: 10, name: '공통_보안정책.pdf', system: '공통', type: 'pdf', category: '가이드', size: '1.2 MB', pages: 34, uploadedAt: '2주 전', status: 'indexed' },
  ];

  const filteredFiles = selectedSystem === '전체' 
    ? files 
    : files.filter(file => file.system === selectedSystem);

  const getFileIcon = (type: FileType) => {
    switch (type) {
      case 'excel':
        return <FileSpreadsheet className="h-5 w-5 text-green-600" />;
      case 'pdf':
        return <FileText className="h-5 w-5 text-red-600" />;
      case 'markdown':
        return <FileText className="h-5 w-5 text-blue-600" />;
      default:
        return <FileText className="h-5 w-5 text-gray-600" />;
    }
  };

  const handleSearch = () => {
    if (!searchQuery) return;
    
    const allResults = [
      {
        document: '민사_API명세서.pdf',
        system: '민사',
        type: 'pdf',
        page: 42,
        excerpt: 'RESTful API 엔드포인트는 민사 사건 조회, 등록, 수정 기능을 제공합니다. GET /api/civil/cases로 사건 목록을 조회할 수 있습니다...',
        relevance: 0.94,
      },
      {
        document: '민사_프로그램명세서_2024.xlsx',
        system: '민사',
        type: 'excel',
        sheet: '함수목록',
        excerpt: '함수명: getCaseList, 파라미터: userId, caseStatus, 반환값: Array<CaseInfo>, 설명: 사용자별 사건 목록을 조회하는 함수...',
        relevance: 0.91,
      },
      {
        document: '형사_시스템매뉴얼.pdf',
        system: '형사',
        type: 'pdf',
        page: 67,
        excerpt: '형사 시스템의 주요 기능은 피의자 관리, 증거물 등록, 공판 일정 관리입니다. 각 모듈은 독립적으로 운영되며...',
        relevance: 0.87,
      },
      {
        document: '공통_서버현황.xlsx',
        system: '공통',
        type: 'excel',
        sheet: '서버목록',
        excerpt: '서버명: PROD-WEB-01, IP: 192.168.1.100, 용도: 웹서버(민사/형사 공용), 담당자: 홍길동...',
        relevance: 0.85,
      },
    ];

    const filtered = selectedSystem === '전체' 
      ? allResults 
      : allResults.filter(r => r.system === selectedSystem || r.system === '공통');
    
    setSearchResults(filtered);
    toast.success(`${selectedSystem} 자료에서 ${filtered.length}개 결과를 찾았습니다!`);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1>지식 자료 관리</h1>
          <p className="text-muted-foreground">
            시스템별 엑셀, PDF, 문서 자료를 통합 관리하고 AI 기반 검색을 수행합니다
          </p>
        </div>
      </div>

      {/* System Tabs */}
      <Card className="p-6">
        <Tabs value={selectedSystem} onValueChange={(v) => setSelectedSystem(v as SystemType)}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="전체">전체 자료</TabsTrigger>
            <TabsTrigger value="민사">민사 시스템</TabsTrigger>
            <TabsTrigger value="형사">형사 시스템</TabsTrigger>
            <TabsTrigger value="공통">공통 자료</TabsTrigger>
          </TabsList>
        </Tabs>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel - Upload & File List */}
        <div className="space-y-4">
          <Card className="p-6">
            <h3 className="mb-4">자료 업로드</h3>
            
            <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-blue-500 transition-colors cursor-pointer bg-blue-50/30">
              <Upload className="h-10 w-10 mx-auto mb-2 text-blue-500" />
              <p className="text-sm mb-1">파일을 드래그하거나</p>
              <p className="text-xs text-muted-foreground mb-3">
                클릭하여 선택하세요
              </p>
              <Button size="sm" variant="secondary">
                파일 선택
              </Button>
            </div>

            {selectedSystem !== '전체' && (
              <div className="mt-4 p-3 rounded-lg bg-blue-50 border border-blue-200">
                <p className="text-sm mb-1">현재 선택된 시스템</p>
                <Badge className="bg-blue-600">{selectedSystem}</Badge>
                <p className="text-xs text-muted-foreground mt-2">
                  업로드된 파일은 "{selectedSystem}" 시스템으로 분류됩니다
                </p>
              </div>
            )}

            <div className="mt-4 p-4 rounded-lg bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200">
              <h4 className="mb-2 text-sm">지원 파일 형식</h4>
              <div className="space-y-1 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-green-600" />
                  <span>엑셀 (.xlsx, .xls)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-red-600" />
                  <span>PDF (.pdf)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-blue-600" />
                  <span>마크다운 (.md)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-purple-600" />
                  <span>워드 (.docx)</span>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h4 className="mb-3">시스템별 통계</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50">
                <span className="text-sm">민사</span>
                <Badge variant="secondary">
                  {files.filter(f => f.system === '민사').length}개
                </Badge>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-green-50">
                <span className="text-sm">형사</span>
                <Badge variant="secondary">
                  {files.filter(f => f.system === '형사').length}개
                </Badge>
              </div>
              <div className="flex items-center justify-between p-3 rounded-lg bg-purple-50">
                <span className="text-sm">공통</span>
                <Badge variant="secondary">
                  {files.filter(f => f.system === '공통').length}개
                </Badge>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Panel - Search & Results */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="p-6">
            <h3 className="mb-4">AI 지식 검색</h3>
            
            <div className="flex gap-2 mb-4">
              <Input
                placeholder={`${selectedSystem} 자료에서 검색... (예: "함수명 A가 사용되는 시스템은?")`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
              <Button onClick={handleSearch}>
                <Search className="h-4 w-4 mr-2" />
                검색
              </Button>
            </div>

            {selectedSystem !== '전체' && (
              <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 mb-4">
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-blue-600" />
                  <p className="text-sm">
                    <strong>{selectedSystem}</strong> 시스템 자료만 검색됩니다
                    {selectedSystem !== '공통' && ' (공통 자료 포함)'}
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <p className="text-sm text-muted-foreground w-full">💡 빠른 질문:</p>
              {[
                '함수명 getCaseList가 어디에 정의되어 있나요?',
                'B 서버를 사용하는 시스템은?',
                '민사 API 엔드포인트 목록',
              ].map((example) => (
                <Button
                  key={example}
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setSearchQuery(example);
                    handleSearch();
                  }}
                  className="text-xs hover:bg-blue-50"
                >
                  {example}
                </Button>
              ))}
            </div>
          </Card>

          {/* File List */}
          <Card>
            <div className="border-b border-border p-4 flex items-center justify-between">
              <div>
                <h3>{selectedSystem} 자료</h3>
                <p className="text-sm text-muted-foreground">
                  {filteredFiles.length}개 파일
                </p>
              </div>
            </div>

            <ScrollArea className="h-80">
              <div className="p-4 space-y-2">
                {filteredFiles.length === 0 ? (
                  <div className="py-12 text-center">
                    <FolderOpen className="h-12 w-12 mx-auto mb-3 text-muted-foreground opacity-50" />
                    <p className="text-muted-foreground">업로드된 파일이 없습니다</p>
                  </div>
                ) : (
                  filteredFiles.map((file) => (
                    <div
                      key={file.id}
                      className="p-3 rounded-lg border border-border hover:bg-blue-50/50 transition-colors bg-white"
                    >
                      <div className="flex items-start gap-3">
                        {getFileIcon(file.type)}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm truncate">{file.name}</p>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <Badge variant="outline" className="text-xs">{file.system}</Badge>
                            <Badge variant="outline" className="text-xs">{file.category}</Badge>
                            <Badge
                              variant={file.status === 'indexed' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {file.status === 'indexed' ? '색인됨' : '처리중'}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                            <span>{file.size}</span>
                            {file.pages && <><span>•</span><span>{file.pages}페이지</span></>}
                            <span>•</span>
                            <span>{file.uploadedAt}</span>
                          </div>
                        </div>
                        <button className="text-muted-foreground hover:text-destructive">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </ScrollArea>
          </Card>

          {/* Search Results */}
          {searchResults.length > 0 && (
            <Card>
              <div className="border-b border-border p-4">
                <h3>검색 결과</h3>
                <p className="text-sm text-muted-foreground">
                  {searchResults.length}개의 관련 내용을 찾았습니다
                </p>
              </div>

              <ScrollArea className="h-96">
                <div className="p-4 space-y-3">
                  {searchResults.map((result, i) => (
                    <div
                      key={i}
                      className="p-4 rounded-lg border border-border hover:bg-blue-50/50 transition-colors bg-white"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          {getFileIcon(result.type as FileType)}
                          <span className="text-sm">{result.document}</span>
                          <Badge 
                            variant="outline" 
                            className={
                              result.system === '민사' ? 'border-blue-500 text-blue-700' :
                              result.system === '형사' ? 'border-green-500 text-green-700' :
                              'border-purple-500 text-purple-700'
                            }
                          >
                            {result.system}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {result.page ? `${result.page}페이지` : result.sheet}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="secondary" className="text-xs">
                            {Math.round(result.relevance * 100)}% 일치
                          </Badge>
                          <button className="text-muted-foreground hover:text-foreground">
                            <ExternalLink className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                      
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {result.excerpt}
                      </p>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </Card>
          )}

          <Card className="p-6 bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
            <h4 className="mb-3">📌 통합 자료 관리 안내</h4>
            <div className="space-y-2 text-sm text-muted-foreground">
              <p>• 엑셀, PDF, 마크다운, 워드 등 모든 문서를 한 곳에서 관리합니다</p>
              <p>• 시스템별로 자료가 분리되어 정확한 답변을 제공합니다</p>
              <p>• 공통 자료는 모든 시스템 검색에서 활용됩니다</p>
              <p>• AI가 문서 내용을 분석하여 자연어 질문에 답변합니다</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

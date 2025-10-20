import { useState } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Textarea } from '../ui/textarea';
import { ScrollArea } from '../ui/scroll-area';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Database, Play, Copy, CheckCircle, Table, Lightbulb } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

type SystemType = '민사' | '형사' | '공통';

export function SQLGenerator() {
  const [selectedSystem, setSelectedSystem] = useState<SystemType>('민사');
  const [naturalLanguage, setNaturalLanguage] = useState('');
  const [generatedSQL, setGeneratedSQL] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const schemas = {
    '민사': [
      { table: 'civil_cases', columns: ['case_id (PK)', 'case_number', 'plaintiff', 'defendant', 'filed_date', 'status'] },
      { table: 'civil_documents', columns: ['doc_id (PK)', 'case_id (FK)', 'doc_type', 'file_path', 'uploaded_at'] },
      { table: 'civil_hearings', columns: ['hearing_id (PK)', 'case_id (FK)', 'hearing_date', 'courtroom', 'judge_id'] },
    ],
    '형사': [
      { table: 'criminal_cases', columns: ['case_id (PK)', 'case_number', 'suspect', 'crime_type', 'filed_date', 'status'] },
      { table: 'criminal_evidence', columns: ['evidence_id (PK)', 'case_id (FK)', 'evidence_type', 'description', 'collected_date'] },
      { table: 'criminal_hearings', columns: ['hearing_id (PK)', 'case_id (FK)', 'hearing_date', 'prosecutor_id', 'verdict'] },
    ],
    '공통': [
      { table: 'users', columns: ['user_id (PK)', 'name', 'email', 'role', 'department', 'created_at'] },
      { table: 'sessions', columns: ['session_id (PK)', 'user_id (FK)', 'login_time', 'logout_time', 'ip_address'] },
      { table: 'system_logs', columns: ['log_id (PK)', 'user_id (FK)', 'action', 'timestamp', 'details'] },
    ],
  };

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const sql = `-- ${selectedSystem} 시스템 SQL
SELECT c.case_number, c.plaintiff, c.defendant, COUNT(d.doc_id) as document_count
FROM ${selectedSystem === '민사' ? 'civil_cases' : 'criminal_cases'} c
LEFT JOIN ${selectedSystem === '민사' ? 'civil_documents' : 'criminal_evidence'} d ON c.case_id = d.case_id
WHERE c.filed_date >= CURRENT_DATE - INTERVAL '30 days'
  AND c.status = 'active'
GROUP BY c.case_id, c.case_number, c.${selectedSystem === '민사' ? 'plaintiff, c.defendant' : 'suspect'}
ORDER BY document_count DESC;`;
      setGeneratedSQL(sql);
      setIsGenerating(false);
      toast.success(`${selectedSystem} 시스템 SQL이 생성되었습니다!`);
    }, 1500);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedSQL);
    toast.success('SQL이 클립보드에 복사되었습니다!');
  };

  const mockResults = [
    { case_number: '2024-민-1234', plaintiff: '홍길동', defendant: '김철수', document_count: 12 },
    { case_number: '2024-민-1235', plaintiff: '이영희', defendant: '박영수', document_count: 8 },
    { case_number: '2024-민-1236', plaintiff: '최민수', defendant: '정다은', document_count: 5 },
  ];

  return (
    <div className="grid h-full grid-cols-1 lg:grid-cols-3 gap-4 p-6">
      {/* Left Panel - System & Schema Viewer */}
      <div className="space-y-4">
        <Card className="p-6">
          <h3 className="mb-4">시스템 선택</h3>
          <div className="grid grid-cols-3 gap-2">
            {(['민사', '형사', '공통'] as SystemType[]).map((system) => (
              <Button
                key={system}
                variant={selectedSystem === system ? 'default' : 'outline'}
                onClick={() => setSelectedSystem(system)}
                className={selectedSystem === system ? 'bg-gradient-to-r from-blue-600 to-cyan-600' : ''}
              >
                {system}
              </Button>
            ))}
          </div>
          <div className="mt-4 p-3 rounded-lg bg-blue-50 border border-blue-200">
            <p className="text-sm">선택된 시스템</p>
            <p className="mt-1"><Badge className="bg-blue-600">{selectedSystem}</Badge></p>
            <p className="text-xs text-muted-foreground mt-2">
              {selectedSystem} 시스템의 데이터베이스 스키마를 기반으로 SQL이 생성됩니다
            </p>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-2 mb-4">
            <Database className="h-5 w-5 text-blue-600" />
            <h3>{selectedSystem} 스키마</h3>
          </div>
          
          <ScrollArea className="h-[500px]">
            <div className="space-y-3">
              {schemas[selectedSystem].map((table) => (
                <div key={table.table} className="border border-border rounded-lg p-3 bg-white">
                  <div className="flex items-center gap-2 mb-2">
                    <Table className="h-4 w-4 text-blue-500" />
                    <p className="text-sm">{table.table}</p>
                  </div>
                  <div className="space-y-1">
                    {table.columns.map((col) => (
                      <p key={col} className="text-xs text-muted-foreground pl-6">
                        {col}
                      </p>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </Card>
      </div>

      {/* Middle & Right Panels - NL2SQL Console */}
      <div className="lg:col-span-2 space-y-4">
        <Card className="p-6">
          <h3 className="mb-4">자연어를 SQL로 변환</h3>
          
          <div className="space-y-4">
            <div>
              <label className="mb-2 block text-sm">쿼리 설명을 입력하세요</label>
              <Textarea
                placeholder={`예시: 최근 30일간 ${selectedSystem === '민사' ? '원고별' : '피의자별'} 문서 수를 조회해서 많은 순으로 정렬해줘`}
                value={naturalLanguage}
                onChange={(e) => setNaturalLanguage(e.target.value)}
                className="h-24"
              />
            </div>

            <Button
              onClick={handleGenerate}
              disabled={!naturalLanguage || isGenerating}
              className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700"
            >
              {isGenerating ? (
                '생성 중...'
              ) : (
                <>
                  <Lightbulb className="h-4 w-4 mr-2" />
                  {selectedSystem} SQL 생성하기
                </>
              )}
            </Button>
          </div>
        </Card>

        {generatedSQL && (
          <Card>
            <Tabs defaultValue="sql" className="w-full">
              <div className="border-b border-border px-4">
                <TabsList className="bg-transparent">
                  <TabsTrigger value="sql">생성된 SQL</TabsTrigger>
                  <TabsTrigger value="results">쿼리 결과</TabsTrigger>
                  <TabsTrigger value="optimization">최적화</TabsTrigger>
                </TabsList>
              </div>

              <TabsContent value="sql" className="p-4">
                <div className="relative">
                  <Button
                    size="sm"
                    variant="outline"
                    className="absolute top-2 right-2"
                    onClick={handleCopy}
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    복사
                  </Button>
                  
                  <pre className="bg-muted/30 p-4 rounded-lg text-sm overflow-x-auto">
                    <code>{generatedSQL}</code>
                  </pre>
                  
                  <div className="mt-4 flex gap-2">
                    <Button size="sm">
                      <Play className="h-4 w-4 mr-2" />
                      쿼리 실행
                    </Button>
                    <Button size="sm" variant="outline">
                      쿼리 저장
                    </Button>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="results" className="p-4">
                <div className="rounded-lg border border-border overflow-hidden bg-white">
                  <table className="w-full">
                    <thead className="bg-muted/50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm">사건번호</th>
                        <th className="px-4 py-3 text-left text-sm">{selectedSystem === '민사' ? '원고' : '피의자'}</th>
                        <th className="px-4 py-3 text-left text-sm">{selectedSystem === '민사' ? '피고' : '-'}</th>
                        <th className="px-4 py-3 text-left text-sm">문서 수</th>
                      </tr>
                    </thead>
                    <tbody>
                      {mockResults.map((row, i) => (
                        <tr key={i} className="border-t border-border">
                          <td className="px-4 py-3 text-sm">{row.case_number}</td>
                          <td className="px-4 py-3 text-sm">{row.plaintiff}</td>
                          <td className="px-4 py-3 text-sm">{row.defendant}</td>
                          <td className="px-4 py-3 text-sm">{row.document_count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span>쿼리 실행 시간: 89ms • 3개 행 반환</span>
                </div>
              </TabsContent>

              <TabsContent value="optimization" className="p-4">
                <div className="space-y-4">
                  <div className="p-4 rounded-lg bg-blue-50 border border-blue-200">
                    <div className="flex items-start gap-2">
                      <Lightbulb className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
                      <div>
                        <h4 className="mb-2">최적화 제안</h4>
                        <ul className="space-y-2 text-sm text-muted-foreground">
                          <li>✓ case_id에 적절한 인덱스 사용 중</li>
                          <li>✓ LEFT JOIN이 이 경우에 적합합니다</li>
                          <li>• 성능 향상을 위해 filed_date에 인덱스 추가 권장</li>
                          <li>• 대용량 데이터의 경우 파티셔닝 고려</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-muted/50">
                    <h4 className="mb-2">쿼리 플랜 분석</h4>
                    <div className="space-y-2 text-sm text-muted-foreground font-mono">
                      <div>→ Hash Join (cost=34.12..78.45)</div>
                      <div className="pl-4">→ Seq Scan on {selectedSystem === '민사' ? 'civil_cases' : 'criminal_cases'} (cost=0.00..12.30)</div>
                      <div className="pl-4">→ Index Scan on documents (cost=0.28..38.92)</div>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </Card>
        )}

        {/* Quick Examples */}
        <Card className="p-6">
          <h4 className="mb-3">빠른 예시 ({selectedSystem} 시스템)</h4>
          <div className="space-y-2">
            {selectedSystem === '민사' && [
              '최근 한 달간 접수된 민사 사건 수 조회',
              '원고별 진행 중인 사건 통계',
              '법정별 심리 일정 조회',
            ].map((example) => (
              <Button
                key={example}
                variant="outline"
                size="sm"
                className="w-full justify-start text-left h-auto py-2 hover:bg-blue-50"
                onClick={() => setNaturalLanguage(example)}
              >
                <span className="text-sm">{example}</span>
              </Button>
            ))}
            {selectedSystem === '형사' && [
              '최근 한 달간 접수된 형사 사건 수 조회',
              '범죄 유형별 사건 통계',
              '피의자별 증거 수집 현황',
            ].map((example) => (
              <Button
                key={example}
                variant="outline"
                size="sm"
                className="w-full justify-start text-left h-auto py-2 hover:bg-blue-50"
                onClick={() => setNaturalLanguage(example)}
              >
                <span className="text-sm">{example}</span>
              </Button>
            ))}
            {selectedSystem === '공통' && [
              '최근 일주일간 로그인한 사용자 수',
              '부서별 사용자 통계',
              '시스템 로그 오류 발생 빈도',
            ].map((example) => (
              <Button
                key={example}
                variant="outline"
                size="sm"
                className="w-full justify-start text-left h-auto py-2 hover:bg-blue-50"
                onClick={() => setNaturalLanguage(example)}
              >
                <span className="text-sm">{example}</span>
              </Button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

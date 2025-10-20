import { useState } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { Code2, Mail, Lock, User, Sparkles } from 'lucide-react';
import { toast } from 'sonner@2.0.3';

interface AuthScreenProps {
  onLogin: (name: string) => void;
}

export function AuthScreen({ onLogin }: AuthScreenProps) {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirmPassword, setSignupConfirmPassword] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail || !loginPassword) {
      toast.error('이메일과 비밀번호를 입력해주세요.');
      return;
    }
    toast.success('로그인 성공!');
    onLogin(loginEmail.split('@')[0]);
  };

  const handleSignup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signupName || !signupEmail || !signupPassword || !signupConfirmPassword) {
      toast.error('모든 필드를 입력해주세요.');
      return;
    }
    if (signupPassword !== signupConfirmPassword) {
      toast.error('비밀번호가 일치하지 않습니다.');
      return;
    }
    if (signupPassword.length < 6) {
      toast.error('비밀번호는 최소 6자 이상이어야 합니다.');
      return;
    }
    toast.success('회원가입 성공! 로그인해주세요.');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-cyan-50 p-4">
      <div className="w-full max-w-6xl grid md:grid-cols-2 gap-8 items-center">
        {/* Left Side - Branding */}
        <div className="space-y-6 text-center md:text-left">
          <div className="inline-flex items-center gap-3 p-3 rounded-2xl bg-white shadow-sm">
            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 shadow-lg">
              <Code2 className="h-8 w-8 text-white" />
            </div>
            <div className="text-left">
              <h1 className="text-3xl bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent">
                AIDEN
              </h1>
              <p className="text-sm text-muted-foreground">에이든</p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-4xl">
              AI 개발 동반자
            </h2>
            <p className="text-xl text-muted-foreground">
              AI Developer's ENgine
            </p>
          </div>

          <div className="space-y-4 pt-4">
            {[
              { icon: Sparkles, title: 'AI 페르소나', desc: '음성 기반 실시간 대화형 AI 어시스턴트' },
              { icon: Code2, title: '코드 분석', desc: '코드 구조 분석 및 자동 문서화' },
              { icon: Lock, title: '폐쇄망 지원', desc: 'GPU 서버 기반 완전 오프라인 운영' },
            ].map((feature, i) => (
              <div key={i} className="flex items-start gap-3 p-4 rounded-xl bg-white/80 shadow-sm">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-blue-100 to-cyan-100 flex-shrink-0">
                  <feature.icon className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <h4 className="text-foreground">{feature.title}</h4>
                  <p className="text-sm text-muted-foreground">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Side - Auth Forms */}
        <Card className="p-8 shadow-xl">
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="login">로그인</TabsTrigger>
              <TabsTrigger value="signup">회원가입</TabsTrigger>
            </TabsList>

            {/* Login Form */}
            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <h3>환영합니다</h3>
                  <p className="text-sm text-muted-foreground">
                    AIDEN으로 로그인하세요
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>이메일</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="email"
                        placeholder="example@email.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>비밀번호</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="password"
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" className="rounded" />
                      <span className="text-muted-foreground">로그인 상태 유지</span>
                    </label>
                    <a href="#" className="text-blue-600 hover:underline">
                      비밀번호 찾기
                    </a>
                  </div>

                  <Button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700">
                    로그인
                  </Button>
                </div>
              </form>
            </TabsContent>

            {/* Signup Form */}
            <TabsContent value="signup">
              <form onSubmit={handleSignup} className="space-y-4">
                <div className="space-y-2">
                  <h3>계정 만들기</h3>
                  <p className="text-sm text-muted-foreground">
                    AIDEN과 함께 시작하세요
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>이름</Label>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="text"
                        placeholder="홍길동"
                        value={signupName}
                        onChange={(e) => setSignupName(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>이메일</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="email"
                        placeholder="example@email.com"
                        value={signupEmail}
                        onChange={(e) => setSignupEmail(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>비밀번호</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="password"
                        placeholder="최소 6자 이상"
                        value={signupPassword}
                        onChange={(e) => setSignupPassword(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>비밀번호 확인</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        type="password"
                        placeholder="비밀번호 재입력"
                        value={signupConfirmPassword}
                        onChange={(e) => setSignupConfirmPassword(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                  </div>

                  <div className="flex items-start gap-2 text-sm">
                    <input type="checkbox" className="rounded mt-1" required />
                    <span className="text-muted-foreground">
                      <a href="#" className="text-blue-600 hover:underline">이용약관</a> 및{' '}
                      <a href="#" className="text-blue-600 hover:underline">개인정보 처리방침</a>에 동의합니다
                    </span>
                  </div>

                  <Button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700">
                    회원가입
                  </Button>
                </div>
              </form>
            </TabsContent>
          </Tabs>

          <div className="mt-6 pt-6 border-t border-border">
            <p className="text-center text-sm text-muted-foreground">
              폐쇄망 환경에서 안전하게 운영됩니다
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}

-- Scourt Dev AI 데이터베이스 초기화 스크립트

-- 시스템 테이블
CREATE TABLE IF NOT EXISTS systems (
    system_id SERIAL PRIMARY KEY,
    system_name VARCHAR(100) NOT NULL UNIQUE,
    system_type VARCHAR(50) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 사용자 테이블
CREATE TABLE IF NOT EXISTS users (
    user_id SERIAL PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(20) DEFAULT 'user' CHECK (role IN ('user', 'admin')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 테이블 정의서
CREATE TABLE IF NOT EXISTS table_definitions (
    table_id SERIAL PRIMARY KEY,
    system_id INT REFERENCES systems(system_id) ON DELETE CASCADE,
    table_name_en VARCHAR(100) NOT NULL,
    table_name_kr VARCHAR(100),
    table_owner VARCHAR(50),
    table_type VARCHAR(50),
    related_entity VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 컬럼 정의서
CREATE TABLE IF NOT EXISTS column_definitions (
    column_id SERIAL PRIMARY KEY,
    table_id INT REFERENCES table_definitions(table_id) ON DELETE CASCADE,
    column_name_en VARCHAR(100) NOT NULL,
    column_name_kr VARCHAR(100),
    data_type VARCHAR(50) NOT NULL,
    data_length INT,
    not_null BOOLEAN DEFAULT FALSE,
    description TEXT,
    is_encrypted BOOLEAN DEFAULT FALSE,
    is_pk BOOLEAN DEFAULT FALSE,
    is_fk BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 일정 테이블
CREATE TABLE IF NOT EXISTS schedules (
    schedule_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id) ON DELETE CASCADE,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    schedule_date DATE NOT NULL,
    start_time TIME,
    end_time TIME,
    is_important BOOLEAN DEFAULT FALSE,
    is_public BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 메일 분석 결과
CREATE TABLE IF NOT EXISTS mail_analysis (
    analysis_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id) ON DELETE CASCADE,
    original_content TEXT NOT NULL,
    analysis_result TEXT,
    reply_draft TEXT,
    file_name VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 보고서/회의록
CREATE TABLE IF NOT EXISTS reports (
    report_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id) ON DELETE CASCADE,
    system_id INT REFERENCES systems(system_id) ON DELETE SET NULL,
    title VARCHAR(200) NOT NULL,
    content TEXT NOT NULL,
    report_type VARCHAR(50) DEFAULT 'report' CHECK (report_type IN ('report', 'meeting_minutes')),
    status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'final')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 코드 분석 결과
CREATE TABLE IF NOT EXISTS code_analysis (
    analysis_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_path TEXT,
    analysis_result JSONB,
    code_structure JSONB,
    dependencies JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- SQL 생성 기록
CREATE TABLE IF NOT EXISTS sql_generations (
    generation_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id) ON DELETE CASCADE,
    system_id INT REFERENCES systems(system_id) ON DELETE SET NULL,
    natural_language_query TEXT NOT NULL,
    generated_sql TEXT NOT NULL,
    is_validated BOOLEAN DEFAULT FALSE,
    execution_result JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 문서 업로드 기록
CREATE TABLE IF NOT EXISTS document_uploads (
    upload_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id) ON DELETE CASCADE,
    system_id INT REFERENCES systems(system_id) ON DELETE SET NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path TEXT NOT NULL,
    file_type VARCHAR(50) NOT NULL,
    file_size BIGINT,
    upload_status VARCHAR(20) DEFAULT 'uploaded' CHECK (upload_status IN ('uploaded', 'processing', 'completed', 'failed')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- AI 대화 기록
CREATE TABLE IF NOT EXISTS chat_sessions (
    session_id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(user_id) ON DELETE CASCADE,
    session_name VARCHAR(200),
    chat_mode VARCHAR(20) DEFAULT 'general' CHECK (chat_mode IN ('general', 'agentic')),
    system_id INT REFERENCES systems(system_id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- AI 대화 메시지
CREATE TABLE IF NOT EXISTS chat_messages (
    message_id SERIAL PRIMARY KEY,
    session_id INT REFERENCES chat_sessions(session_id) ON DELETE CASCADE,
    role VARCHAR(20) NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    message_type VARCHAR(20) DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'audio', 'file')),
    metadata JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 기본 시스템 데이터 삽입
INSERT INTO systems (system_name, system_type, description) VALUES
('민사', 'court_system', '민사 관련 업무 시스템'),
('형사', 'court_system', '형사 관련 업무 시스템'),
('전자소송포털', 'portal', '전자소송 포털 시스템'),
('본안사무', 'case_management', '본안 사무 관리 시스템'),
('신청사무', 'application', '신청 사무 관리 시스템'),
('집행사무', 'execution', '집행 사무 관리 시스템'),
('기록관리', 'record_management', '기록 관리 시스템')
ON CONFLICT (system_name) DO NOTHING;

-- 기본 관리자 사용자 생성 (비밀번호: admin123)
INSERT INTO users (username, email, password_hash, role) VALUES
('admin', 'admin@scourt.go.kr', '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J/8Kz8Kz2', 'admin')
ON CONFLICT (username) DO NOTHING;

-- 인덱스 생성
CREATE INDEX IF NOT EXISTS idx_schedules_user_date ON schedules(user_id, schedule_date);
CREATE INDEX IF NOT EXISTS idx_mail_analysis_user ON mail_analysis(user_id);
CREATE INDEX IF NOT EXISTS idx_reports_user_system ON reports(user_id, system_id);
CREATE INDEX IF NOT EXISTS idx_code_analysis_user ON code_analysis(user_id);
CREATE INDEX IF NOT EXISTS idx_sql_generations_user_system ON sql_generations(user_id, system_id);
CREATE INDEX IF NOT EXISTS idx_document_uploads_user_system ON document_uploads(user_id, system_id);
CREATE INDEX IF NOT EXISTS idx_chat_sessions_user ON chat_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_chat_messages_session ON chat_messages(session_id);

-- 업데이트 트리거 함수
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- 업데이트 트리거 생성
CREATE TRIGGER update_systems_updated_at BEFORE UPDATE ON systems FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_table_definitions_updated_at BEFORE UPDATE ON table_definitions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_column_definitions_updated_at BEFORE UPDATE ON column_definitions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_schedules_updated_at BEFORE UPDATE ON schedules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_mail_analysis_updated_at BEFORE UPDATE ON mail_analysis FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_reports_updated_at BEFORE UPDATE ON reports FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_code_analysis_updated_at BEFORE UPDATE ON code_analysis FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_sql_generations_updated_at BEFORE UPDATE ON sql_generations FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_document_uploads_updated_at BEFORE UPDATE ON document_uploads FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_chat_sessions_updated_at BEFORE UPDATE ON chat_sessions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

// 과목 타입
export type Subject =
  | '내과'
  | '외과'
  | '소아과'
  | '산부인과'
  | '정신과'
  | '피부과'
  | '이비인후과'
  | '안과'
  | '영상의학과'
  | '응급의학과'
  | '재활의학과'
  | '가정의학과'
  | '공중보건'
  | '의료법규';

// 난이도 타입
export type Difficulty = 'easy' | 'medium' | 'hard';

// 문제 타입
export interface Question {
  id: string;
  subject: Subject;
  chapter?: string;
  difficulty: Difficulty;
  question: string;
  image?: string;
  options: string[];
  answer: number; // 0-4 인덱스
  explanation: string;
  keywords?: string[];
}

// 퀴즈 모드
export type QuizMode = 'practice' | 'exam';

// 퀴즈 필터
export interface QuizFilter {
  subjects?: Subject[];
  difficulty?: Difficulty;
  wrongOnly?: boolean;
}

// 퀴즈 세션
export interface QuizSession {
  id: string;
  mode: QuizMode;
  questionIds: string[];
  userAnswers: (number | null)[]; // null = 미답변
  startTime: number;
  endTime?: number;
  filter?: QuizFilter;
}

// 퀴즈 결과
export interface QuizResult {
  sessionId: string;
  date: string;
  mode: QuizMode;
  questionIds: string[];
  userAnswers: number[];
  correctAnswers: boolean[];
  score: number;
  totalQuestions: number;
  timeSpent: number; // 초
  subjectBreakdown: Record<Subject, { correct: number; total: number }>;
}

// 오답 기록
export interface WrongAnswer {
  questionId: string;
  wrongCount: number;
  lastWrong: string; // ISO date string
  reviewed: boolean;
}

// 학습 통계 (일별)
export interface DailyStats {
  date: string;
  totalQuestions: number;
  correctCount: number;
  subjects: Record<Subject, { correct: number; total: number }>;
}

// 사용자 데이터 (localStorage)
export interface UserData {
  // 퀴즈 히스토리
  history: QuizResult[];

  // 오답노트
  wrongAnswers: WrongAnswer[];

  // 북마크
  bookmarks: string[];

  // 메모
  notes: Record<string, string>;

  // 일별 통계
  dailyStats: DailyStats[];

  // 설정
  settings: UserSettings;
}

// 사용자 설정
export interface UserSettings {
  darkMode: boolean;
  geminiApiKey?: string;
}

// 초기 사용자 데이터
export const initialUserData: UserData = {
  history: [],
  wrongAnswers: [],
  bookmarks: [],
  notes: {},
  dailyStats: [],
  settings: {
    darkMode: true,
  },
};

// 과목별 색상 (UI용)
export const subjectColors: Record<Subject, string> = {
  '내과': 'bg-blue-500',
  '외과': 'bg-red-500',
  '소아과': 'bg-pink-500',
  '산부인과': 'bg-purple-500',
  '정신과': 'bg-indigo-500',
  '피부과': 'bg-orange-500',
  '이비인후과': 'bg-teal-500',
  '안과': 'bg-cyan-500',
  '영상의학과': 'bg-gray-500',
  '응급의학과': 'bg-rose-500',
  '재활의학과': 'bg-lime-500',
  '가정의학과': 'bg-green-500',
  '공중보건': 'bg-amber-500',
  '의료법규': 'bg-slate-500',
};

// 난이도별 라벨
export const difficultyLabels: Record<Difficulty, string> = {
  easy: '쉬움',
  medium: '보통',
  hard: '어려움',
};

// 난이도별 색상
export const difficultyColors: Record<Difficulty, string> = {
  easy: 'text-green-400',
  medium: 'text-yellow-400',
  hard: 'text-red-400',
};

import { useState, useCallback, useMemo } from 'react';
import type { Question, QuizMode, QuizFilter, QuizSession, QuizResult, Subject } from '../types';
import questions from '../data/questions.json';

const allQuestions = questions as Question[];

// Fisher-Yates 셔플
function shuffle<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export function useQuiz(wrongAnswerIds?: string[]) {
  const [session, setSession] = useState<QuizSession | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);

  // 현재 문제
  const currentQuestion = useMemo(() => {
    if (!session) return null;
    const questionId = session.questionIds[currentIndex];
    return allQuestions.find(q => q.id === questionId) || null;
  }, [session, currentIndex]);

  // 문제 필터링
  const filterQuestions = useCallback((filter?: QuizFilter) => {
    let filtered = [...allQuestions];

    if (filter?.subjects && filter.subjects.length > 0) {
      filtered = filtered.filter(q => filter.subjects!.includes(q.subject));
    }

    if (filter?.difficulty) {
      filtered = filtered.filter(q => q.difficulty === filter.difficulty);
    }

    if (filter?.wrongOnly && wrongAnswerIds) {
      filtered = filtered.filter(q => wrongAnswerIds.includes(q.id));
    }

    return filtered;
  }, [wrongAnswerIds]);

  // 세션 시작
  const startQuiz = useCallback((mode: QuizMode, count: number = 10, filter?: QuizFilter) => {
    const filtered = filterQuestions(filter);
    const shuffled = shuffle(filtered);
    const selected = shuffled.slice(0, Math.min(count, shuffled.length));

    const newSession: QuizSession = {
      id: Date.now().toString(),
      mode,
      questionIds: selected.map(q => q.id),
      userAnswers: new Array(selected.length).fill(null),
      startTime: Date.now(),
      filter,
    };

    setSession(newSession);
    setCurrentIndex(0);
    setShowResult(false);
    setIsAnswered(false);
  }, [filterQuestions]);

  // 답 선택
  const selectAnswer = useCallback((answerIndex: number) => {
    if (!session || isAnswered) return;

    const newAnswers = [...session.userAnswers];
    newAnswers[currentIndex] = answerIndex;

    setSession({ ...session, userAnswers: newAnswers });
    setIsAnswered(true);
  }, [session, currentIndex, isAnswered]);

  // 다음 문제
  const nextQuestion = useCallback(() => {
    if (!session) return;

    if (currentIndex < session.questionIds.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setIsAnswered(session.userAnswers[currentIndex + 1] !== null);
    } else {
      // 마지막 문제 → 결과 화면
      setShowResult(true);
    }
  }, [session, currentIndex]);

  // 이전 문제
  const prevQuestion = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex(prev => prev - 1);
      if (session) {
        setIsAnswered(session.userAnswers[currentIndex - 1] !== null);
      }
    }
  }, [session, currentIndex]);

  // 특정 문제로 이동
  const goToQuestion = useCallback((index: number) => {
    if (!session || index < 0 || index >= session.questionIds.length) return;
    setCurrentIndex(index);
    setIsAnswered(session.userAnswers[index] !== null);
  }, [session]);

  // 결과 생성
  const getResult = useCallback((): QuizResult | null => {
    if (!session) return null;

    const correctAnswers: boolean[] = [];
    const subjectBreakdown: Record<Subject, { correct: number; total: number }> = {} as any;

    session.questionIds.forEach((qId, idx) => {
      const question = allQuestions.find(q => q.id === qId);
      if (!question) return;

      const userAnswer = session.userAnswers[idx];
      const isCorrect = userAnswer === question.answer;
      correctAnswers.push(isCorrect);

      if (!subjectBreakdown[question.subject]) {
        subjectBreakdown[question.subject] = { correct: 0, total: 0 };
      }
      subjectBreakdown[question.subject].total++;
      if (isCorrect) {
        subjectBreakdown[question.subject].correct++;
      }
    });

    const score = Math.round((correctAnswers.filter(Boolean).length / correctAnswers.length) * 100);

    return {
      sessionId: session.id,
      date: new Date().toISOString(),
      mode: session.mode,
      questionIds: session.questionIds,
      userAnswers: session.userAnswers.map(a => a ?? -1),
      correctAnswers,
      score,
      totalQuestions: session.questionIds.length,
      timeSpent: Math.round((Date.now() - session.startTime) / 1000),
      subjectBreakdown,
    };
  }, [session]);

  // 세션 종료
  const endQuiz = useCallback(() => {
    setSession(prev => prev ? { ...prev, endTime: Date.now() } : null);
    setShowResult(true);
  }, []);

  // 세션 리셋
  const resetQuiz = useCallback(() => {
    setSession(null);
    setCurrentIndex(0);
    setShowResult(false);
    setIsAnswered(false);
  }, []);

  // 진행률
  const progress = useMemo(() => {
    if (!session) return 0;
    return ((currentIndex + 1) / session.questionIds.length) * 100;
  }, [session, currentIndex]);

  // 답변 완료 여부
  const allAnswered = useMemo(() => {
    if (!session) return false;
    return session.userAnswers.every(a => a !== null);
  }, [session]);

  return {
    session,
    currentQuestion,
    currentIndex,
    showResult,
    isAnswered,
    progress,
    allAnswered,
    startQuiz,
    selectAnswer,
    nextQuestion,
    prevQuestion,
    goToQuestion,
    getResult,
    endQuiz,
    resetQuiz,
    totalQuestions: session?.questionIds.length || 0,
  };
}

// 문제 가져오기 유틸
export function getQuestionById(id: string): Question | undefined {
  return allQuestions.find(q => q.id === id);
}

export function getAllQuestions(): Question[] {
  return allQuestions;
}

export function getQuestionsBySubject(subject: Subject): Question[] {
  return allQuestions.filter(q => q.subject === subject);
}

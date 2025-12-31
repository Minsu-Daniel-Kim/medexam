import { useState, useEffect, useCallback } from 'react';
import type { UserData, WrongAnswer, QuizResult, DailyStats, Subject } from '../types';
import { initialUserData } from '../types';

const STORAGE_KEY = 'medexam_user_data';

export function useStorage() {
  const [userData, setUserData] = useState<UserData>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        return { ...initialUserData, ...JSON.parse(stored) };
      }
    } catch (e) {
      console.error('Failed to parse stored data:', e);
    }
    return initialUserData;
  });

  // localStorage에 저장
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(userData));
    } catch (e) {
      console.error('Failed to save data:', e);
    }
  }, [userData]);

  // 퀴즈 결과 저장
  const saveQuizResult = useCallback((result: QuizResult) => {
    setUserData(prev => ({
      ...prev,
      history: [...prev.history, result],
    }));
  }, []);

  // 오답 추가/업데이트
  const addWrongAnswer = useCallback((questionId: string) => {
    setUserData(prev => {
      const existing = prev.wrongAnswers.find(w => w.questionId === questionId);
      const today = new Date().toISOString().split('T')[0];

      if (existing) {
        return {
          ...prev,
          wrongAnswers: prev.wrongAnswers.map(w =>
            w.questionId === questionId
              ? { ...w, wrongCount: w.wrongCount + 1, lastWrong: today, reviewed: false }
              : w
          ),
        };
      } else {
        const newWrong: WrongAnswer = {
          questionId,
          wrongCount: 1,
          lastWrong: today,
          reviewed: false,
        };
        return {
          ...prev,
          wrongAnswers: [...prev.wrongAnswers, newWrong],
        };
      }
    });
  }, []);

  // 오답 복습 완료
  const markReviewed = useCallback((questionId: string) => {
    setUserData(prev => ({
      ...prev,
      wrongAnswers: prev.wrongAnswers.map(w =>
        w.questionId === questionId ? { ...w, reviewed: true } : w
      ),
    }));
  }, []);

  // 오답 제거 (정답 맞췄을 때)
  const removeWrongAnswer = useCallback((questionId: string) => {
    setUserData(prev => ({
      ...prev,
      wrongAnswers: prev.wrongAnswers.filter(w => w.questionId !== questionId),
    }));
  }, []);

  // 북마크 토글
  const toggleBookmark = useCallback((questionId: string) => {
    setUserData(prev => {
      const isBookmarked = prev.bookmarks.includes(questionId);
      return {
        ...prev,
        bookmarks: isBookmarked
          ? prev.bookmarks.filter(id => id !== questionId)
          : [...prev.bookmarks, questionId],
      };
    });
  }, []);

  // 메모 저장
  const saveNote = useCallback((questionId: string, note: string) => {
    setUserData(prev => ({
      ...prev,
      notes: { ...prev.notes, [questionId]: note },
    }));
  }, []);

  // 메모 삭제
  const deleteNote = useCallback((questionId: string) => {
    setUserData(prev => {
      const { [questionId]: _, ...rest } = prev.notes;
      return { ...prev, notes: rest };
    });
  }, []);

  // 일별 통계 업데이트
  const updateDailyStats = useCallback((result: QuizResult) => {
    setUserData(prev => {
      const today = new Date().toISOString().split('T')[0];
      const existingIndex = prev.dailyStats.findIndex(s => s.date === today);

      const correctCount = result.correctAnswers.filter(Boolean).length;

      if (existingIndex >= 0) {
        const existing = prev.dailyStats[existingIndex];
        const updatedStats: DailyStats = {
          ...existing,
          totalQuestions: existing.totalQuestions + result.totalQuestions,
          correctCount: existing.correctCount + correctCount,
          subjects: { ...existing.subjects },
        };

        // 과목별 업데이트
        Object.entries(result.subjectBreakdown).forEach(([subject, data]) => {
          const sub = subject as Subject;
          if (updatedStats.subjects[sub]) {
            updatedStats.subjects[sub].correct += data.correct;
            updatedStats.subjects[sub].total += data.total;
          } else {
            updatedStats.subjects[sub] = { ...data };
          }
        });

        const newDailyStats = [...prev.dailyStats];
        newDailyStats[existingIndex] = updatedStats;
        return { ...prev, dailyStats: newDailyStats };
      } else {
        const newStats: DailyStats = {
          date: today,
          totalQuestions: result.totalQuestions,
          correctCount,
          subjects: result.subjectBreakdown as Record<Subject, { correct: number; total: number }>,
        };
        return { ...prev, dailyStats: [...prev.dailyStats, newStats] };
      }
    });
  }, []);

  // 설정 업데이트
  const updateSettings = useCallback((settings: Partial<UserData['settings']>) => {
    setUserData(prev => ({
      ...prev,
      settings: { ...prev.settings, ...settings },
    }));
  }, []);

  // 스트릭 계산
  const getStreak = useCallback(() => {
    const dates = userData.dailyStats.map(s => s.date).sort().reverse();
    if (dates.length === 0) return 0;

    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    // 오늘 또는 어제 학습 기록이 없으면 스트릭 0
    if (!dates.includes(today) && !dates.includes(yesterday)) {
      return 0;
    }

    let streak = 0;
    let checkDate = new Date(dates[0]);

    for (const date of dates) {
      const d = new Date(date);
      const diff = Math.round((checkDate.getTime() - d.getTime()) / 86400000);

      if (diff <= 1) {
        streak++;
        checkDate = d;
      } else {
        break;
      }
    }

    return streak;
  }, [userData.dailyStats]);

  // 오늘 통계
  const getTodayStats = useCallback(() => {
    const today = new Date().toISOString().split('T')[0];
    return userData.dailyStats.find(s => s.date === today) || null;
  }, [userData.dailyStats]);

  // 과목별 전체 통계
  const getSubjectStats = useCallback(() => {
    const stats: Record<Subject, { correct: number; total: number }> = {} as any;

    userData.history.forEach(result => {
      Object.entries(result.subjectBreakdown).forEach(([subject, data]) => {
        const sub = subject as Subject;
        if (stats[sub]) {
          stats[sub].correct += data.correct;
          stats[sub].total += data.total;
        } else {
          stats[sub] = { ...data };
        }
      });
    });

    return stats;
  }, [userData.history]);

  // 미복습 오답 수
  const getUnreviewedCount = useCallback(() => {
    return userData.wrongAnswers.filter(w => !w.reviewed).length;
  }, [userData.wrongAnswers]);

  return {
    userData,
    saveQuizResult,
    addWrongAnswer,
    markReviewed,
    removeWrongAnswer,
    toggleBookmark,
    saveNote,
    deleteNote,
    updateDailyStats,
    updateSettings,
    getStreak,
    getTodayStats,
    getSubjectStats,
    getUnreviewedCount,
  };
}

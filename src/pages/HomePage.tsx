import { useNavigate } from 'react-router-dom';
import { Flame, BookOpen, BarChart3, Settings, Target } from 'lucide-react';
import { Button, Card, SubjectBar } from '../components/common';
import { useStorage } from '../hooks/useStorage';
import type { Subject } from '../types';

export function HomePage() {
  const navigate = useNavigate();
  const { getStreak, getTodayStats, getSubjectStats, getUnreviewedCount } = useStorage();

  const streak = getStreak();
  const todayStats = getTodayStats();
  const subjectStats = getSubjectStats();
  const unreviewedCount = getUnreviewedCount();

  // 약점 과목 (정답률 낮은 순)
  const weakSubjects = Object.entries(subjectStats)
    .filter(([_, stats]) => stats.total >= 3) // 최소 3문제 이상 푼 과목
    .map(([subject, stats]) => ({
      subject: subject as Subject,
      percentage: Math.round((stats.correct / stats.total) * 100),
    }))
    .sort((a, b) => a.percentage - b.percentage)
    .slice(0, 3);

  const todayQuestions = todayStats?.totalQuestions || 0;
  const todayCorrect = todayStats?.correctCount || 0;
  const todayPercentage = todayQuestions > 0 ? Math.round((todayCorrect / todayQuestions) * 100) : 0;

  return (
    <div className="min-h-screen pb-32">
      {/* Header */}
      <header className="sticky top-0 z-10 glass border-b border-dark-border">
        <div className="max-w-lg mx-auto px-4 py-4 flex items-center justify-between">
          <h1 className="text-xl font-bold">MedExam</h1>
          <button
            onClick={() => navigate('/stats')}
            className="p-2 rounded-lg hover:bg-dark-card transition-colors"
          >
            <Settings size={20} className="text-gray-400" />
          </button>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 space-y-4">
        {/* 스트릭 & 오늘 통계 */}
        <Card>
          <div className="flex items-center gap-2 mb-4">
            <Flame className={streak > 0 ? 'text-orange-500' : 'text-gray-500'} size={24} />
            <span className="text-lg font-bold">
              {streak > 0 ? `${streak}일 연속 학습 중!` : '오늘 첫 학습을 시작하세요'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-4 bg-dark-bg rounded-xl">
              <p className="text-3xl font-black text-white">{todayQuestions}</p>
              <p className="text-sm text-gray-400 mt-1">오늘 푼 문제</p>
            </div>
            <div className="text-center p-4 bg-dark-bg rounded-xl">
              <p className={`text-3xl font-black ${todayPercentage >= 70 ? 'text-accent-success' : todayPercentage >= 50 ? 'text-accent-warning' : 'text-gray-400'}`}>
                {todayQuestions > 0 ? `${todayPercentage}%` : '-'}
              </p>
              <p className="text-sm text-gray-400 mt-1">정답률</p>
            </div>
          </div>
        </Card>

        {/* 약점 과목 */}
        {weakSubjects.length > 0 && (
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <BarChart3 className="text-accent-primary" size={20} />
              <span className="font-bold">과목별 약점</span>
            </div>

            <div className="space-y-3">
              {weakSubjects.map(({ subject, percentage }) => (
                <SubjectBar
                  key={subject}
                  label={subject}
                  value={percentage}
                  max={100}
                />
              ))}
            </div>

            {weakSubjects.length === 0 && (
              <p className="text-gray-500 text-sm">
                더 많은 문제를 풀면 약점 과목이 표시됩니다
              </p>
            )}
          </Card>
        )}

        {/* 오답노트 */}
        <Card hover onClick={() => navigate('/wrong-notes')}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BookOpen className="text-accent-error" size={20} />
              <span className="font-bold">오답노트</span>
            </div>
            {unreviewedCount > 0 ? (
              <span className="text-accent-error font-medium">
                미복습 {unreviewedCount}문제 →
              </span>
            ) : (
              <span className="text-gray-500">→</span>
            )}
          </div>
        </Card>

        {/* 학습 통계 */}
        <Card hover onClick={() => navigate('/stats')}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BarChart3 className="text-accent-primary" size={20} />
              <span className="font-bold">학습 통계</span>
            </div>
            <span className="text-gray-500">→</span>
          </div>
        </Card>
      </main>

      {/* 하단 CTA */}
      <div className="fixed bottom-0 left-0 right-0 p-4 glass border-t border-dark-border">
        <div className="max-w-lg mx-auto">
          <Button
            fullWidth
            size="lg"
            onClick={() => navigate('/quiz')}
            className="flex items-center justify-center gap-2"
          >
            <Target size={20} />
            10문제 풀기 시작
          </Button>
        </div>
      </div>
    </div>
  );
}

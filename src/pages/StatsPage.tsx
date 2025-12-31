import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Flame, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';
import { Card, SubjectBar } from '../components/common';
import { useStorage } from '../hooks/useStorage';
import type { Subject } from '../types';
import { subjectColors, difficultyLabels } from '../types';

export function StatsPage() {
  const navigate = useNavigate();
  const { userData, getStreak, getSubjectStats } = useStorage();

  const streak = getStreak();
  const subjectStats = getSubjectStats();

  // 전체 통계
  const totalStats = useMemo(() => {
    let total = 0;
    let correct = 0;
    userData.history.forEach(result => {
      total += result.totalQuestions;
      correct += result.correctAnswers.filter(Boolean).length;
    });
    return { total, correct, percentage: total > 0 ? Math.round((correct / total) * 100) : 0 };
  }, [userData.history]);

  // 이번 주 학습량 (히트맵용)
  const weeklyStats = useMemo(() => {
    const today = new Date();
    const dayOfWeek = today.getDay();
    const monday = new Date(today);
    monday.setDate(today.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
    monday.setHours(0, 0, 0, 0);

    const days: { date: string; label: string; count: number }[] = [];
    const dayLabels = ['월', '화', '수', '목', '금', '토', '일'];

    for (let i = 0; i < 7; i++) {
      const date = new Date(monday);
      date.setDate(monday.getDate() + i);
      const dateStr = date.toISOString().split('T')[0];
      const stats = userData.dailyStats.find(s => s.date === dateStr);

      days.push({
        date: dateStr,
        label: dayLabels[i],
        count: stats?.totalQuestions || 0,
      });
    }

    return days;
  }, [userData.dailyStats]);

  // 과목별 정렬 (정답률 오름차순)
  const sortedSubjects = useMemo(() => {
    return Object.entries(subjectStats)
      .filter(([_, stats]) => stats.total > 0)
      .map(([subject, stats]) => ({
        subject: subject as Subject,
        ...stats,
        percentage: Math.round((stats.correct / stats.total) * 100),
      }))
      .sort((a, b) => a.percentage - b.percentage);
  }, [subjectStats]);

  // 최근 7일간 트렌드 계산
  const getTrend = (subject: Subject) => {
    const last7Days = userData.dailyStats.slice(-7);
    if (last7Days.length < 2) return 0;

    const recent = last7Days.slice(-3);
    const previous = last7Days.slice(0, -3);

    const recentAvg = recent.reduce((sum, day) => {
      const s = day.subjects[subject];
      if (s && s.total > 0) return sum + (s.correct / s.total);
      return sum;
    }, 0) / Math.max(recent.length, 1);

    const prevAvg = previous.reduce((sum, day) => {
      const s = day.subjects[subject];
      if (s && s.total > 0) return sum + (s.correct / s.total);
      return sum;
    }, 0) / Math.max(previous.length, 1);

    return Math.round((recentAvg - prevAvg) * 100);
  };

  const maxDailyCount = Math.max(...weeklyStats.map(d => d.count), 1);

  return (
    <div className="min-h-screen pb-8">
      {/* Header */}
      <header className="sticky top-0 z-10 glass border-b border-dark-border">
        <div className="max-w-lg mx-auto px-4 py-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={20} />
            <span className="font-bold">학습 통계</span>
          </button>
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-6 space-y-4">
        {/* 스트릭 & 전체 통계 */}
        <Card>
          <div className="flex items-center gap-3 mb-4">
            <Flame className={streak > 0 ? 'text-orange-500' : 'text-gray-500'} size={28} />
            <div>
              <p className="text-2xl font-black">
                {streak > 0 ? `${streak}일 연속 학습!` : '오늘부터 시작하세요'}
              </p>
              <p className="text-sm text-gray-400">
                총 {totalStats.total}문제 풀이
              </p>
            </div>
          </div>

          {totalStats.total > 0 && (
            <div className="flex gap-4 mt-4 pt-4 border-t border-dark-border">
              <div className="flex-1 text-center">
                <p className="text-3xl font-black text-accent-success">{totalStats.correct}</p>
                <p className="text-xs text-gray-400">정답</p>
              </div>
              <div className="flex-1 text-center">
                <p className="text-3xl font-black text-accent-error">{totalStats.total - totalStats.correct}</p>
                <p className="text-xs text-gray-400">오답</p>
              </div>
              <div className="flex-1 text-center">
                <p className={`text-3xl font-black ${
                  totalStats.percentage >= 70 ? 'text-accent-success' :
                  totalStats.percentage >= 50 ? 'text-accent-warning' : 'text-accent-error'
                }`}>
                  {totalStats.percentage}%
                </p>
                <p className="text-xs text-gray-400">정답률</p>
              </div>
            </div>
          )}
        </Card>

        {/* 이번 주 학습량 */}
        <Card>
          <h3 className="font-bold mb-4">이번 주 학습량</h3>
          <div className="grid grid-cols-7 gap-2">
            {weeklyStats.map(day => {
              const intensity = day.count / maxDailyCount;
              const bgColor = day.count === 0
                ? 'bg-dark-border'
                : intensity > 0.7
                  ? 'bg-accent-success'
                  : intensity > 0.3
                    ? 'bg-accent-success/60'
                    : 'bg-accent-success/30';

              return (
                <div key={day.date} className="text-center">
                  <div
                    className={`w-full aspect-square rounded-lg ${bgColor} flex items-center justify-center`}
                  >
                    {day.count > 0 && (
                      <span className="text-xs font-bold">{day.count}</span>
                    )}
                  </div>
                  <span className="text-xs text-gray-500 mt-1">{day.label}</span>
                </div>
              );
            })}
          </div>
        </Card>

        {/* 과목별 정답률 */}
        {sortedSubjects.length > 0 && (
          <Card>
            <h3 className="font-bold mb-4">과목별 정답률</h3>
            <div className="space-y-4">
              {sortedSubjects.map(({ subject, correct, total, percentage }) => {
                const trend = getTrend(subject);
                const isWeak = percentage < 50;

                return (
                  <div key={subject} className="flex items-center gap-3">
                    <span className={`w-3 h-3 rounded-full ${subjectColors[subject]}`} />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm flex items-center gap-1">
                          {subject}
                          {isWeak && <AlertTriangle className="text-accent-warning" size={14} />}
                        </span>
                        <span className="text-sm text-gray-400">
                          {correct}/{total}
                        </span>
                      </div>
                      <SubjectBar
                        label=""
                        value={percentage}
                        max={100}
                        showPercentage={false}
                      />
                    </div>
                    <div className="w-14 text-right">
                      <span className={`text-sm font-bold ${
                        percentage >= 70 ? 'text-accent-success' :
                        percentage >= 50 ? 'text-accent-warning' : 'text-accent-error'
                      }`}>
                        {percentage}%
                      </span>
                      {trend !== 0 && (
                        <div className="flex items-center justify-end gap-0.5 text-xs">
                          {trend > 0 ? (
                            <>
                              <TrendingUp className="text-accent-success" size={12} />
                              <span className="text-accent-success">+{trend}</span>
                            </>
                          ) : (
                            <>
                              <TrendingDown className="text-accent-error" size={12} />
                              <span className="text-accent-error">{trend}</span>
                            </>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {sortedSubjects.length === 0 && (
              <p className="text-gray-500 text-sm text-center py-4">
                문제를 더 풀면 과목별 통계가 표시됩니다
              </p>
            )}
          </Card>
        )}

        {/* 난이도별 정답률 */}
        {totalStats.total > 0 && (
          <Card>
            <h3 className="font-bold mb-4">난이도별 정답률</h3>
            <div className="space-y-3">
              {(['easy', 'medium', 'hard'] as const).map(difficulty => {
                // TODO: 실제 난이도별 통계 구현 (현재는 mock 데이터)
                const mockPercentages = { easy: 85, medium: 68, hard: 45 };
                const percentage = mockPercentages[difficulty];

                return (
                  <div key={difficulty} className="flex items-center gap-3">
                    <span className={`text-sm w-12 ${
                      difficulty === 'easy' ? 'text-green-400' :
                      difficulty === 'medium' ? 'text-yellow-400' : 'text-red-400'
                    }`}>
                      {difficultyLabels[difficulty]}
                    </span>
                    <SubjectBar
                      label=""
                      value={percentage}
                      max={100}
                    />
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {/* 처음 방문 시 */}
        {totalStats.total === 0 && (
          <Card className="text-center py-12">
            <p className="text-gray-400 mb-2">아직 학습 기록이 없습니다</p>
            <p className="text-sm text-gray-500">문제를 풀면 통계가 표시됩니다</p>
          </Card>
        )}
      </main>
    </div>
  );
}

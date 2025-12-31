import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, RotateCcw, Clock, XCircle } from 'lucide-react';
import { Button, Card, SubjectBar } from '../components/common';
import { useStorage } from '../hooks/useStorage';
import type { QuizResult, Subject } from '../types';
import { subjectColors } from '../types';
import { getQuestionById } from '../hooks/useQuiz';

export function ResultPage() {
  const navigate = useNavigate();
  const { saveQuizResult, updateDailyStats } = useStorage();
  const [result, setResult] = useState<QuizResult | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem('quizResult');
    if (stored) {
      const parsed = JSON.parse(stored) as QuizResult;
      setResult(parsed);

      // 결과 저장 (한 번만)
      if (!saved) {
        saveQuizResult(parsed);
        updateDailyStats(parsed);
        setSaved(true);
      }
    } else {
      navigate('/');
    }
  }, []);

  if (!result) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400">결과를 불러오는 중...</p>
      </div>
    );
  }

  const correctCount = result.correctAnswers.filter(Boolean).length;
  const wrongQuestions = result.questionIds
    .map((qId, idx) => ({ qId, idx, correct: result.correctAnswers[idx] }))
    .filter(q => !q.correct);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}분 ${s}초`;
  };

  const getScoreColor = () => {
    if (result.score >= 80) return 'text-accent-success';
    if (result.score >= 60) return 'text-accent-warning';
    return 'text-accent-error';
  };

  return (
    <div className="min-h-screen pb-32">
      <main className="max-w-lg mx-auto px-4 py-8">
        {/* 점수 */}
        <Card className="text-center mb-6">
          <p className={`text-6xl font-black ${getScoreColor()}`}>
            {correctCount} / {result.totalQuestions}
          </p>
          <p className={`text-3xl font-bold mt-2 ${getScoreColor()}`}>
            {result.score}점
          </p>

          <div className="flex items-center justify-center gap-2 mt-4 text-gray-400">
            <Clock size={16} />
            <span>소요 시간: {formatTime(result.timeSpent)}</span>
          </div>
        </Card>

        {/* 과목별 분석 */}
        <Card className="mb-6">
          <h3 className="font-bold mb-4">과목별 분석</h3>
          <div className="space-y-3">
            {Object.entries(result.subjectBreakdown).map(([subject, stats]) => (
              <div key={subject} className="flex items-center gap-3">
                <span className={`w-3 h-3 rounded-full ${subjectColors[subject as Subject]}`} />
                <SubjectBar
                  label={subject}
                  value={stats.correct}
                  max={stats.total}
                />
                <span className="text-sm text-gray-500 whitespace-nowrap">
                  {stats.correct}/{stats.total}
                </span>
              </div>
            ))}
          </div>
        </Card>

        {/* 오답 문제 */}
        {wrongQuestions.length > 0 && (
          <Card>
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <XCircle className="text-accent-error" size={20} />
              오답 문제
            </h3>
            <div className="space-y-3">
              {wrongQuestions.map(({ qId, idx }) => {
                const question = getQuestionById(qId);
                if (!question) return null;
                return (
                  <div
                    key={qId}
                    className="p-3 bg-dark-bg rounded-xl"
                  >
                    <div className="flex items-start gap-2">
                      <span className={`px-2 py-0.5 rounded text-xs ${subjectColors[question.subject]} text-white`}>
                        {question.subject}
                      </span>
                      <span className="text-sm text-gray-400">Q{idx + 1}</span>
                    </div>
                    <p className="text-sm mt-2 line-clamp-2">
                      {question.question}
                    </p>
                  </div>
                );
              })}
            </div>
          </Card>
        )}
      </main>

      {/* 하단 버튼 */}
      <div className="fixed bottom-0 left-0 right-0 p-4 glass border-t border-dark-border">
        <div className="max-w-lg mx-auto space-y-3">
          {wrongQuestions.length > 0 && (
            <Button
              variant="secondary"
              fullWidth
              onClick={() => navigate('/quiz?wrongOnly=true')}
              className="flex items-center justify-center gap-2"
            >
              <RotateCcw size={18} />
              오답 문제 다시 풀기
            </Button>
          )}
          <Button
            fullWidth
            onClick={() => navigate('/')}
            className="flex items-center justify-center gap-2"
          >
            <Home size={18} />
            홈으로
          </Button>
        </div>
      </div>
    </div>
  );
}

import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Clock, CheckCircle, XCircle, Bookmark, MessageSquare } from 'lucide-react';
import { Button, Card, ProgressBar, Modal } from '../components/common';
import { QuestionCard, OptionButton } from '../components/quiz';
import { useQuiz } from '../hooks/useQuiz';
import { useStorage } from '../hooks/useStorage';
import type { QuizMode, Subject } from '../types';

export function QuizPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const mode = (searchParams.get('mode') as QuizMode) || 'practice';
  const subjectFilter = searchParams.get('subject') as Subject | null;
  const wrongOnly = searchParams.get('wrongOnly') === 'true';

  const { userData, addWrongAnswer, removeWrongAnswer, toggleBookmark, saveNote } = useStorage();
  const wrongAnswerIds = userData.wrongAnswers.map(w => w.questionId);

  const {
    session,
    currentQuestion,
    currentIndex,
    isAnswered,
    progress,
    startQuiz,
    selectAnswer,
    nextQuestion,
    prevQuestion,
    getResult,
    totalQuestions,
  } = useQuiz(wrongAnswerIds);

  const [showModeSelect, setShowModeSelect] = useState(true);
  const [showExplanation, setShowExplanation] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [timer, setTimer] = useState(20 * 60); // 20분 (초)

  // 시험 모드 타이머
  useEffect(() => {
    if (mode === 'exam' && session && !showModeSelect && timer > 0) {
      const interval = setInterval(() => {
        setTimer(prev => {
          if (prev <= 1) {
            handleFinish();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [mode, session, showModeSelect, timer]);

  // 퀴즈 시작
  const handleStart = (selectedMode: QuizMode) => {
    const filter = {
      subjects: subjectFilter ? [subjectFilter] : undefined,
      wrongOnly,
    };
    startQuiz(selectedMode, 10, filter);
    setShowModeSelect(false);
    setTimer(20 * 60);
  };

  // 답 선택
  const handleSelectAnswer = (index: number) => {
    if (isAnswered) return;
    selectAnswer(index);

    if (mode === 'practice' && currentQuestion) {
      // 연습 모드: 즉시 결과 표시
      const isCorrect = index === currentQuestion.answer;
      if (!isCorrect) {
        addWrongAnswer(currentQuestion.id);
      } else {
        // 정답 맞추면 오답 목록에서 제거
        removeWrongAnswer(currentQuestion.id);
      }
      setShowExplanation(true);
    }
  };

  // 다음 문제
  const handleNext = () => {
    if (currentIndex === totalQuestions - 1) {
      handleFinish();
    } else {
      nextQuestion();
      setShowExplanation(false);
    }
  };

  // 퀴즈 종료
  const handleFinish = () => {
    const result = getResult();
    if (result) {
      // 시험 모드: 결과에서 오답 처리
      if (mode === 'exam') {
        result.questionIds.forEach((qId, idx) => {
          if (!result.correctAnswers[idx]) {
            addWrongAnswer(qId);
          } else {
            removeWrongAnswer(qId);
          }
        });
      }
      // 결과 저장 후 페이지 이동
      sessionStorage.setItem('quizResult', JSON.stringify(result));
      navigate('/result');
    }
  };

  // 북마크 토글
  const handleBookmark = () => {
    if (currentQuestion) {
      toggleBookmark(currentQuestion.id);
    }
  };

  // 메모 저장
  const handleSaveNote = () => {
    if (currentQuestion && noteText.trim()) {
      saveNote(currentQuestion.id, noteText);
      setShowNoteModal(false);
      setNoteText('');
    }
  };

  // 타이머 포맷
  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // 현재 답변
  const currentAnswer = session?.userAnswers[currentIndex] ?? null;
  const isCorrect = currentQuestion && currentAnswer === currentQuestion.answer;
  const isBookmarked = currentQuestion ? userData.bookmarks.includes(currentQuestion.id) : false;

  // 모드 선택 화면
  if (showModeSelect) {
    return (
      <div className="min-h-screen p-4">
        <header className="max-w-lg mx-auto py-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={20} />
            <span>모드 선택</span>
          </button>
        </header>

        <main className="max-w-lg mx-auto space-y-4 mt-8">
          <h2 className="text-xl font-bold text-center mb-6">어떤 방식으로 공부할까요?</h2>

          <Card hover onClick={() => handleStart('exam')} className="cursor-pointer">
            <div className="flex items-start gap-4">
              <Clock className="text-accent-warning mt-1" size={24} />
              <div>
                <h3 className="font-bold text-lg">시험 모드</h3>
                <ul className="text-sm text-gray-400 mt-2 space-y-1">
                  <li>• 20분 타이머</li>
                  <li>• 정답은 마지막에 확인</li>
                  <li>• 실전 연습에 추천</li>
                </ul>
              </div>
            </div>
          </Card>

          <Card hover onClick={() => handleStart('practice')} className="cursor-pointer">
            <div className="flex items-start gap-4">
              <CheckCircle className="text-accent-success mt-1" size={24} />
              <div>
                <h3 className="font-bold text-lg">연습 모드</h3>
                <ul className="text-sm text-gray-400 mt-2 space-y-1">
                  <li>• 시간 제한 없음</li>
                  <li>• 즉시 정답/해설 확인</li>
                  <li>• 학습에 추천</li>
                </ul>
              </div>
            </div>
          </Card>
        </main>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400">문제를 불러오는 중...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen pb-24">
      {/* Header */}
      <header className="sticky top-0 z-10 glass border-b border-dark-border">
        <div className="max-w-lg mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft size={20} />
            </button>
            <span className="text-sm text-gray-400">
              {currentIndex + 1}/{totalQuestions}
            </span>
            {mode === 'exam' && (
              <div className={`flex items-center gap-1 ${timer < 60 ? 'text-accent-error' : 'text-gray-400'}`}>
                <Clock size={16} />
                <span className="text-sm font-mono">{formatTime(timer)}</span>
              </div>
            )}
          </div>
          <ProgressBar progress={progress} size="sm" />
        </div>
      </header>

      {/* Question */}
      <main className="max-w-lg mx-auto px-4 py-6">
        <QuestionCard
          question={currentQuestion}
          questionNumber={currentIndex + 1}
        />

        {/* Options */}
        <div className="space-y-3 mt-6">
          {currentQuestion.options.map((option, idx) => (
            <OptionButton
              key={idx}
              index={idx}
              text={option}
              selected={currentAnswer === idx}
              showResult={mode === 'practice' && isAnswered}
              isAnswer={idx === currentQuestion.answer}
              correct={isCorrect ?? undefined}
              disabled={mode === 'practice' && isAnswered}
              onClick={() => handleSelectAnswer(idx)}
            />
          ))}
        </div>

        {/* 연습 모드: 해설 */}
        {mode === 'practice' && showExplanation && (
          <Card className="mt-6">
            <div className="flex items-center gap-2 mb-3">
              {isCorrect ? (
                <>
                  <CheckCircle className="text-accent-success" size={20} />
                  <span className="font-bold text-accent-success">정답!</span>
                </>
              ) : (
                <>
                  <XCircle className="text-accent-error" size={20} />
                  <span className="font-bold text-accent-error">오답</span>
                </>
              )}
            </div>
            <p className="text-sm text-gray-300 leading-relaxed">
              {currentQuestion.explanation}
            </p>

            {/* 북마크 & 메모 */}
            <div className="flex gap-2 mt-4 pt-4 border-t border-dark-border">
              <button
                onClick={handleBookmark}
                className={`flex items-center gap-1 px-3 py-2 rounded-lg text-sm transition-colors ${
                  isBookmarked
                    ? 'bg-accent-warning/20 text-accent-warning'
                    : 'bg-dark-bg text-gray-400 hover:text-white'
                }`}
              >
                <Bookmark size={16} />
                북마크
              </button>
              <button
                onClick={() => {
                  setNoteText(userData.notes[currentQuestion.id] || '');
                  setShowNoteModal(true);
                }}
                className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm bg-dark-bg text-gray-400 hover:text-white transition-colors"
              >
                <MessageSquare size={16} />
                메모
              </button>
            </div>
          </Card>
        )}
      </main>

      {/* Navigation */}
      <div className="fixed bottom-0 left-0 right-0 p-4 glass border-t border-dark-border">
        <div className="max-w-lg mx-auto flex gap-3">
          <Button
            variant="secondary"
            onClick={prevQuestion}
            disabled={currentIndex === 0}
            className="flex-1"
          >
            <ArrowLeft size={20} />
          </Button>

          {mode === 'practice' && isAnswered ? (
            <Button onClick={handleNext} className="flex-[3]">
              {currentIndex === totalQuestions - 1 ? '결과 보기' : '다음 문제'}
              <ArrowRight size={20} className="ml-2" />
            </Button>
          ) : mode === 'exam' ? (
            currentIndex === totalQuestions - 1 ? (
              <Button onClick={handleFinish} className="flex-[3]">
                제출하기
              </Button>
            ) : (
              <Button onClick={handleNext} disabled={currentAnswer === null} className="flex-[3]">
                다음 문제
                <ArrowRight size={20} className="ml-2" />
              </Button>
            )
          ) : (
            <Button disabled className="flex-[3] opacity-50">
              답을 선택하세요
            </Button>
          )}
        </div>
      </div>

      {/* 메모 모달 */}
      <Modal
        isOpen={showNoteModal}
        onClose={() => setShowNoteModal(false)}
        title="메모 추가"
      >
        <textarea
          value={noteText}
          onChange={(e) => setNoteText(e.target.value)}
          placeholder="이 문제에 대한 메모를 작성하세요..."
          className="w-full h-32 p-3 bg-dark-bg border border-dark-border rounded-xl text-white placeholder-gray-500 resize-none focus:outline-none focus:border-accent-primary"
        />
        <div className="flex gap-3 mt-4">
          <Button variant="secondary" onClick={() => setShowNoteModal(false)} className="flex-1">
            취소
          </Button>
          <Button onClick={handleSaveNote} className="flex-1">
            저장
          </Button>
        </div>
      </Modal>
    </div>
  );
}

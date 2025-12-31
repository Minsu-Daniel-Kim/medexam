import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Bookmark, MessageSquare, Filter, Target } from 'lucide-react';
import { Button, Card, Modal } from '../components/common';
import { useStorage } from '../hooks/useStorage';
import { getQuestionById } from '../hooks/useQuiz';
import type { Subject } from '../types';
import { subjectColors } from '../types';

export function WrongNotePage() {
  const navigate = useNavigate();
  const { userData, toggleBookmark, saveNote, deleteNote } = useStorage();
  const [selectedSubject, setSelectedSubject] = useState<Subject | 'all'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<string | null>(null);
  const [noteText, setNoteText] = useState('');
  const [showNoteModal, setShowNoteModal] = useState(false);

  // 오답 목록 (최근순)
  const wrongAnswers = useMemo(() => {
    return [...userData.wrongAnswers]
      .sort((a, b) => new Date(b.lastWrong).getTime() - new Date(a.lastWrong).getTime())
      .map(wrong => ({
        ...wrong,
        question: getQuestionById(wrong.questionId),
      }))
      .filter(w => w.question !== undefined);
  }, [userData.wrongAnswers]);

  // 필터링된 목록
  const filteredWrongAnswers = useMemo(() => {
    if (selectedSubject === 'all') return wrongAnswers;
    return wrongAnswers.filter(w => w.question?.subject === selectedSubject);
  }, [wrongAnswers, selectedSubject]);

  // 과목 목록
  const subjects = useMemo(() => {
    const set = new Set<Subject>();
    wrongAnswers.forEach(w => {
      if (w.question) set.add(w.question.subject);
    });
    return Array.from(set);
  }, [wrongAnswers]);

  // 미복습 수
  const unreviewedCount = wrongAnswers.filter(w => !w.reviewed).length;

  // 날짜 포맷
  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    const today = new Date();
    const diff = Math.floor((today.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

    if (diff === 0) return '오늘';
    if (diff === 1) return '어제';
    if (diff < 7) return `${diff}일 전`;
    return `${Math.floor(diff / 7)}주 전`;
  };

  // 메모 열기
  const handleOpenNote = (questionId: string) => {
    setSelectedQuestion(questionId);
    setNoteText(userData.notes[questionId] || '');
    setShowNoteModal(true);
  };

  // 메모 저장
  const handleSaveNote = () => {
    if (selectedQuestion) {
      if (noteText.trim()) {
        saveNote(selectedQuestion, noteText);
      } else {
        deleteNote(selectedQuestion);
      }
      setShowNoteModal(false);
    }
  };

  return (
    <div className="min-h-screen pb-32">
      {/* Header */}
      <header className="sticky top-0 z-10 glass border-b border-dark-border">
        <div className="max-w-lg mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors"
            >
              <ArrowLeft size={20} />
              <span className="font-bold">오답노트</span>
            </button>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="p-2 rounded-lg hover:bg-dark-card transition-colors"
            >
              <Filter size={20} className="text-gray-400" />
            </button>
          </div>

          {/* 통계 */}
          <div className="flex gap-4 mt-3 text-sm">
            <span className="text-gray-400">
              전체 <span className="text-white font-bold">{wrongAnswers.length}</span>문제
            </span>
            <span className="text-gray-400">
              미복습 <span className="text-accent-error font-bold">{unreviewedCount}</span>문제
            </span>
          </div>

          {/* 필터 */}
          {showFilters && (
            <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-dark-border">
              <button
                onClick={() => setSelectedSubject('all')}
                className={`px-3 py-1 rounded-full text-sm transition-colors ${
                  selectedSubject === 'all'
                    ? 'bg-accent-primary text-white'
                    : 'bg-dark-card text-gray-400'
                }`}
              >
                전체
              </button>
              {subjects.map(subject => (
                <button
                  key={subject}
                  onClick={() => setSelectedSubject(subject)}
                  className={`px-3 py-1 rounded-full text-sm transition-colors ${
                    selectedSubject === subject
                      ? 'bg-accent-primary text-white'
                      : 'bg-dark-card text-gray-400'
                  }`}
                >
                  {subject}
                </button>
              ))}
            </div>
          )}
        </div>
      </header>

      <main className="max-w-lg mx-auto px-4 py-4 space-y-3">
        {filteredWrongAnswers.length === 0 ? (
          <Card className="text-center py-12">
            <p className="text-gray-400">아직 오답이 없습니다</p>
            <p className="text-sm text-gray-500 mt-2">문제를 풀면 틀린 문제가 자동으로 저장됩니다</p>
          </Card>
        ) : (
          filteredWrongAnswers.map(({ questionId, question, wrongCount, lastWrong, reviewed }) => {
            if (!question) return null;
            const isBookmarked = userData.bookmarks.includes(questionId);
            const hasNote = !!userData.notes[questionId];
            const isNew = lastWrong === new Date().toISOString().split('T')[0];

            return (
              <Card key={questionId} className="relative">
                {isNew && (
                  <span className="absolute top-3 right-3 px-2 py-0.5 bg-accent-primary rounded text-xs font-bold">
                    NEW
                  </span>
                )}

                <div className="flex items-start gap-2 mb-2">
                  <span className={`px-2 py-0.5 rounded text-xs ${subjectColors[question.subject]} text-white`}>
                    {question.subject}
                  </span>
                </div>

                <p className="text-sm line-clamp-2 mb-3">
                  {question.question}
                </p>

                <div className="flex items-center justify-between text-xs text-gray-500">
                  <div className="flex items-center gap-3">
                    <span>{wrongCount}회 오답</span>
                    <span>{formatDate(lastWrong)}</span>
                    {!reviewed && <span className="text-accent-error">미복습</span>}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => toggleBookmark(questionId)}
                      className={`p-1.5 rounded transition-colors ${
                        isBookmarked ? 'text-accent-warning' : 'text-gray-500 hover:text-white'
                      }`}
                    >
                      <Bookmark size={16} fill={isBookmarked ? 'currentColor' : 'none'} />
                    </button>
                    <button
                      onClick={() => handleOpenNote(questionId)}
                      className={`p-1.5 rounded transition-colors ${
                        hasNote ? 'text-accent-primary' : 'text-gray-500 hover:text-white'
                      }`}
                    >
                      <MessageSquare size={16} fill={hasNote ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })
        )}
      </main>

      {/* 하단 CTA */}
      {filteredWrongAnswers.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 glass border-t border-dark-border">
          <div className="max-w-lg mx-auto">
            <Button
              fullWidth
              size="lg"
              onClick={() => {
                const params = new URLSearchParams({ wrongOnly: 'true' });
                if (selectedSubject !== 'all') {
                  params.append('subject', selectedSubject);
                }
                navigate(`/quiz?${params.toString()}`);
              }}
              className="flex items-center justify-center gap-2"
            >
              <Target size={20} />
              오답노트 {Math.min(10, filteredWrongAnswers.length)}문제 풀기
            </Button>
          </div>
        </div>
      )}

      {/* 메모 모달 */}
      <Modal
        isOpen={showNoteModal}
        onClose={() => setShowNoteModal(false)}
        title="메모"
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

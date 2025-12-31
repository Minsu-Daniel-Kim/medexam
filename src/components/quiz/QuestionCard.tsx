import { useState } from 'react';
import type { Question } from '../../types';
import { subjectColors, difficultyLabels } from '../../types';
import { Modal } from '../common/Modal';
import { ZoomIn } from 'lucide-react';

interface QuestionCardProps {
  question: Question;
  questionNumber: number;
}

export function QuestionCard({ question, questionNumber }: QuestionCardProps) {
  const [showImageModal, setShowImageModal] = useState(false);

  return (
    <div className="mb-6">
      {/* 과목 태그 */}
      <div className="flex items-center gap-2 mb-3">
        <span className={`px-2 py-1 rounded text-xs font-medium ${subjectColors[question.subject]} text-white`}>
          {question.subject}
        </span>
        <span className="text-xs text-gray-500">
          Q{questionNumber}
        </span>
        <span className="text-xs text-gray-600">
          {difficultyLabels[question.difficulty]}
        </span>
      </div>

      {/* 문제 텍스트 */}
      <p className="text-lg leading-relaxed text-gray-100 whitespace-pre-line">
        {question.question}
      </p>

      {/* 이미지 (있는 경우) */}
      {question.image && (
        <div className="mt-4">
          <div
            className="relative group cursor-pointer rounded-xl overflow-hidden bg-dark-card border border-dark-border"
            onClick={() => setShowImageModal(true)}
          >
            <img
              src={question.image}
              alt="문제 이미지"
              className="w-full max-h-64 object-contain"
              onError={(e) => {
                // 이미지 로드 실패 시 플레이스홀더
                (e.target as HTMLImageElement).src = `https://placehold.co/400x300/1a1a1a/666?text=${encodeURIComponent(question.subject)}`;
              }}
            />
            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
              <ZoomIn className="text-white opacity-0 group-hover:opacity-100 transition-opacity" size={32} />
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-1 text-center">
            탭하여 확대
          </p>
        </div>
      )}

      {/* 이미지 확대 모달 */}
      <Modal
        isOpen={showImageModal}
        onClose={() => setShowImageModal(false)}
        size="lg"
      >
        <img
          src={question.image}
          alt="문제 이미지 확대"
          className="w-full h-auto"
          onError={(e) => {
            (e.target as HTMLImageElement).src = `https://placehold.co/800x600/1a1a1a/666?text=${encodeURIComponent(question.subject)}`;
          }}
        />
      </Modal>
    </div>
  );
}

import { Check, X } from 'lucide-react';

interface OptionButtonProps {
  index: number;
  text: string;
  selected: boolean;
  correct?: boolean;      // 정답 여부 (결과 표시용)
  showResult?: boolean;   // 결과 표시 모드
  isAnswer?: boolean;     // 이 옵션이 정답인지
  disabled?: boolean;
  onClick: () => void;
}

const numberLabels = ['①', '②', '③', '④', '⑤'];

export function OptionButton({
  index,
  text,
  selected,
  correct,
  showResult = false,
  isAnswer = false,
  disabled = false,
  onClick,
}: OptionButtonProps) {
  const getStyles = () => {
    if (showResult) {
      if (isAnswer) {
        return 'option-correct';
      }
      if (selected && !correct) {
        return 'option-wrong';
      }
      return 'bg-dark-card border-dark-border opacity-50';
    }

    if (selected) {
      return 'option-selected';
    }

    return 'option-default';
  };

  const getIcon = () => {
    if (!showResult) return null;

    if (isAnswer) {
      return <Check className="text-accent-success" size={20} />;
    }

    if (selected && !correct) {
      return <X className="text-accent-error" size={20} />;
    }

    return null;
  };

  return (
    <button
      className={`
        w-full p-4 rounded-xl border-2 text-left
        flex items-center gap-3
        transition-all duration-200
        ${getStyles()}
        ${disabled ? 'cursor-not-allowed' : 'cursor-pointer active:scale-[0.99]'}
      `}
      onClick={onClick}
      disabled={disabled}
    >
      <span className="text-lg font-medium text-gray-400">{numberLabels[index]}</span>
      <span className="flex-1">{text}</span>
      {getIcon()}
    </button>
  );
}

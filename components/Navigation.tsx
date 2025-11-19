import React from 'react';
import { ExamPart } from '../types';

interface Props {
  current: ExamPart;
  onNavigate: (part: ExamPart) => void;
}

const Navigation: React.FC<Props> = ({ current, onNavigate }) => {
  const items = [
    { id: ExamPart.HOME, icon: 'house', label: 'Start' },
    { id: ExamPart.A, icon: 'pen-nib', label: 'A: Dyktando' },
    { id: ExamPart.B, icon: 'headphones', label: 'B: Słuch' },
    { id: ExamPart.C, icon: 'book-open', label: 'C: Czytanie' },
    { id: ExamPart.D, icon: 'chats-circle', label: 'D: Mowa' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 pb-safe z-50">
      <div className="flex justify-around items-center h-16 max-w-3xl mx-auto">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => onNavigate(item.id)}
            className={`flex flex-col items-center justify-center w-full h-full space-y-1 ${
              current === item.id ? 'text-emerald-600' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            <i className={`ph ph-${item.icon} ${current === item.id ? 'text-2xl font-bold' : 'text-2xl'}`}></i>
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        ))}
      </div>
    </nav>
  );
};

export default Navigation;

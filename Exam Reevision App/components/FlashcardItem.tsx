
import React from 'react';
import { Flashcard } from '../types';

interface FlashcardItemProps {
  card: Flashcard;
  isFlipped: boolean;
  onFlip: () => void;
}

export const FlashcardItem: React.FC<FlashcardItemProps> = ({ card, isFlipped, onFlip }) => {
  return (
    <div 
      className="perspective-1000 w-full max-w-md h-80 cursor-pointer mx-auto group"
      onClick={onFlip}
    >
      <div className={`relative w-full h-full transition-transform duration-500 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
        
        {/* Front Side */}
        <div className="absolute inset-0 backface-hidden bg-white rounded-3xl shadow-xl border border-indigo-50 flex flex-col items-center justify-center p-8 text-center">
          <span className="text-indigo-500 font-bold uppercase tracking-wider text-xs mb-4">Question</span>
          <h2 className="text-2xl font-semibold text-gray-800 leading-tight">
            {card.question}
          </h2>
          <div className="mt-auto text-gray-400 text-sm italic group-hover:text-indigo-400 transition-colors">
            Tap to reveal answer
          </div>
        </div>

        {/* Back Side */}
        <div className="absolute inset-0 backface-hidden bg-indigo-600 rounded-3xl shadow-xl flex flex-col items-center justify-center p-8 text-center rotate-y-180">
          <span className="text-indigo-200 font-bold uppercase tracking-wider text-xs mb-4">Answer</span>
          <p className="text-xl font-medium text-white leading-relaxed">
            {card.answer}
          </p>
          <div className="mt-auto text-indigo-200 text-sm italic">
            Tap to see question
          </div>
        </div>

      </div>
    </div>
  );
};

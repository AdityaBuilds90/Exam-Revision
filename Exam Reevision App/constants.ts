
import { Deck } from './types';

export const DEFAULT_DECKS: Deck[] = [
  {
    id: 'default-1',
    title: 'General Knowledge',
    createdAt: Date.now(),
    cards: [
      { id: '1', question: 'What is the capital of France?', answer: 'Paris' },
      { id: '2', question: 'Which planet is known as the Red Planet?', answer: 'Mars' },
      { id: '3', question: 'What is the largest mammal in the world?', answer: 'Blue Whale' },
      { id: '4', question: 'In what year did the Titanic sink?', answer: '1912' }
    ]
  },
  {
    id: 'default-2',
    title: 'JavaScript Basics',
    createdAt: Date.now(),
    cards: [
      { id: '5', question: 'What does "DOM" stand for?', answer: 'Document Object Model' },
      { id: '6', question: 'Is JavaScript a compiled or interpreted language?', answer: 'Interpreted (though modern engines use JIT compilation)' },
      { id: '7', question: 'Which keyword is used to declare a constant variable?', answer: 'const' }
    ]
  }
];

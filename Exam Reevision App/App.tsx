
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Plus, ChevronLeft, ChevronRight, BrainCircuit, Trash2, LayoutGrid, BookOpen, ImageIcon, Upload, Loader2 } from 'lucide-react';
import { Deck, Flashcard } from './types';
import { DEFAULT_DECKS } from './constants';
import { FlashcardItem } from './components/FlashcardItem';
import { Button } from './components/Button';
import { generateDeckFromTopic, generateDeckFromImage } from './services/geminiService';

const App: React.FC = () => {
  const [decks, setDecks] = useState<Deck[]>(() => {
    const saved = localStorage.getItem('exam_revision_decks');
    return saved ? JSON.parse(saved) : DEFAULT_DECKS;
  });
  
  const [activeDeckId, setActiveDeckId] = useState<string | null>(null);
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [topicInput, setTopicInput] = useState('');
  const [generationMode, setGenerationMode] = useState<'text' | 'image'>('text');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Persist decks
  useEffect(() => {
    localStorage.setItem('exam_revision_decks', JSON.stringify(decks));
  }, [decks]);

  const activeDeck = decks.find(d => d.id === activeDeckId);

  const handleNext = useCallback(() => {
    if (activeDeck && currentCardIndex < activeDeck.cards.length - 1) {
      setIsFlipped(false);
      setTimeout(() => setCurrentCardIndex(prev => prev + 1), 150);
    }
  }, [activeDeck, currentCardIndex]);

  const handlePrev = useCallback(() => {
    if (activeDeck && currentCardIndex > 0) {
      setIsFlipped(false);
      setTimeout(() => setCurrentCardIndex(prev => prev - 1), 150);
    }
  }, [activeDeck, currentCardIndex]);

  const createAndSelectDeck = (title: string, cards: Flashcard[]) => {
    const newDeck: Deck = {
      id: `deck-${Date.now()}`,
      title,
      cards,
      createdAt: Date.now(),
    };
    setDecks(prev => [newDeck, ...prev]);
    setActiveDeckId(newDeck.id);
    setCurrentCardIndex(0);
    setIsFlipped(false);
  };

  const handleGenerateDeck = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topicInput.trim() || isGenerating) return;

    setIsGenerating(true);
    try {
      const newCards = await generateDeckFromTopic(topicInput);
      createAndSelectDeck(topicInput, newCards);
      setTopicInput('');
    } catch (error) {
      console.error("Generation failed", error);
      alert("Failed to generate deck. Please check your internet connection.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || isGenerating) return;

    setIsGenerating(true);
    try {
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onloadend = () => {
          const base64String = (reader.result as string).split(',')[1];
          resolve(base64String);
        };
      });
      reader.readAsDataURL(file);
      const base64Data = await base64Promise;

      const newCards = await generateDeckFromImage(base64Data, file.type);
      createAndSelectDeck(`Image Deck - ${file.name}`, newCards);
    } catch (error) {
      console.error("Vision generation failed", error);
      alert("Failed to process image. Make sure it contains readable text or concepts.");
    } finally {
      setIsGenerating(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const deleteDeck = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm('Delete this deck?')) {
      setDecks(prev => prev.filter(d => d.id !== id));
      if (activeDeckId === id) setActiveDeckId(null);
    }
  };

  const resetStudy = () => {
    setCurrentCardIndex(0);
    setIsFlipped(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 py-4 md:px-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div 
            className="flex items-center space-x-2 cursor-pointer"
            onClick={() => setActiveDeckId(null)}
          >
            <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-200">
              <BrainCircuit className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">Exam Revision</h1>
          </div>
          
          <div className="hidden md:flex items-center space-x-4">
            <Button variant="ghost" onClick={() => setActiveDeckId(null)}>My Decks</Button>
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-8 max-w-6xl mx-auto w-full">
        {!activeDeckId ? (
          /* Dashboard View */
          <div className="space-y-12">
            {/* Multi-mode Generator Hero */}
            <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-100 flex flex-col md:flex-row items-stretch gap-12 overflow-hidden relative">
              <div className="flex-1 space-y-6 z-10">
                <div className="inline-flex bg-slate-100 p-1 rounded-xl mb-2">
                  <button 
                    onClick={() => setGenerationMode('text')}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${generationMode === 'text' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}
                  >
                    Text Topic
                  </button>
                  <button 
                    onClick={() => setGenerationMode('image')}
                    className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${generationMode === 'image' ? 'bg-white shadow-sm text-indigo-600' : 'text-slate-500'}`}
                  >
                    From Image
                  </button>
                </div>

                <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">
                  Generate study cards <span className="text-indigo-600">in seconds.</span>
                </h2>
                
                {generationMode === 'text' ? (
                  <div className="space-y-4 animate-in fade-in slide-in-from-left-4 duration-300">
                    <p className="text-lg text-slate-500">
                      Enter a subject and our AI will create high-quality study cards for you.
                    </p>
                    <form onSubmit={handleGenerateDeck} className="flex gap-2">
                      <input 
                        type="text" 
                        placeholder="e.g. Cellular Biology, Civil Law..." 
                        className="flex-1 px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
                        value={topicInput}
                        onChange={(e) => setTopicInput(e.target.value)}
                      />
                      <Button type="submit" disabled={isGenerating}>
                        {isGenerating ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
                        {isGenerating ? 'Generating...' : 'Generate'}
                      </Button>
                    </form>
                  </div>
                ) : (
                  <div className="space-y-4 animate-in fade-in slide-in-from-left-4 duration-300">
                    <p className="text-lg text-slate-500">
                      Upload a photo of your notes or a textbook page to convert them into cards.
                    </p>
                    <div 
                      onClick={() => fileInputRef.current?.click()}
                      className="border-2 border-dashed border-slate-200 rounded-2xl p-8 flex flex-col items-center justify-center cursor-pointer hover:border-indigo-400 hover:bg-indigo-50 transition-all group"
                    >
                      <input 
                        type="file" 
                        ref={fileInputRef} 
                        className="hidden" 
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={isGenerating}
                      />
                      {isGenerating ? (
                        <div className="flex flex-col items-center">
                          <Loader2 className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
                          <p className="font-medium text-indigo-600">Analyzing Image...</p>
                        </div>
                      ) : (
                        <>
                          <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                            <Upload className="text-indigo-600 w-6 h-6" />
                          </div>
                          <p className="font-semibold text-slate-700">Click to upload image</p>
                          <p className="text-sm text-slate-400">Supports JPG, PNG, WEBP</p>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="hidden lg:flex w-72 bg-indigo-50 rounded-3xl items-center justify-center border-4 border-white shadow-xl overflow-hidden relative self-center aspect-square">
                <div className="absolute inset-0 opacity-10 flex flex-wrap gap-4 p-4 transform rotate-12">
                   {[...Array(24)].map((_, i) => <div key={i} className="w-10 h-14 bg-indigo-600 rounded-md shadow-sm" />)}
                </div>
                {generationMode === 'text' ? (
                   <BrainCircuit className="w-24 h-24 text-indigo-600 relative z-10 animate-pulse" />
                ) : (
                   <ImageIcon className="w-24 h-24 text-indigo-600 relative z-10 animate-bounce" />
                )}
              </div>
            </div>

            {/* Deck List */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                  <LayoutGrid className="w-6 h-6 text-indigo-600" />
                  Your Library
                </h3>
                <div className="text-slate-400 text-sm font-medium">{decks.length} Decks</div>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {decks.map(deck => (
                  <div 
                    key={deck.id}
                    className="bg-white p-6 rounded-2xl border border-slate-200 hover:border-indigo-300 hover:shadow-lg hover:-translate-y-1 transition-all cursor-pointer group flex flex-col justify-between h-48"
                    onClick={() => {
                      setActiveDeckId(deck.id);
                      resetStudy();
                    }}
                  >
                    <div>
                      <div className="flex justify-between items-start mb-3">
                        <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-all">
                          <BookOpen className="w-5 h-5" />
                        </div>
                        <button 
                          onClick={(e) => deleteDeck(deck.id, e)}
                          className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <h4 className="font-bold text-slate-800 text-lg mb-1 line-clamp-2">{deck.title}</h4>
                      <p className="text-slate-400 text-sm font-medium">{deck.cards.length} cards</p>
                    </div>
                    <div className="mt-4 flex items-center text-indigo-600 text-sm font-bold opacity-0 group-hover:opacity-100 translate-x-[-10px] group-hover:translate-x-0 transition-all">
                      Review Deck <ChevronRight className="w-4 h-4 ml-1" />
                    </div>
                  </div>
                ))}
                
                {/* Empty State Card */}
                {decks.length === 0 && (
                  <div className="col-span-full py-20 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200">
                    <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                      <LayoutGrid className="w-10 h-10 text-slate-200" />
                    </div>
                    <h4 className="text-xl font-bold text-slate-700 mb-2">Your library is empty</h4>
                    <p className="text-slate-500 max-w-sm mx-auto">Start by generating a deck using a topic or an image from your notes.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Study View */
          <div className="flex flex-col items-center space-y-8 animate-in fade-in duration-500">
            {/* Header Controls */}
            <div className="w-full flex items-center justify-between max-w-md">
              <Button variant="ghost" onClick={() => setActiveDeckId(null)} className="hover:bg-slate-200">
                <ChevronLeft className="w-4 h-4 mr-2" />
                Exit
              </Button>
              <div className="flex flex-col items-center">
                <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest truncate max-w-[150px]">{activeDeck.title}</h2>
                <div className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full mt-1">
                  Card {currentCardIndex + 1} of {activeDeck.cards.length}
                </div>
              </div>
              <div className="w-[80px]" /> {/* Spacer for balance */}
            </div>

            {/* Flashcard */}
            <FlashcardItem 
              card={activeDeck.cards[currentCardIndex]} 
              isFlipped={isFlipped}
              onFlip={() => setIsFlipped(!isFlipped)}
            />

            {/* Navigation Controls */}
            <div className="flex items-center space-x-4 w-full max-w-md">
              <Button 
                variant="secondary" 
                size="lg" 
                className="flex-1 py-5 rounded-2xl"
                onClick={handlePrev}
                disabled={currentCardIndex === 0}
              >
                <ChevronLeft className="w-6 h-6" />
              </Button>
              
              <Button 
                variant="primary" 
                size="lg" 
                className="flex-[2] py-5 rounded-2xl shadow-indigo-200"
                onClick={handleNext}
                disabled={currentCardIndex === activeDeck.cards.length - 1}
              >
                {currentCardIndex === activeDeck.cards.length - 1 ? 'Finish' : 'Next Card'}
                <ChevronRight className="w-6 h-6 ml-2" />
              </Button>
            </div>

            {/* Progress Bar */}
            <div className="w-full max-w-md space-y-2">
              <div className="flex justify-between text-xs font-bold text-slate-400 px-1">
                <span>Progress</span>
                <span>{Math.round(((currentCardIndex + 1) / activeDeck.cards.length) * 100)}%</span>
              </div>
              <div className="h-2.5 bg-slate-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-indigo-600 transition-all duration-500 ease-out shadow-[0_0_10px_rgba(79,70,229,0.3)]" 
                  style={{ width: `${((currentCardIndex + 1) / activeDeck.cards.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Tips Section */}
            <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 max-w-md flex gap-3 items-start mt-4">
              <div className="bg-white p-1.5 rounded-lg text-indigo-600 shadow-sm shrink-0">
                <BrainCircuit className="w-4 h-4" />
              </div>
              <p className="text-indigo-800 text-xs leading-relaxed">
                <span className="font-bold">Pro Tip:</span> Active recall is best practiced by trying to state the answer out loud before flipping the card.
              </p>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 text-center text-slate-400 text-xs">
        <p className="font-medium">&copy; {new Date().getFullYear()} Exam Revision. Built with AI for better grades.</p>
        <p className="mt-1">Works offline once loaded.</p>
      </footer>
    </div>
  );
};

export default App;

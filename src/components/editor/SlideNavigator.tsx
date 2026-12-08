import React, { useRef, useEffect } from 'react';
import { SlideItem } from '@/components/slides/SlideRenderer';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';

interface SlideNavigatorProps {
  slides: SlideItem[];
  currentIndex: number;
  onSelectSlide: (idx: number) => void;
  onOpenAddModal: () => void;
  onDeleteSlide?: (idx: number) => void;
  onMoveSlide?: (idx: number, direction: 'up' | 'down') => void;
}

export const SlideNavigator: React.FC<SlideNavigatorProps> = ({
  slides,
  currentIndex,
  onSelectSlide,
  onOpenAddModal,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const activeBtnRef = useRef<HTMLButtonElement>(null);

  // Auto-scroll active slide into view smoothly
  useEffect(() => {
    if (activeBtnRef.current) {
      activeBtnRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'center',
      });
    }
  }, [currentIndex]);

  const scrollByAmount = (offset: number) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: offset, behavior: 'smooth' });
    }
  };

  // Allow horizontal scroll with vertical mouse wheel
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (scrollRef.current && e.deltaY !== 0) {
      scrollRef.current.scrollLeft += e.deltaY;
    }
  };

  return (
    <div className="bg-slate-900 text-slate-300 border-b border-slate-800 px-4 py-2.5 flex items-center justify-between shadow-lg relative z-20 font-sans">
      {/* Left Section: Scrollable Slide Track with Arrow Controls */}
      <div className="flex items-center flex-1 max-w-[75%] mr-4">
        {/* Left Track Scroll Button */}
        <button
          onClick={() => scrollByAmount(-250)}
          className="p-1.5 bg-slate-800 hover:bg-slate-700 hover:text-white rounded-l-lg border border-slate-700 text-slate-400 flex-none transition-colors"
          title="Scroll Left"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {/* Scrollable Track */}
        <div
          ref={scrollRef}
          onWheel={handleWheel}
          className="flex items-center space-x-2 overflow-x-auto py-1 px-2 border-y border-slate-800 bg-slate-950/60 flex-1 scroll-smooth"
          style={{
            scrollbarWidth: 'thin',
            scrollbarColor: '#475569 transparent',
          }}
        >
          {slides.map((slide, idx) => {
            const isActive = idx === currentIndex;
            return (
              <button
                key={slide.id || idx}
                ref={isActive ? activeBtnRef : null}
                onClick={() => onSelectSlide(idx)}
                className={`flex-none px-3 py-1.5 rounded-md text-[12.5px] font-semibold flex items-center space-x-2 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#C8962E] text-slate-950 shadow-md scale-105 ring-2 ring-amber-400'
                    : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700/60'
                }`}
              >
                <span
                  className={`text-[10.5px] px-1.5 py-0.5 rounded font-medium ${
                    isActive ? 'bg-slate-950 text-amber-300' : 'bg-slate-900 text-slate-400'
                  }`}
                >
                  {idx + 1}
                </span>
                <span className="truncate max-w-[140px] whitespace-nowrap">{slide.title}</span>
              </button>
            );
          })}
        </div>

        {/* Right Track Scroll Button */}
        <button
          onClick={() => scrollByAmount(250)}
          className="p-1.5 bg-slate-800 hover:bg-slate-700 hover:text-white rounded-r-lg border border-slate-700 text-slate-400 flex-none transition-colors"
          title="Scroll Right"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Right Controls */}
      <div className="flex items-center space-x-3 flex-none">
        {/* Step Prev/Next Arrows */}
        <div className="flex items-center bg-slate-800 rounded-lg p-1 border border-slate-700 shadow-inner">
          <button
            onClick={() => currentIndex > 0 && onSelectSlide(currentIndex - 1)}
            disabled={currentIndex === 0}
            className="p-1 hover:bg-slate-700 rounded disabled:opacity-30 text-slate-300"
            title="Previous Slide (←)"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-[11.5px] font-semibold text-white px-2 tracking-wider">
            {currentIndex + 1} / {slides.length}
          </span>
          <button
            onClick={() => currentIndex < slides.length - 1 && onSelectSlide(currentIndex + 1)}
            disabled={currentIndex === slides.length - 1}
            className="p-1 hover:bg-slate-700 rounded disabled:opacity-30 text-slate-300"
            title="Next Slide (→)"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Add Page Button */}
        <button
          onClick={onOpenAddModal}
          className="flex items-center space-x-1.5 bg-[#C8962E] hover:bg-amber-400 text-slate-950 px-3.5 py-1.5 rounded-lg text-[12.5px] font-semibold shadow transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add Custom Page</span>
        </button>
      </div>
    </div>
  );
};

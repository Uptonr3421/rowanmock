import React from 'react';
import { 
  Calendar, 
  Search, 
  FileText, 
  Activity, 
  Plus, 
  ExternalLink, 
  Bookmark, 
  BookmarkCheck,
  Brain,
  AlertCircle,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ContextCard } from '../types';

interface ContextPanelProps {
  cards: ContextCard[];
  onPinCard: (id: string) => void;
  pinnedCardIds: string[];
  onAddAppointment?: (title: string, date: string) => void;
  isOpen: boolean;
  onToggle: () => void;
}

export default function ContextPanel({ 
  cards, 
  onPinCard, 
  pinnedCardIds,
  onAddAppointment,
  isOpen,
  onToggle
}: ContextPanelProps) {
  return (
    <div 
      className={`bg-slate-950 flex flex-col h-full relative transition-[width,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-[width] overflow-hidden ${
        isOpen ? 'w-80 border-l border-slate-900' : 'w-0 border-l-0 pointer-events-none'
      }`} 
      id="context_panel"
    >
      {/* Panel Header */}
      <div className="px-5 py-4 border-b border-slate-900 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-400" />
          <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Live Intelligence
          </h3>
        </div>
        <div className="flex items-center gap-2 pointer-events-auto">
          <span className="px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-[9px] font-mono text-cyan-400">
            {cards.length} Active
          </span>
          <button
            onClick={onToggle}
            className="p-1 hover:bg-slate-900 text-slate-400 hover:text-slate-200 rounded transition-colors"
            title="Hide Context Panel"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Content wrapper with scroll or empty state */}
      {cards.length === 0 ? (
        <div className="flex-1 p-6 flex flex-col items-center justify-center text-center select-none" id="empty_context_panel">
          <Brain className="w-8 h-8 text-slate-800 mb-3 animate-pulse" />
          <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Context Monitor
          </h4>
          <p className="text-[11px] text-slate-600 mt-2 max-w-[200px] font-sans">
            Speak or type to trigger live web searches, appointments, medical tracking, or legislative info summaries.
          </p>
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
          <AnimatePresence initial={false}>
            {cards.map((card) => {
              const isPinned = pinnedCardIds.includes(card.id);
              
              // Icon Selection
              let CardIcon = FileText;
              let iconColor = 'text-cyan-400';
              let borderAccent = 'border-l-cyan-500';

              switch (card.type) {
                case 'appointment':
                  CardIcon = Calendar;
                  iconColor = 'text-blue-400';
                  borderAccent = 'border-l-blue-500';
                  break;
                case 'search':
                  CardIcon = Search;
                  iconColor = 'text-amber-400';
                  borderAccent = 'border-l-amber-500';
                  break;
                case 'medical':
                  CardIcon = Activity;
                  iconColor = 'text-rose-400';
                  borderAccent = 'border-l-rose-500';
                  break;
                case 'legislative':
                  CardIcon = FileText;
                  iconColor = 'text-indigo-400';
                  borderAccent = 'border-l-indigo-500';
                  break;
                case 'memory':
                  CardIcon = Brain;
                  iconColor = 'text-purple-400';
                  borderAccent = 'border-l-purple-500';
                  break;
              }

              return (
                <motion.div 
                  id={`context_card_${card.id}`}
                  key={card.id}
                  initial={{ opacity: 0, y: 15, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -12, scale: 0.96 }}
                  transition={{ type: 'spring', damping: 20, stiffness: 220 }}
                  className={`bg-slate-900/65 rounded-xl border border-slate-800/80 border-l-4 ${borderAccent} p-4 shadow-md flex flex-col justify-between transition-all hover:scale-[1.01] hover:bg-slate-900`}
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <div className="flex items-center gap-2">
                        <CardIcon className={`w-4 h-4 ${iconColor}`} />
                        <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400">
                          {card.type}
                        </span>
                      </div>
                      
                      {/* Pin button */}
                      <button
                        onClick={() => onPinCard(card.id)}
                        className="p-1 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200 transition-colors"
                        title={isPinned ? 'Saved to Unified Memory' : 'Save/Pin this Fact'}
                      >
                        {isPinned ? (
                          <BookmarkCheck className="w-3.5 h-3.5 text-cyan-400" />
                        ) : (
                          <Bookmark className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {/* Content */}
                    <h4 className="text-xs font-semibold text-slate-200 tracking-wide mb-1 font-sans">
                      {card.title}
                    </h4>
                    {card.subtitle && (
                      <p className="text-[10px] text-slate-400 font-mono mb-2">
                        {card.subtitle}
                      </p>
                    )}
                    <p className="text-[11px] text-slate-400 leading-relaxed font-sans">
                      {card.content}
                    </p>
                  </div>

                  {/* Action buttons inside Card */}
                  <div className="mt-4 pt-3 border-t border-slate-800/50 flex items-center justify-between gap-2">
                    {card.type === 'appointment' && onAddAppointment && (
                      <button
                        id={`add_appt_btn_${card.id}`}
                        onClick={() => onAddAppointment(card.title, card.subtitle || '')}
                        className="flex items-center gap-1.5 px-2.5 py-1 bg-blue-500/10 hover:bg-blue-500/20 text-blue-300 rounded text-[10px] font-mono transition-colors"
                      >
                        <Plus className="w-3 h-3" /> Approve & Schedule
                      </button>
                    )}

                    {card.type === 'search' && (
                      <a
                        href={card.metadata?.url || '#'}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="flex items-center gap-1 px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 rounded text-[10px] font-mono transition-colors"
                      >
                        Verify Source <ExternalLink className="w-3 h-3" />
                      </a>
                    )}

                    {card.type === 'medical' && (
                      <div className="flex items-center gap-1.5 px-2.5 py-1 bg-rose-500/10 text-rose-300 rounded text-[9px] font-mono">
                        <AlertCircle className="w-3 h-3" /> Caregiver Gated
                      </div>
                    )}

                    {card.type === 'legislative' && (
                      <span className="text-[9px] font-mono text-indigo-400">
                        Congress.gov Official Feed
                      </span>
                    )}

                    {isPinned && (
                      <span className="text-[9px] font-mono text-cyan-400 ml-auto">
                        Saved in memory database
                      </span>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      {/* Security Statement */}
      <div className="p-4 border-t border-slate-900 bg-slate-950/80">
        <div className="flex items-start gap-2">
          <Brain className="w-4 h-4 text-slate-600 mt-0.5 flex-shrink-0" />
          <p className="text-[9px] text-slate-500 leading-relaxed font-sans">
            Rowan Local Privacy Shield is active. Relational data sits on-device inside your sandboxed container. Off-device L3/L4 signals require explicit authorization.
          </p>
        </div>
      </div>
    </div>
  );
}

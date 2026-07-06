import { useState } from 'react';
import { motion } from 'motion/react';
import { MessageSquare, Calendar } from 'lucide-react';
import { Wish } from '../types';

interface WishesListProps {
  wishes: Wish[];
}

export default function WishesList({ wishes }: WishesListProps) {
  const [visibleCount, setVisibleCount] = useState(6);

  const formatDate = (isoString: string) => {
    try {
      const date = new Date(isoString);
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }) + ' WIB';
    } catch {
      return '';
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-rose-500/10 text-rose-700 text-xs uppercase tracking-widest font-bold mb-3 border border-rose-500/10">
          <MessageSquare className="w-3.5 h-3.5" />
          <span>Wishes &amp; Prayers</span>
        </div>
        <h3 className="text-2xl font-serif text-slate-900 mb-2 font-medium">Ungkapan Kasih &amp; Doa Restu</h3>
        <p className="text-xs text-slate-500">Terima kasih atas ucapan hangat dan doa restu Anda</p>
      </div>

      {wishes.length === 0 ? (
        <div className="glass-card rounded-2xl p-8 text-center text-slate-400 text-sm shadow-sm border border-white/50">
          Belum ada ucapan. Jadilah yang pertama memberikan ucapan!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {wishes.slice(0, visibleCount).map((wish, idx) => (
            <motion.div
              key={wish.id}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx % 2 * 0.1, duration: 0.5 }}
              className="glass-card rounded-2xl p-5 shadow-md border border-white/50 hover:shadow-lg hover:border-rose-300/30 transition-all relative flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-8 h-8 rounded-full bg-rose-500/15 flex items-center justify-center text-rose-700 text-xs font-serif font-bold">
                    {wish.name[0].toUpperCase()}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-slate-800 font-serif">{wish.name}</h4>
                    <div className="flex items-center gap-1 text-[10px] text-slate-400">
                      <Calendar className="w-3 h-3 text-rose-400" />
                      <span>{formatDate(wish.timestamp)}</span>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed italic bg-white/40 p-3 rounded-xl border border-white/50">
                  &ldquo;{wish.text}&rdquo;
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {wishes.length > visibleCount && (
        <div className="text-center mt-6">
          <button
            onClick={() => setVisibleCount(prev => prev + 6)}
            className="px-5 py-2.5 rounded-xl border border-white/60 bg-white/30 backdrop-blur text-xs text-slate-700 font-bold hover:bg-white/60 hover:border-rose-400 transition-all"
          >
            Tampilkan Lebih Banyak
          </button>
        </div>
      )}
    </div>
  );
}


import { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from './ui/dialog';
import { motion, AnimatePresence } from 'motion/react';
import { CalendarDays, Plane, TrendingUp, DollarSign, Users, Zap } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface TurnaroundModalProps {
  isOpen: boolean;
  onClose: () => void;
  date: { day: number; month: number; year: number };
  revenue?: number;
  expenses?: number;
  passengers?: number;
}

export function TurnaroundModal({ 
  isOpen, 
  onClose, 
  date, 
  revenue = 0, 
  expenses = 0, 
  passengers = 0 
}: TurnaroundModalProps) {
  const { t } = useLanguage();
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      setIsLoading(true);
      const timer = setTimeout(() => {
        setIsLoading(false);
      }, 2000); // 2 seconds loading animation

      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const formatDate = (date: { day: number; month: number; year: number }) => {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    return `${String(date.day).padStart(2, '0')} ${months[date.month - 1]} ${date.year}`;
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const netProfit = revenue - expenses;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl bg-[#0a0e1a] border-[#1a1f2e] overflow-hidden p-0">
        {/* Hidden accessibility elements */}
        <DialogTitle className="sr-only">Turn Processing</DialogTitle>
        <DialogDescription className="sr-only">
          Daily statistics summary showing revenue, expenses, profit, and passengers
        </DialogDescription>
        
        <AnimatePresence mode="wait">
          {isLoading ? (
            // Loading State
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center py-20 px-8"
            >
              <motion.div
                animate={{
                  rotate: 360,
                  scale: [1, 1.2, 1],
                }}
                transition={{
                  rotate: { duration: 2, repeat: Infinity, ease: "linear" },
                  scale: { duration: 1, repeat: Infinity, ease: "easeInOut" },
                }}
                className="mb-8"
              >
                <Plane className="w-20 h-20 text-cyan-500" />
              </motion.div>

              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
                className="text-center"
              >
                <h3 className="text-2xl font-bold text-white mb-2">
                  Processing Turn...
                </h3>
                <p className="text-gray-400">
                  Calculating flights, revenue, and expenses
                </p>
              </motion.div>

              <div className="mt-8 flex gap-2">
                <motion.div
                  animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity, delay: 0 }}
                  className="w-3 h-3 bg-cyan-500 rounded-full"
                />
                <motion.div
                  animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity, delay: 0.2 }}
                  className="w-3 h-3 bg-blue-500 rounded-full"
                />
                <motion.div
                  animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
                  transition={{ duration: 0.8, repeat: Infinity, delay: 0.4 }}
                  className="w-3 h-3 bg-purple-500 rounded-full"
                />
              </div>
            </motion.div>
          ) : (
            // New Day State
            <motion.div
              key="content"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="p-8"
            >
              {/* Header */}
              <div className="text-center mb-8">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", duration: 0.6 }}
                  className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-full mb-4"
                >
                  <CalendarDays className="w-10 h-10 text-white" />
                </motion.div>
                
                <motion.h2
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-4xl font-bold bg-gradient-to-r from-cyan-400 via-blue-500 to-purple-600 bg-clip-text text-transparent mb-2"
                >
                  New Day!
                </motion.h2>
                
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="text-2xl font-bold text-white"
                >
                  {formatDate(date)}
                </motion.p>
              </div>

              {/* Stats Grid */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="grid grid-cols-2 gap-4 mb-6"
              >
                {/* Revenue */}
                <div className="bg-gradient-to-br from-green-500/10 to-green-600/10 border border-green-500/20 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-green-500" />
                    </div>
                    <div>
                      <div className="text-xs text-gray-400">Revenue</div>
                      <div className="text-xl font-bold text-green-500">
                        {formatCurrency(revenue)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Expenses */}
                <div className="bg-gradient-to-br from-red-500/10 to-red-600/10 border border-red-500/20 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center">
                      <DollarSign className="w-5 h-5 text-red-500" />
                    </div>
                    <div>
                      <div className="text-xs text-gray-400">Expenses</div>
                      <div className="text-xl font-bold text-red-500">
                        {formatCurrency(expenses)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Net Profit */}
                <div className={`bg-gradient-to-br ${netProfit >= 0 ? 'from-cyan-500/10 to-blue-600/10 border-cyan-500/20' : 'from-orange-500/10 to-red-600/10 border-orange-500/20'} border rounded-lg p-4`}>
                  <div className="flex items-center gap-3 mb-2">
                    <div className={`w-10 h-10 ${netProfit >= 0 ? 'bg-cyan-500/20' : 'bg-orange-500/20'} rounded-lg flex items-center justify-center`}>
                      <Zap className={`w-5 h-5 ${netProfit >= 0 ? 'text-cyan-500' : 'text-orange-500'}`} />
                    </div>
                    <div>
                      <div className="text-xs text-gray-400">Net Profit</div>
                      <div className={`text-xl font-bold ${netProfit >= 0 ? 'text-cyan-500' : 'text-orange-500'}`}>
                        {formatCurrency(netProfit)}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Passengers */}
                <div className="bg-gradient-to-br from-purple-500/10 to-purple-600/10 border border-purple-500/20 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center">
                      <Users className="w-5 h-5 text-purple-500" />
                    </div>
                    <div>
                      <div className="text-xs text-gray-400">Passengers</div>
                      <div className="text-xl font-bold text-purple-500">
                        {passengers.toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Close Button */}
              <motion.button
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                onClick={onClose}
                className="w-full py-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white font-bold rounded-lg transition-all"
              >
                Continue
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}
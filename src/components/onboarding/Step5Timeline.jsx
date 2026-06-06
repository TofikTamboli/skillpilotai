import React, { useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight, X, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TIMELINE_OPTIONS } from '../../data';

export function Step5Timeline({ data, updateData }) {
  const [showModal, setShowModal] = useState(false);
  const today = new Date();
  
  // Calendar states
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth());
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [validationError, setValidationError] = useState('');

  // Month navigation helpers
  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(prev => prev - 1);
    } else {
      setCurrentMonth(prev => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(prev => prev + 1);
    } else {
      setCurrentMonth(prev => prev + 1);
    }
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Calendar grid calculations
  const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
  const startDayOfWeek = new Date(currentYear, currentMonth, 1).getDay();

  // Create list of days (including blank offsets)
  const daysArray = [];
  for (let i = 0; i < startDayOfWeek; i++) {
    daysArray.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    daysArray.push(new Date(currentYear, currentMonth, d));
  }

  // Selection handler
  const handleDayClick = (day) => {
    if (!day) return;
    
    // Disable selecting past days
    const cleanDay = new Date(day.getFullYear(), day.getMonth(), day.getDate());
    const cleanToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    if (cleanDay < cleanToday) return;

    if (!startDate || (startDate && endDate)) {
      setStartDate(cleanDay);
      setEndDate(null);
      setValidationError('');
    } else {
      if (cleanDay < startDate) {
        setStartDate(cleanDay);
      } else {
        const timeDiff = Math.abs(cleanDay.getTime() - startDate.getTime());
        const daysDiff = Math.ceil(timeDiff / (1000 * 3000 * 8)) + 1; // Accurate day difference
        
        // Wait, simple math for day difference:
        const diffInDays = Math.ceil((cleanDay - startDate) / (1000 * 60 * 60 * 24)) + 1;
        
        setEndDate(cleanDay);
        if (diffInDays < 7) {
          setValidationError('Minimum learning duration must be 7 days.');
        } else {
          setValidationError('');
        }
      }
    }
  };

  const handleConfirmCustom = () => {
    if (!startDate || !endDate) {
      setValidationError('Please select both a start and end date.');
      return;
    }
    
    const diffInDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1;
    if (diffInDays < 7) {
      setValidationError('Minimum learning duration must be 7 days.');
      return;
    }

    const startStr = startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const endStr = endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    const result = `${diffInDays} Days (Custom: ${startStr} - ${endStr})`;
    
    updateData({ completionTime: result });
    setShowModal(false);
  };

  const getDayClass = (day) => {
    if (!day) return 'bg-transparent text-transparent pointer-events-none';
    
    const time = day.getTime();
    const startTime = startDate ? startDate.getTime() : null;
    const endTime = endDate ? endDate.getTime() : null;
    const cleanToday = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();

    if (time < cleanToday) {
      return 'text-text-secondary/20 cursor-not-allowed';
    }

    if (startTime === time) {
      return 'bg-accent-primary text-white font-bold rounded-xl';
    }
    if (endTime === time) {
      return 'bg-accent-primary text-white font-bold rounded-xl';
    }
    if (startTime && endTime && time > startTime && time < endTime) {
      return 'bg-accent-primary/20 text-accent-primary font-medium rounded-lg';
    }
    return 'text-text-primary hover:bg-card-secondary rounded-xl cursor-pointer';
  };

  const handleOptionClick = (time) => {
    if (time === 'Custom') {
      setShowModal(true);
    } else {
      updateData({ completionTime: time });
    }
  };

  return (
    <div className="flex flex-col flex-1 lg:justify-center text-text-primary">
      <div className="flex items-center gap-4 mb-4">
        <div className="p-3 bg-card-secondary rounded-xl text-purple-400">
          <Calendar size={24} />
        </div>
        <h2 className="text-3xl font-bold">When would you like to finish?</h2>
      </div>
      <p className="text-text-secondary mb-10 ml-16">
        We'll pace your lessons to meet this target securely.
      </p>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {TIMELINE_OPTIONS.map((time) => {
          const isSelected = data.completionTime.startsWith(time) || (time === 'Custom' && data.completionTime.includes('Custom'));
          const displayLabel = time === 'Custom' && data.completionTime.includes('Custom') ? data.completionTime : time;

          return (
            <button
              key={time}
              onClick={() => handleOptionClick(time)}
              className={`py-8 px-4 rounded-2xl border transition-all flex flex-col items-center justify-center gap-2 cursor-pointer ${
                isSelected
                  ? 'border-accent-primary bg-card-secondary ring-1 ring-accent-primary/30'
                  : 'border-border-primary bg-card-primary hover:border-text-secondary/50'
              }`}
            >
              <span className={`text-center font-bold transition-all duration-300 ${
                time === 'Custom' ? 'text-sm' : 'text-xl'
              } ${isSelected ? 'text-accent-primary' : 'text-text-primary'}`}>
                {displayLabel.split(' ')[0]}
              </span>
              <span className="text-sm text-text-secondary font-medium">
                {displayLabel.split(' ').slice(1).join(' ') || ''}
              </span>
            </button>
          );
        })}
      </div>

      {/* Calendar Range Picker Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="bg-card-primary border border-border-primary w-full max-w-md rounded-2xl p-6 shadow-2xl overflow-hidden relative"
            >
              <div className="flex items-center justify-between mb-4 border-b border-border-primary pb-3">
                <h3 className="text-lg font-bold text-text-primary">Choose custom dates</h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-1.5 hover:bg-card-secondary rounded-lg text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Month Switcher Header */}
              <div className="flex items-center justify-between mb-4">
                <button
                  onClick={handlePrevMonth}
                  className="p-2 hover:bg-card-secondary rounded-lg text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
                >
                  <ChevronLeft size={18} />
                </button>
                <h4 className="text-sm font-bold text-text-primary font-mono uppercase tracking-wider">
                  {monthNames[currentMonth]} {currentYear}
                </h4>
                <button
                  onClick={handleNextMonth}
                  className="p-2 hover:bg-card-secondary rounded-lg text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
                >
                  <ChevronRight size={18} />
                </button>
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1 text-center mb-4 text-xs">
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => (
                  <div key={d} className="font-bold text-text-secondary py-1 font-mono uppercase">
                    {d}
                  </div>
                ))}

                {daysArray.map((day, idx) => (
                  <button
                    key={idx}
                    disabled={day && day.getTime() < new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime()}
                    onClick={() => handleDayClick(day)}
                    className={`h-9 w-9 flex items-center justify-center text-xs font-semibold select-none transition-all ${getDayClass(day)}`}
                  >
                    {day ? day.getDate() : ''}
                  </button>
                ))}
              </div>

              {/* Validation Warning */}
              {validationError && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 rounded-xl flex items-center gap-2 mb-4 text-xs">
                  <AlertCircle size={14} className="flex-shrink-0" />
                  <span>{validationError}</span>
                </div>
              )}

              {/* Summary of Dates */}
              {startDate && (
                <div className="bg-card-secondary border border-border-primary rounded-xl p-3 mb-5 flex flex-col gap-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-text-secondary">Start Date:</span>
                    <span className="font-bold text-text-primary">
                      {startDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                    </span>
                  </div>
                  {endDate && (
                    <div className="flex justify-between border-t border-border-primary pt-1.5 mt-1">
                      <span className="text-text-secondary">End Date:</span>
                      <span className="font-bold text-text-primary">
                        {endDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                  )}
                  {endDate && (
                    <div className="flex justify-between border-t border-border-primary pt-1.5 mt-1 font-bold text-accent-primary">
                      <span>Total Duration:</span>
                      <span>
                        {Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)) + 1} Days
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex justify-end gap-2 border-t border-border-primary pt-4">
                <button
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 border border-border-primary bg-card-primary hover:bg-card-secondary text-text-primary rounded-xl text-xs font-semibold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  disabled={!startDate || !endDate || validationError !== ''}
                  onClick={handleConfirmCustom}
                  className="px-4 py-2 bg-accent-primary hover:bg-accent-hover text-white rounded-xl text-xs font-semibold disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-md shadow-accent-primary/10"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

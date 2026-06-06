import React from 'react';
import { DAILY_TIME_OPTIONS } from '../../data';
import { Clock } from 'lucide-react';
import { motion } from 'motion/react';

export function Step6StudyTime({ data, updateData }) {
  return (
    <div className="flex flex-col flex-1 lg:justify-center text-text-primary">
      <div className="flex items-center gap-4 mb-4">
        <div className="p-3 bg-card-secondary rounded-xl text-blue-400">
          <Clock size={24} />
        </div>
        <h2 className="text-3xl font-bold">Daily Study Time</h2>
      </div>
      <p className="text-text-secondary mb-10 ml-16">
        How much time can you commit on a daily basis?
      </p>

      <div className="flex flex-col gap-3 max-w-xl mx-auto w-full">
        {DAILY_TIME_OPTIONS.map((time, idx) => {
          const isSelected = data.dailyStudyTime === time;
          return (
            <motion.button
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              key={time}
              onClick={() => updateData({ dailyStudyTime: time })}
              className={`flex items-center justify-between p-5 rounded-2xl border transition-all cursor-pointer ${
                isSelected
                  ? 'border-accent-primary bg-accent-primary/5 ring-1 ring-accent-primary/30'
                  : 'border-border-primary bg-card-primary hover:border-text-secondary/40 hover:bg-card-secondary'
              }`}
            >
              <span className={`font-semibold text-lg ${isSelected ? 'text-text-primary' : 'text-text-secondary'}`}>
                {time}
              </span>
              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                isSelected ? 'border-accent-primary' : 'border-border-primary'
              }`}>
                {isSelected && <div className="w-2.5 h-2.5 bg-accent-primary rounded-full" />}
              </div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

import React from 'react';
import { MATERIAL_PREFERENCES } from '../../data';
import * as Icons from 'lucide-react';

export function Step8Materials({ data, updateData }) {
  const toggleMaterial = (label) => {
    const current = data.contentPreference;
    if (current.includes(label)) {
      updateData({ contentPreference: current.filter((item) => item !== label) });
    } else {
      updateData({ contentPreference: [...current, label] });
    }
  };

  return (
    <div className="flex flex-col flex-1 pb-8 text-text-primary">
      <h2 className="text-3xl font-bold mb-2">Preferred Learning Materials</h2>
      <p className="text-text-secondary mb-8">Select all formats that work for you.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {MATERIAL_PREFERENCES.map((mat) => {
          const IconComponent = Icons[mat.icon] || Icons.HelpCircle;
          const isSelected = data.contentPreference.includes(mat.label);

          return (
            <button
              key={mat.id}
              onClick={() => toggleMaterial(mat.label)}
              className={`group flex items-center gap-4 p-5 rounded-2xl border transition-all text-left cursor-pointer ${
                isSelected
                  ? 'border-accent-primary bg-accent-primary/10 shadow-[0_0_10px_rgba(131,87,218,0.15)]'
                  : 'border-border-primary bg-card-primary hover:border-text-secondary/50'
              }`}
            >
               <div className={`p-2 rounded-lg bg-bg-base border ${
                isSelected ? 'border-accent-primary text-accent-primary' : 'border-border-primary text-text-secondary group-hover:border-text-secondary'
              }`}>
                  {isSelected ? <Icons.Check size={20} /> : <IconComponent size={20} />}
              </div>
              <span className={`font-medium ${isSelected ? 'text-text-primary' : 'text-text-secondary group-hover:text-text-primary'}`}>
                {mat.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

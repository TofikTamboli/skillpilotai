import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Target, Palette, Code2, Shield, Cpu, Smartphone } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const PRIMARY_DOMAINS = [
  { id: 'ui-ux', name: 'UI/UX', icon: Palette, desc: 'User experience, layouts, Figma wireframes' },
  { id: 'fullstack', name: 'Full Stack Development', icon: Code2, desc: 'Frontend, backend, databases, REST APIs' },
  { id: 'cybersecurity', name: 'Cybersecurity', icon: Shield, desc: 'Ethical hacking, network safety, cloud defense' },
  { id: 'web3', name: 'Web3', icon: Cpu, desc: 'Blockchain, smart contracts, Web3 apps' },
  { id: 'appdev', name: 'App Development', icon: Smartphone, desc: 'iOS, Android, cross-platform mobile apps' }
];

const SUGGESTION_BANK = [
  'AI',
  'Machine Learning',
  'Data Science',
  'DevOps',
  'Blockchain',
  'Deep Learning',
  'Generative AI',
  'Cloud Computing',
  'AR/VR Development',
  'Python Programming',
  'Database Administration',
  'Ethereum & Solidity',
  'Next.js & Server Components'
];

export function Step2SkillSearch({ data, updateData }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const dropdownRef = useRef(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (skill) => {
    updateData({ skill });
    setSearchTerm('');
    setShowDropdown(false);
    setActiveIdx(-1);
  };

  const clearSelection = () => {
    updateData({ skill: '' });
    setSearchTerm('');
    setShowDropdown(false);
    setActiveIdx(-1);
  };

  // Filter autocomplete suggestions based on search term
  const filteredSuggestions = searchTerm.trim()
    ? SUGGESTION_BANK.filter(s => s.toLowerCase().includes(searchTerm.toLowerCase()))
    : [];

  // Add a dynamic "Choose custom" option if the typed search is not in suggestions list
  const hasExactMatch = filteredSuggestions.some(s => s.toLowerCase() === searchTerm.toLowerCase().trim());
  const suggestions = [...filteredSuggestions];
  if (searchTerm.trim() && !hasExactMatch) {
    suggestions.push(`Choose custom: "${searchTerm.trim()}"`);
  }

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (!showDropdown || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx(prev => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx(prev => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIdx >= 0 && activeIdx < suggestions.length) {
        const selectedVal = suggestions[activeIdx];
        if (selectedVal.startsWith('Choose custom: "')) {
          handleSelect(searchTerm.trim());
        } else {
          handleSelect(selectedVal);
        }
      } else if (searchTerm.trim()) {
        handleSelect(searchTerm.trim());
      }
    } else if (e.key === 'Escape') {
      setShowDropdown(false);
      setActiveIdx(-1);
    }
  };

  const isPredefinedSelected = (domainName) => data.skill === domainName;
  const isCustomSelected = data.skill && !PRIMARY_DOMAINS.some(d => d.name === data.skill);

  return (
    <div className="flex flex-col flex-1 text-text-primary">
      <h2 className="text-3xl font-bold mb-2">What domain are you exploring?</h2>
      <p className="text-text-secondary mb-8">Select one of our primary paths or input a custom specialization.</p>

      {/* Autocomplete Search input */}
      <div className="relative mb-10 w-full" ref={dropdownRef}>
        <div className="relative flex items-center">
          <Search className="absolute left-4 text-text-secondary" size={20} />
          <input
            id="skill-search"
            type="text"
            className="w-full bg-card-primary border border-border-primary hover:border-text-secondary/50 rounded-2xl py-4 pl-12 pr-12 text-lg focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary/50 transition-all text-text-primary placeholder-text-secondary"
            placeholder="Search or choose your learning domain..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setShowDropdown(true);
              setActiveIdx(-1);
            }}
            onFocus={() => setShowDropdown(true)}
            onKeyDown={handleKeyDown}
          />
          {searchTerm && (
            <button
              onClick={() => {
                setSearchTerm('');
                setShowDropdown(false);
              }}
              className="absolute right-4 text-text-secondary hover:text-text-primary p-1 cursor-pointer"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* Suggestion Dropdown */}
        <AnimatePresence>
          {showDropdown && suggestions.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-[68px] left-0 right-0 z-20 bg-card-primary border border-border-primary rounded-2xl shadow-2xl p-2 max-h-60 overflow-y-auto"
            >
              {suggestions.map((val, idx) => {
                const isActive = idx === activeIdx;
                const isCustomOption = val.startsWith('Choose custom: "');
                const displayVal = isCustomOption ? val.replace('Choose custom: "', '').slice(0, -1) : val;

                return (
                  <button
                    key={idx}
                    onClick={() => {
                      if (isCustomOption) {
                        handleSelect(searchTerm.trim());
                      } else {
                        handleSelect(val);
                      }
                    }}
                    onMouseEnter={() => setActiveIdx(idx)}
                    className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center justify-between text-text-primary cursor-pointer ${
                      isActive ? 'bg-accent-primary/10 text-accent-primary font-medium pl-6' : 'hover:bg-card-secondary'
                    }`}
                  >
                    <span>{displayVal}</span>
                    {isCustomOption ? (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-accent-primary/20 text-accent-primary uppercase tracking-wider font-mono">
                        Add Custom
                      </span>
                    ) : (
                      <span className="text-[10px] text-text-secondary font-mono">SUGGESTION</span>
                    )}
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* 5 Selectable Predefined Domains */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4 mb-8">
        {PRIMARY_DOMAINS.map((domain) => {
          const Icon = domain.icon;
          const isSelected = isPredefinedSelected(domain.name);

          return (
            <button
              key={domain.id}
              onClick={() => handleSelect(domain.name)}
              className={`group p-5 rounded-2xl border flex flex-col justify-between items-start text-left transition-all duration-300 min-h-[170px] cursor-pointer ${
                isSelected
                  ? 'border-accent-primary bg-accent-primary/5 shadow-[0_0_20px_rgba(131,87,218,0.2)]'
                  : 'border-border-primary bg-card-primary hover:border-text-secondary/50 hover:shadow-[0_0_15px_rgba(131,87,218,0.08)] hover:y-[-2px]'
              }`}
            >
              <div className={`p-3 rounded-xl transition-all duration-350 ${
                isSelected ? 'bg-accent-primary text-white shadow-md shadow-accent-primary/20' : 'bg-card-secondary text-text-secondary group-hover:text-text-primary group-hover:bg-accent-primary/10'
              }`}>
                <Icon size={22} />
              </div>
              <div>
                <h4 className={`text-sm font-bold tracking-wide mb-1 ${isSelected ? 'text-accent-primary' : 'text-text-primary'}`}>
                  {domain.name}
                </h4>
                <p className="text-[11px] text-text-secondary leading-normal font-sans line-clamp-2">
                  {domain.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Custom Domain Pill Indicator */}
      {isCustomSelected && (
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="p-5 rounded-2xl bg-accent-primary/10 border border-accent-primary/20 flex items-center justify-between mt-4"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 bg-accent-primary/20 rounded-xl text-accent-primary">
              <Target size={20} />
            </div>
            <div>
              <span className="text-[9px] font-bold text-accent-primary tracking-wider uppercase font-mono block">Selected Custom Domain</span>
              <h4 className="text-base font-bold text-text-primary">{data.skill}</h4>
            </div>
          </div>
          <button
            onClick={clearSelection}
            className="p-2 hover:bg-card-secondary rounded-xl text-text-secondary hover:text-text-primary cursor-pointer transition-colors"
            title="Clear custom domain selection"
          >
            <X size={20} />
          </button>
        </motion.div>
      )}
    </div>
  );
}

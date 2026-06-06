import React from 'react';
import { Briefcase, UserCheck, FolderGit2, Globe, Sparkles, BookOpen, Shield, Smartphone, Compass, Rocket } from 'lucide-react';

const GOALS_BY_DOMAIN = {
  'UI/UX': [
    { label: 'Learn Design Fundamentals', icon: BookOpen, desc: 'Master typography, grids, layout theory' },
    { label: 'Build Portfolio', icon: FolderGit2, desc: 'Create case studies and highlight projects' },
    { label: 'Get UI/UX Internship', icon: Briefcase, desc: 'Prepare for entry-level internships and reviews' },
    { label: 'Master Figma', icon: Sparkles, desc: 'Learn design systems, auto layout, prototyping' },
    { label: 'Become Freelance Designer', icon: Globe, desc: 'Find clients, build designs, work globally' }
  ],
  'Full Stack Development': [
    { label: 'Get Internship', icon: Briefcase, desc: 'Prepare for junior developer roles and internships' },
    { label: 'Become Job Ready', icon: UserCheck, desc: 'Master production stack and interview questions' },
    { label: 'Build Real Projects', icon: FolderGit2, desc: 'Build and deploy complete full stack web apps' },
    { label: 'Freelancing', icon: Globe, desc: 'Take contract gigs, build websites, work remote' },
    { label: 'Master Full Stack Development', icon: Sparkles, desc: 'Learn advanced architectures, DB scaling, deployments' }
  ],
  'Cybersecurity': [
    { label: 'Learn Ethical Hacking', icon: BookOpen, desc: 'Understand penetration testing and common exploits' },
    { label: 'Get Security Certification', icon: Rocket, desc: 'Prepare for CompTIA Security+, CEH, etc.' },
    { label: 'Protect Applications', icon: Shield, desc: 'Understand secure coding practices and defensive setups' },
    { label: 'Network Security Audit', icon: Compass, desc: 'Audit configurations and configure secure network firewalls' },
    { label: 'Cybersecurity Career', icon: Briefcase, desc: 'Become a Security Analyst or operations specialist' }
  ],
  'Web3': [
    { label: 'Understand Blockchain Basics', icon: BookOpen, desc: 'Learn consensus mechanisms, hashing, cryptography' },
    { label: 'Build Smart Contracts', icon: FolderGit2, desc: 'Write solidity code and deploy smart contracts' },
    { label: 'DeFi & Tokenomics', icon: Rocket, desc: 'Understand finance protocols, tokens, and liquidity pools' },
    { label: 'Get Web3 Dev Job', icon: Briefcase, desc: 'Work at Web3 startups or build decentralized services' },
    { label: 'Master Web3 Tooling', icon: Sparkles, desc: 'Learn Hardhat, Foundry, ethers.js, Web3 frontend bindings' }
  ],
  'App Development': [
    { label: 'Build iOS/Android Apps', icon: FolderGit2, desc: 'Develop, preview, and build mobile apps' },
    { label: 'Launch on App Store', icon: Smartphone, desc: 'Understand Apple App Store and Google Play console setup' },
    { label: 'Master Flutter/React Native', icon: Sparkles, desc: 'Learn mobile SDKs, state management, layouts' },
    { label: 'Build Responsive Mobile UI', icon: Compass, desc: 'Create sleek responsive screens and transitions' },
    { label: 'Become Mobile Developer', icon: Briefcase, desc: 'Build custom apps or find professional mobile work' }
  ]
};

const DEFAULT_GOALS = [
  { label: 'Learn Core Fundamentals', icon: BookOpen, desc: 'Get a strong foundational grounding in the concepts' },
  { label: 'Build Practical Projects', icon: FolderGit2, desc: 'Apply knowledge to build functional applications' },
  { label: 'Familiarize with Tooling', icon: Compass, desc: 'Learn compiler chains, runtimes, and ecosystems' },
  { label: 'Accelerate Career Growth', icon: Rocket, desc: 'Level up current competencies to find career opportunities' },
  { label: 'Expand Knowledge Base', icon: Sparkles, desc: 'Learn custom workflows to complement existing background' }
];

export function Step4Goals({ data, updateData }) {
  const selectedSkill = data.skill || '';
  
  // Find matching goals based on selected skill/domain name
  const goalsList = GOALS_BY_DOMAIN[selectedSkill] || DEFAULT_GOALS;

  return (
    <div className="flex flex-col flex-1 text-text-primary">
      <h2 className="text-3xl font-bold mb-2">Why are you learning {selectedSkill || 'this skill'}?</h2>
      <p className="text-text-secondary mb-8">Choose the primary objective for this path.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {goalsList.map((g) => {
          const IconComponent = g.icon;
          const isSelected = data.goal === g.label;

          return (
            <button
              key={g.label}
              onClick={() => updateData({ goal: g.label })}
              className={`group flex items-center gap-4 p-5 rounded-2xl border transition-all text-left cursor-pointer ${
                isSelected
                  ? 'border-accent-primary bg-accent-primary/5 shadow-[0_0_15px_rgba(131,87,218,0.15)]'
                  : 'border-border-primary bg-card-primary hover:border-text-secondary/40 hover:bg-card-secondary/30'
              }`}
            >
              <div className={`p-3 rounded-xl transition-all duration-300 ${
                isSelected ? 'bg-accent-primary text-white shadow-md shadow-accent-primary/20' : 'bg-card-secondary text-text-secondary group-hover:text-text-primary'
              }`}>
                <IconComponent size={24} />
              </div>
              <div className="flex flex-col">
                <span className={`font-bold text-sm ${isSelected ? 'text-accent-primary' : 'text-text-primary group-hover:text-text-primary'}`}>
                  {g.label}
                </span>
                <span className="text-xs text-text-secondary leading-normal mt-0.5">
                  {g.desc}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

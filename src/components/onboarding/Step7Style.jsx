import React from 'react';
import { Terminal, FolderGit2, BookOpen, Video, Users, Shield, Palette, Sparkles } from 'lucide-react';

const METHODS_BY_DOMAIN = {
  'UI/UX': [
    { id: 'design-workshops', label: 'Design Workshops', desc: 'Watch Figma design workflows and visual layout walkthroughs.', icon: Palette },
    { id: 'figma-projects', label: 'Figma Projects', desc: 'Build interactive prototypes and high-fidelity wireframes.', icon: FolderGit2 },
    { id: 'case-studies', label: 'Case Studies', desc: 'Read detailed UX case studies, research, and breakdowns.', icon: BookOpen },
    { id: 'design-critiques', label: 'Design Critiques', desc: 'Participate in design review feedback and community critique.', icon: Users }
  ],
  'Full Stack Development': [
    { id: 'interactive-coding', label: 'Interactive Coding', desc: 'Write frontend and backend code directly in sandbox environments.', icon: Terminal },
    { id: 'project-based', label: 'Project-Based Learning', desc: 'Build real-world full-stack web applications from scratch.', icon: FolderGit2 },
    { id: 'tech-doc', label: 'Tech Documentation', desc: 'Read developer references, official framework docs, and API guides.', icon: BookOpen },
    { id: 'live-coding', label: 'Live Coding', desc: 'Watch screencasts, setup guides, and live programming tutorials.', icon: Video }
  ],
  'Cybersecurity': [
    { id: 'practical-labs', label: 'Practical Labs', desc: 'Solve capture-the-flag (CTF) security challenges.', icon: Shield },
    { id: 'tech-doc', label: 'Tech Documentation', desc: 'Read vulnerability databases, OWASP guides, and security standards.', icon: BookOpen },
    { id: 'cli-labs', label: 'Command Line Labs', desc: 'Practice terminal setups, network mapping, and security auditing.', icon: Terminal },
    { id: 'comm-learn', label: 'Community Learning', desc: 'Review security analysis posts, forums, and post-mortems.', icon: Users }
  ],
  'Web3': [
    { id: 'contract-audits', label: 'Contract Audits', desc: 'Review solidity smart contracts, compiler logs, and syntax.', icon: Shield },
    { id: 'sandbox-deploy', label: 'Sandbox Deployments', desc: 'Deploy decentralised test contracts on blockchain networks.', icon: FolderGit2 },
    { id: 'interactive-practice', label: 'Interactive Practice', desc: 'Write smart contracts in gamified browser tools.', icon: Terminal },
    { id: 'video-walkthrough', label: 'Video Walkthroughs', desc: 'Watch dapp structures, wallet integrations, and cryptography guides.', icon: Video }
  ],
  'App Development': [
    { id: 'simulator-labs', label: 'Simulator Labs', desc: 'Run mobile apps inside iOS and Android simulator previews.', icon: Terminal },
    { id: 'project-based', label: 'Project-Based Learning', desc: 'Build responsive apps with Flutter or React Native.', icon: FolderGit2 },
    { id: 'tech-doc', label: 'Tech Documentation', desc: 'Read Apple HIG, Material Design rules, and API references.', icon: BookOpen },
    { id: 'live-coding', label: 'Live Coding', desc: 'Follow step-by-step mobile UI programming and building.', icon: Video }
  ]
};

const DEFAULT_METHODS = [
  { id: 'video-courses', label: 'Video Courses', desc: 'Learn through visual walkthroughs and screencast lectures.', icon: Video },
  { id: 'documentation', label: 'Documentation', desc: 'Read written study guides, summaries, and text articles.', icon: BookOpen },
  { id: 'interactive-practice', label: 'Interactive Practice', desc: 'Solve hands-on practice challenges and mini-quizzes.', icon: Terminal },
  { id: 'project-based', label: 'Project-Based Learning', desc: 'Apply knowledge to build real, working app modules.', icon: FolderGit2 }
];

export function Step7Style({ data, updateData }) {
  const selectedSkill = data.skill || '';
  const methods = METHODS_BY_DOMAIN[selectedSkill] || DEFAULT_METHODS;

  return (
    <div className="flex flex-col flex-1 text-text-primary">
      <h2 className="text-3xl font-bold mb-2">How do you learn best?</h2>
      <p className="text-text-secondary mb-8">We'll adjust the AI's teaching methodology for {selectedSkill || 'your chosen path'}.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {methods.map((method) => {
          const IconComponent = method.icon;
          const isSelected = data.learningStyle === method.label;

          return (
            <button
              key={method.id}
              onClick={() => updateData({ learningStyle: method.label })}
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
                  {method.label}
                </span>
                <span className="text-xs text-text-secondary leading-normal mt-0.5">
                  {method.desc}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { ThemeToggle } from '../theme/ThemeToggle';

export function OnboardingLayout({
  children,
  step,
  totalSteps,
  onBack,
  onNext,
  canGoNext = true,
  hideNavigation = false,
  isModal = false,
  onClose,
}) {
  const progress = (step / totalSteps) * 100;

  // Render a clean modal structure if isModal is active
  if (isModal) {
    return (
      <div className="flex flex-col bg-card-primary text-text-primary selection:bg-accent-primary/30 w-full relative">
        {/* Top Progress Bar */}
        <div className="h-1.5 w-full bg-border-primary">
          <motion.div
            className="h-full bg-accent-primary"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.5, ease: 'easeInOut' }}
          />
        </div>

        {/* Modal Close Button */}
        {onClose && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-50 p-2 hover:bg-card-secondary rounded-xl text-text-secondary hover:text-text-primary transition-all cursor-pointer"
            title="Close modal"
          >
            <X size={20} />
          </button>
        )}

        <div className="flex-1 w-full max-w-3xl mx-auto px-6 py-10 flex flex-col min-h-[500px]">
          {/* Main Content Area */}
          <div className="flex-grow flex flex-col justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
                className="flex-grow flex flex-col"
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Navigation */}
          {!hideNavigation && (
            <div className="flex items-center justify-between mt-10 pt-6 border-t border-border-primary">
              {onBack ? (
                <button
                  onClick={onBack}
                  className="flex items-center gap-2 px-4 py-2 text-text-secondary hover:text-text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-accent-primary/50 rounded-lg cursor-pointer"
                >
                  <ArrowLeft size={18} />
                  <span>Back</span>
                </button>
              ) : (
                <div></div> // Spacer
              )}

              {onNext && (
                <button
                  onClick={onNext}
                  disabled={!canGoNext}
                  className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent-primary/50 cursor-pointer ${
                    canGoNext
                      ? 'bg-text-primary text-bg-base hover:bg-gray-200 dark:hover:bg-gray-800 shadow-[0_0_15px_rgba(131,87,218,0.15)]'
                      : 'bg-card-secondary text-text-secondary cursor-not-allowed opacity-50'
                  }`}
                >
                  <span>Continue</span>
                  <ArrowRight size={18} />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Fallback to full-screen view for the standard routing onboarding page
  return (
    <div className="min-h-screen flex flex-col bg-bg-base text-text-primary selection:bg-accent-primary/30">
      {/* Top Progress Bar */}
      <div className="h-1.5 w-full bg-border-primary">
        <motion.div
          className="h-full bg-accent-primary"
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        />
      </div>

      {/* Header Bar */}
      <header className="flex items-center justify-between px-6 py-4 border-b border-border-primary bg-card-primary/30 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span className="font-bold text-xl tracking-tight bg-gradient-to-r from-purple-500 to-blue-400 bg-clip-text text-transparent">
            SkillPilot AI
          </span>
        </div>
        <ThemeToggle />
      </header>

      <div className="flex-1 max-w-3xl w-full mx-auto px-4 py-8 sm:py-12 flex flex-col">
        {/* Main Content Area */}
        <div className="flex-1 flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
              className="flex-1 flex flex-col"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Bottom Navigation */}
        {!hideNavigation && (
          <div className="flex items-center justify-between mt-12 pt-6 border-t border-border-primary">
            {onBack ? (
              <button
                onClick={onBack}
                className="flex items-center gap-2 px-4 py-2 text-text-secondary hover:text-text-primary transition-colors focus:outline-none focus:ring-2 focus:ring-accent-primary/50 rounded-lg cursor-pointer"
              >
                <ArrowLeft size={18} />
                <span>Back</span>
              </button>
            ) : (
              <div></div> // Spacer
            )}

            {onNext && (
              <button
                onClick={onNext}
                disabled={!canGoNext}
                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent-primary/50 cursor-pointer ${
                  canGoNext
                    ? 'bg-text-primary text-bg-base hover:bg-gray-200 dark:hover:bg-gray-800 shadow-[0_0_15px_rgba(131,87,218,0.15)]'
                    : 'bg-card-secondary text-text-secondary cursor-not-allowed opacity-50'
                }`}
              >
                <span>Continue</span>
                <ArrowRight size={18} />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

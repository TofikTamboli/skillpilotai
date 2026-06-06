import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { OnboardingLayout } from './OnboardingLayout';

// Steps
import { Step1Welcome } from './Step1Welcome';
import { Step2SkillSearch } from './Step2SkillSearch';
import { Step3SkillAssessment } from './Step3Assessment';
import { Step4Goals } from './Step4Goals';
import { Step5Timeline } from './Step5Timeline';
import { Step6StudyTime } from './Step6StudyTime';
import { Step7Style } from './Step7Style';
import { Step8Materials } from './Step8Materials';
import { Step9Summary } from './Step9Summary';

const TOTAL_STEPS = 9;

const initialProfile = {
  skill: "",
  currentLevel: "",
  goal: "",
  completionTime: "",
  dailyStudyTime: "",
  learningStyle: "",
  contentPreference: [],
};

export function OnboardingFlow({ isModal, onClose }) {
  const { completeOnboarding } = useAuth();
  const [step, setStep] = useState(1);
  const [profile, setProfile] = useState(initialProfile);

  const updateData = (updates) => {
    setProfile((prev) => ({ ...prev, ...updates }));
  };

  const handleNext = () => {
    if (step < TOTAL_STEPS) setStep(step + 1);
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const handleComplete = (data) => {
    completeOnboarding(data);
    if (isModal && onClose) {
      onClose();
    }
  };

  const stepProps = {
    data: profile,
    updateData,
    onNext: handleNext,
    onBack: handleBack,
    isFirstStep: step === 1,
    isLastStep: step === TOTAL_STEPS,
  };

  // Step validation rules
  let canGoNext = true;
  if (step === 2 && !profile.skill) canGoNext = false;
  if (step === 3 && !profile.currentLevel) canGoNext = false;
  if (step === 4 && !profile.goal) canGoNext = false;
  if (step === 5 && !profile.completionTime) canGoNext = false;
  if (step === 6 && !profile.dailyStudyTime) canGoNext = false;
  if (step === 7 && !profile.learningStyle) canGoNext = false;
  if (step === 8 && profile.contentPreference.length === 0) canGoNext = false;

  const renderStep = () => {
    switch (step) {
      case 1:
        return <Step1Welcome {...stepProps} />;
      case 2:
        return <Step2SkillSearch {...stepProps} />;
      case 3:
        return <Step3SkillAssessment {...stepProps} />;
      case 4:
        return <Step4Goals {...stepProps} />;
      case 5:
        return <Step5Timeline {...stepProps} />;
      case 6:
        return <Step6StudyTime {...stepProps} />;
      case 7:
        return <Step7Style {...stepProps} />;
      case 8:
        return <Step8Materials {...stepProps} />;
      case 9:
        return <Step9Summary {...stepProps} onSubmit={handleComplete} />;
      default:
        return null;
    }
  };

  const isFinalStep = step === TOTAL_STEPS;
  const isFirstStep = step === 1;
  const hideNavigation = isFirstStep || isFinalStep;

  return (
    <OnboardingLayout
      step={step}
      totalSteps={TOTAL_STEPS}
      onBack={isFirstStep ? undefined : handleBack}
      onNext={isFinalStep ? undefined : handleNext}
      canGoNext={canGoNext}
      hideNavigation={hideNavigation}
      isModal={isModal}
      onClose={onClose}
    >
      {renderStep()}
    </OnboardingLayout>
  );
}

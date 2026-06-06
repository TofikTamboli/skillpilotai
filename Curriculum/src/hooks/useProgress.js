import { useState, useEffect } from "react";

const STORAGE_LESSONS_KEY = "curriculum_completed_lessons";
const STORAGE_PROJECTS_KEY = "curriculum_submitted_projects";

export function useProgress() {
  // Load completed lessons from localStorage
  const [completedLessons, setCompletedLessons] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_LESSONS_KEY);
      return stored ? new Set(JSON.parse(stored)) : new Set();
    } catch (e) {
      console.error("Error loading completed lessons", e);
      return new Set();
    }
  });

  // Load submitted projects from localStorage
  const [submittedProjects, setSubmittedProjects] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_PROJECTS_KEY);
      return stored ? JSON.parse(stored) : {};
    } catch (e) {
      console.error("Error loading submitted projects", e);
      return {};
    }
  });

  // Save completed lessons to localStorage when it changes
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_LESSONS_KEY,
        JSON.stringify(Array.from(completedLessons))
      );
    } catch (e) {
      console.error("Error saving completed lessons", e);
    }
  }, [completedLessons]);

  // Save submitted projects to localStorage when it changes
  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_PROJECTS_KEY,
        JSON.stringify(submittedProjects)
      );
    } catch (e) {
      console.error("Error saving submitted projects", e);
    }
  }, [submittedProjects]);

  // Mark a lesson completed/uncompleted
  const toggleLessonCompletion = (lessonId) => {
    setCompletedLessons((prev) => {
      const next = new Set(prev);
      if (next.has(lessonId)) {
        next.delete(lessonId);
      } else {
        next.add(lessonId);
      }
      return next;
    });
  };

  // Submit a project's GitHub URL
  const submitProjectRepo = (projectId, repoUrl) => {
    setSubmittedProjects((prev) => ({
      ...prev,
      [projectId]: {
        completed: !!repoUrl,
        repoUrl: repoUrl || "",
        submittedAt: new Date().toISOString(),
      },
    }));
  };

  // Clear all progress data
  const resetProgress = () => {
    setCompletedLessons(new Set());
    setSubmittedProjects({});
  };

  return {
    completedLessons,
    submittedProjects,
    toggleLessonCompletion,
    submitProjectRepo,
    resetProgress,
  };
}

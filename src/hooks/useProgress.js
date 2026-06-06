import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { doc, updateDoc, increment } from "firebase/firestore";
import { db } from "../lib/firebase";

export function useProgress() {
  const { user } = useAuth();
  const [completedLessons, setCompletedLessons] = useState(new Set());
  const [submittedProjects, setSubmittedProjects] = useState(new Set());

  // Hydrate state when the user logs in or changes
  useEffect(() => {
    if (user) {
      const savedLessons = localStorage.getItem(`completed_lessons_${user.uid}`);
      const savedProjects = localStorage.getItem(`submitted_projects_${user.uid}`);

      setCompletedLessons(savedLessons ? new Set(JSON.parse(savedLessons)) : new Set());
      setSubmittedProjects(savedProjects ? new Set(JSON.parse(savedProjects)) : new Set());
    } else {
      setCompletedLessons(new Set());
      setSubmittedProjects(new Set());
    }
  }, [user]);

  const toggleLessonCompletion = async (lessonId) => {
    if (!user) return;
    
    let isAdding = false;
    setCompletedLessons((prev) => {
      const next = new Set(prev);
      if (next.has(lessonId)) {
        next.delete(lessonId);
        isAdding = false;
      } else {
        next.add(lessonId);
        isAdding = true;
      }
      localStorage.setItem(`completed_lessons_${user.uid}`, JSON.stringify(Array.from(next)));
      return next;
    });

    try {
      const userRef = doc(db, "users", user.uid);
      await updateDoc(userRef, {
        xp: increment(isAdding ? 50 : -50)
      });
    } catch (err) {
      console.error("Failed to sync xp to Firestore:", err);
    }
  };

  const submitProjectRepo = async (projectId, githubUrl) => {
    if (!user) return;

    setSubmittedProjects((prev) => {
      const next = new Set(prev);
      if (!next.has(projectId)) {
        next.add(projectId);
        localStorage.setItem(`submitted_projects_${user.uid}`, JSON.stringify(Array.from(next)));
        try {
          const userRef = doc(db, "users", user.uid);
          updateDoc(userRef, { xp: increment(200) }).catch(e => console.error(e));
        } catch (err) {}
      }
      return next;
    });

    // Save project URL submission as well
    localStorage.setItem(`project_url_${user.uid}_${projectId}`, githubUrl);
  };

  const resetProgress = () => {
    if (!user) return;

    setCompletedLessons(new Set());
    setSubmittedProjects(new Set());
    localStorage.removeItem(`completed_lessons_${user.uid}`);
    localStorage.removeItem(`submitted_projects_${user.uid}`);
  };

  return {
    completedLessons,
    submittedProjects,
    toggleLessonCompletion,
    submitProjectRepo,
    resetProgress,
  };
}

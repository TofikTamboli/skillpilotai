/**
 * Checks if all lessons of a specific module are completed.
 */
export function areModuleLessonsCompleted(moduleData, completedLessons) {
  if (!moduleData || !moduleData.lessons) return false;
  return moduleData.lessons.every((lesson) => completedLessons.has(lesson.id));
}

/**
 * Checks if all projects of a specific module are completed/submitted.
 */
export function areModuleProjectsCompleted(moduleData, submittedProjects) {
  if (!moduleData || !moduleData.projects) return true;
  return moduleData.projects.every(
    (project) => submittedProjects[project.id]?.completed
  );
}

/**
 * Checks if a module is fully completed (all lessons complete AND all projects submitted).
 */
export function isModuleCompleted(moduleData, completedLessons, submittedProjects) {
  return (
    areModuleLessonsCompleted(moduleData, completedLessons) &&
    areModuleProjectsCompleted(moduleData, submittedProjects)
  );
}

/**
 * Determines if a module is unlocked.
 * A module is unlocked if it is the first module, OR if the preceding module is fully completed.
 */
export function isModuleUnlocked(curriculum, moduleId, completedLessons, submittedProjects) {
  const index = curriculum.findIndex((mod) => mod.id === moduleId);
  if (index === -1) return false;
  if (index === 0) return true; // First module is always unlocked

  // Check if previous module is completed
  const prevModule = curriculum[index - 1];
  return isModuleCompleted(prevModule, completedLessons, submittedProjects);
}

/**
 * Calculates overall course progress percentage.
 * Tracks total completed lessons + completed projects against total lessons + total projects.
 */
export function calcOverallProgress(curriculum, completedLessons, submittedProjects) {
  let totalItems = 0;
  let completedItems = 0;

  curriculum.forEach((mod) => {
    // Add lessons
    if (mod.lessons) {
      totalItems += mod.lessons.length;
      mod.lessons.forEach((lesson) => {
        if (completedLessons.has(lesson.id)) {
          completedItems++;
        }
      });
    }

    // Add projects
    if (mod.projects) {
      totalItems += mod.projects.length;
      mod.projects.forEach((proj) => {
        if (submittedProjects[proj.id]?.completed) {
          completedItems++;
        }
      });
    }
  });

  if (totalItems === 0) return 0;
  return Math.round((completedItems / totalItems) * 100);
}

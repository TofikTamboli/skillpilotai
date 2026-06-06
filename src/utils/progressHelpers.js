export function areModuleLessonsCompleted(moduleData, completedLessons) {
  if (!moduleData || !moduleData.lessons) return false;
  return moduleData.lessons.every((lesson) => completedLessons.has(lesson.id));
}

export function areModuleProjectsCompleted(moduleData, submittedProjects) {
  if (!moduleData || !moduleData.projects) return true;
  return moduleData.projects.every((project) => submittedProjects.has(project.id));
}

export function isModuleCompleted(moduleData, completedLessons, submittedProjects) {
  return (
    areModuleLessonsCompleted(moduleData, completedLessons) &&
    areModuleProjectsCompleted(moduleData, submittedProjects)
  );
}

export function isModuleUnlocked(curriculum, moduleId, completedLessons, submittedProjects) {
  const index = curriculum.findIndex((mod) => mod.id === moduleId);
  if (index === -1) return false;
  if (index === 0) return true; // First module is always unlocked

  // Check if previous module is completed
  const prevModule = curriculum[index - 1];
  return isModuleCompleted(prevModule, completedLessons, submittedProjects);
}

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
        if (submittedProjects.has(proj.id)) {
          completedItems++;
        }
      });
    }
  });

  if (totalItems === 0) return 0;
  return Math.round((completedItems / totalItems) * 100);
}

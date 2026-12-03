import type { CareerOSState, ReadinessBreakdown, SkillItem } from '../types/careeros.ts';

export function computeReadiness(state: CareerOSState): ReadinessBreakdown {
  const { profile, assessment, roadmapTasks, skills, resources, projects, resume, applications } = state;

  // 1. Discovery (max 15)
  const discoveryScore = assessment.completedAt ? 15 : 5;

  // 2. Roadmap completion (max 25)
  const totalTasks = roadmapTasks.length;
  const completedTasks = roadmapTasks.filter((t) => t.completed).length;
  const roadmapCompletionPct = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
  const roadmapScore = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 25) : 0;

  // 3. Skills & Learning (max 20)
  const avgRatio =
    skills.length > 0
      ? skills.reduce((acc, sk) => acc + Math.min(1, sk.currentLevel / Math.max(1, sk.targetLevel)), 0) /
        skills.length
      : 0;
  const completedResources = resources.filter((r) => r.status === 'Completed').length;
  const skillsScore = Math.min(20, Math.round(avgRatio * 16 + Math.min(4, completedResources * 2)));

  // 4. Projects & GitHub proof (max 20)
  const completedProjects = projects.filter((p) => p.status === 'Completed').length;
  const activeProjects = projects.filter((p) => p.status === 'In Progress').length;
  const hasGithubLinks = projects.some((p) => Boolean(p.githubUrl.trim()));
  const projectsScore = Math.min(20, completedProjects * 10 + activeProjects * 5 + (hasGithubLinks ? 5 : 0));

  // 5. Identity & Resume completeness (max 10)
  const identityChecks = [
    Boolean(profile.name.trim()),
    Boolean(profile.college.trim()),
    Boolean(profile.careerGoal.trim()),
    Boolean(profile.githubUrl.trim()),
    Boolean(profile.linkedinUrl.trim()),
    Boolean(resume.summary.trim()),
    Boolean(resume.bioShort.trim()),
    Boolean(resume.linkedinHeadline.trim()),
  ];
  const profileCompletionPct = Math.round(
    (identityChecks.filter(Boolean).length / identityChecks.length) * 100
  );
  const identityScore = Math.round((profileCompletionPct / 100) * 10);

  // 6. Active job/internship pipeline (max 10)
  const activeApps = applications.filter((a) => a.status !== 'Archived').length;
  const interviewingApps = applications.filter((a) => a.status === 'Interviewing' || a.status === 'Offer').length;
  const applicationsScore = Math.min(10, activeApps * 3 + interviewingApps * 4);

  const overallScore = Math.min(
    100,
    discoveryScore + roadmapScore + skillsScore + projectsScore + identityScore + applicationsScore
  );

  // Top Skill Gaps sorted by (targetLevel - currentLevel)
  const topSkillGaps: SkillItem[] = [...skills]
    .filter((s) => s.targetLevel > s.currentLevel)
    .sort((a, b) => b.targetLevel - b.currentLevel - (a.targetLevel - a.currentLevel))
    .slice(0, 3);

  // Connected Next Steps derived from live state across modules
  const nextSteps: ReadinessBreakdown['nextSteps'] = [];

  if (!assessment.completedAt) {
    nextSteps.push({
      id: 'ns-discover',
      title: 'Complete your Career Discovery assessment',
      reason: 'Unlock personalized role matches and calibrate your roadmap.',
      module: 'discover',
      ctaLabel: 'Start Discovery',
      priority: 'High',
    });
  }

  if (topSkillGaps.length > 0) {
    const biggestGap = topSkillGaps[0];
    nextSteps.push({
      id: 'ns-skill',
      title: `Close your ${biggestGap.name} skill gap (${biggestGap.currentLevel}% -> ${biggestGap.targetLevel}%)`,
      reason: `Required for ${profile.careerGoal} internships and technical screens.`,
      module: 'learn',
      ctaLabel: 'Open Learning Plan',
      priority: 'High',
    });
  }

  const nextTask = roadmapTasks.find((t) => !t.completed);
  if (nextTask) {
    nextSteps.push({
      id: 'ns-roadmap',
      title: nextTask.title,
      reason: `${nextTask.stage} milestone (${nextTask.timeframe}) on your ${profile.careerGoal} path.`,
      module: 'roadmap',
      ctaLabel: 'View Roadmap',
      priority: 'High',
    });
  }

  if (completedProjects < 2) {
    nextSteps.push({
      id: 'ns-project',
      title: 'Ship a deployed portfolio project with GitHub link',
      reason: 'Recruiters verify applied skills through live demos and clean READMEs.',
      module: 'build',
      ctaLabel: 'Build Project',
      priority: 'Medium',
    });
  }

  if (profileCompletionPct < 90) {
    nextSteps.push({
      id: 'ns-identity',
      title: 'Finish your Professional Identity & Resume profile',
      reason: `Your profile is ${profileCompletionPct}% complete — add GitHub/LinkedIn & bio.`,
      module: 'identity',
      ctaLabel: 'Complete Identity',
      priority: 'Medium',
    });
  }

  return {
    overallScore,
    discoveryScore,
    roadmapScore,
    skillsScore,
    projectsScore,
    identityScore,
    applicationsScore,
    roadmapCompletionPct,
    profileCompletionPct,
    topSkillGaps,
    nextSteps: nextSteps.slice(0, 4),
  };
}

export function computeJobMatchScore(requiredSkills: string[], studentSkills: SkillItem[]): number {
  if (!requiredSkills.length) return 75;
  let total = 0;
  for (const req of requiredSkills) {
    const match = studentSkills.find(
      (s) =>
        s.name.toLowerCase() === req.toLowerCase() ||
        s.name.toLowerCase().includes(req.toLowerCase()) ||
        req.toLowerCase().includes(s.name.toLowerCase())
    );
    if (match) {
      total += Math.min(100, Math.round((match.currentLevel / Math.max(1, match.targetLevel)) * 100));
    } else {
      total += 30;
    }
  }
  return Math.min(99, Math.round(total / requiredSkills.length));
}

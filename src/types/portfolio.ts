export interface CapabilityPillar {
  id: string;
  title: string;
  description: string;
  icon: 'brain' | 'cpu' | 'sparkles' | 'layers' | 'compass' | 'shield';
}

export interface SiteContent {
  // Identity & Navbar
  name: string;
  initials: string;
  roleSubtitle: string;
  showAvailability: boolean;
  availabilityText: string;
  navCtaLabel: string;

  // Hero
  heroHeadlineStart: string;
  heroHeadlineHighlight: string;
  heroHeadlineEnd: string;
  heroSubtext: string;
  heroPrimaryCta: string;
  heroSecondaryCta: string;
  heroResumeLabel: string;
  resumeUrl: string;
  resumeFileName: string;
  heroIdentityTags: string[];
  portraitUrl: string;
  portraitCaptionTitle: string;
  portraitCaptionSubtitle: string;

  // About
  aboutLabel: string;
  aboutHeading: string;
  aboutParagraphs: string[];
  aboutLocation: string;
  aboutEducation: string;
  aboutFocus: string;
  aboutPillars: CapabilityPillar[];

  // Section Headings
  skillsLabel: string;
  skillsHeading: string;
  skillsSubtext: string;

  projectsLabel: string;
  projectsHeading: string;
  projectsSubtext: string;

  approachLabel: string;
  approachHeading: string;
  approachSubtext: string;

  journeyLabel: string;
  journeyHeading: string;
  journeySubtext: string;

  achievementsLabel: string;
  achievementsHeading: string;
  achievementsSubtext: string;

  contactLabel: string;
  contactHeading: string;
  contactSubtext: string;

  // Contact & Socials
  email: string;
  location: string;
  githubUrl: string;
  linkedinUrl: string;

  // Footer
  footerTagline: string;
  adminPin: string;
}

export interface ProjectCaseStudy {
  problemStatement: string;
  objective: string;
  dataSource: string;
  methodology: string;
  challenges: string;
  results: string;
  keyLearnings: string;
  futureImprovements: string;
}

export interface Project {
  id: string;
  title: string;
  slug: string;
  category: string;
  shortDescription: string;
  problemSummary: string;
  techStack: string[];
  imageUrl: string;
  githubUrl: string;
  liveDemoUrl: string;
  featured: boolean;
  order: number;
  caseStudy: ProjectCaseStudy;
}

export interface SkillCategory {
  id: string;
  name: string;
  description: string;
  icon: 'code' | 'brain' | 'database' | 'server' | 'wrench';
  skills: string[];
}

export interface ApproachStage {
  id: string;
  step: string;
  title: string;
  description: string;
}

export type JourneyCategory = 'Education' | 'Experience';

export interface JourneyEntry {
  id: string;
  date: string;
  dateTime?: string;
  endDate?: string;
  isOngoing?: boolean;
  title: string;
  organization: string;
  category: JourneyCategory;
  description: string;
  tags: string[];
}

export type AchievementCategory =
  | 'Publication'
  | 'Award'
  | 'Certification'
  | 'Hackathon'
  | 'Open Source';

export interface AchievementEntry {
  id: string;
  category: AchievementCategory;
  title: string;
  issuer: string;
  date: string;
  description: string;
  link?: string;
  linkLabel?: string;
  badge?: string;
  tags: string[];
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  timestamp: string;
  isRead: boolean;
}

export interface PortfolioData {
  siteContent: SiteContent;
  projects: Project[];
  skillCategories: SkillCategory[];
  approachStages: ApproachStage[];
  journeyEntries: JourneyEntry[];
  achievements: AchievementEntry[];
  messages: ContactMessage[];
  lastUpdated: string;
}

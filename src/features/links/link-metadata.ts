import {
  AtSign,
  BriefcaseBusiness,
  Camera,
  Code2,
  GraduationCap,
  Globe2,
  Mail,
  MessageCircle,
  Send,
  Terminal,
  Trophy,
  Users,
  type LucideIcon,
} from "lucide-react";

export const socialProviders = [
  "GITHUB",
  "WHATSAPP",
  "EMAIL",
  "TELEGRAM",
  "DISCORD",
  "LINKEDIN",
  "FACEBOOK",
  "INSTAGRAM",
  "X",
  "GOOGLE_SCHOLAR",
  "RESEARCH_GATE",
  "UPWORK",
  "CUSTOM",
] as const;

export const socialGroups = [
  "PROFESSIONAL",
  "RESEARCH",
  "CONTACT",
  "SOCIAL",
  "FREELANCE",
  "OTHER",
] as const;

export const cpProviders = [
  "CODEFORCES",
  "ATCODER",
  "REPOVIVE",
  "LEETCODE",
] as const;

export type SocialProviderValue = (typeof socialProviders)[number];
export type SocialGroupValue = (typeof socialGroups)[number];
export type CpProviderValue = (typeof cpProviders)[number];

type SocialProviderMetadata = {
  label: string;
  group: SocialGroupValue;
  icon: LucideIcon;
};

export const socialProviderMetadata: Record<
  SocialProviderValue,
  SocialProviderMetadata
> = {
  GITHUB: { label: "GitHub", group: "PROFESSIONAL", icon: Code2 },
  WHATSAPP: { label: "WhatsApp", group: "CONTACT", icon: MessageCircle },
  EMAIL: { label: "Email", group: "CONTACT", icon: Mail },
  TELEGRAM: { label: "Telegram", group: "CONTACT", icon: Send },
  DISCORD: { label: "Discord", group: "SOCIAL", icon: MessageCircle },
  LINKEDIN: { label: "LinkedIn", group: "PROFESSIONAL", icon: BriefcaseBusiness },
  FACEBOOK: { label: "Facebook", group: "SOCIAL", icon: Users },
  INSTAGRAM: { label: "Instagram", group: "SOCIAL", icon: Camera },
  X: { label: "X", group: "SOCIAL", icon: AtSign },
  GOOGLE_SCHOLAR: {
    label: "Google Scholar",
    group: "RESEARCH",
    icon: GraduationCap,
  },
  RESEARCH_GATE: {
    label: "ResearchGate",
    group: "RESEARCH",
    icon: GraduationCap,
  },
  UPWORK: { label: "Upwork", group: "FREELANCE", icon: BriefcaseBusiness },
  CUSTOM: { label: "Custom link", group: "OTHER", icon: Globe2 },
};

export const socialGroupLabels: Record<SocialGroupValue, string> = {
  PROFESSIONAL: "Professional",
  RESEARCH: "Research",
  CONTACT: "Contact",
  SOCIAL: "Social",
  FREELANCE: "Freelance",
  OTHER: "Other",
};

export const cpProviderMetadata: Record<
  CpProviderValue,
  { label: string; icon: LucideIcon }
> = {
  CODEFORCES: { label: "Codeforces", icon: Trophy },
  ATCODER: { label: "AtCoder", icon: Terminal },
  REPOVIVE: { label: "RepoVive", icon: Code2 },
  LEETCODE: { label: "LeetCode", icon: Code2 },
};

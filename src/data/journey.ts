import { profile } from "./profile";

export interface JourneyItem {
  period?: string;
  title: string;
  subtitle: string;
  description: string;
}

const { education, codingStats } = profile;

export const educationTimeline: JourneyItem[] = [
  {
    period: `${education.startYear} - ${education.graduationYear}`,
    title: education.institution,
    subtitle: `${education.degree} in ${education.branch}`,
    description: `Current CGPA: ${education.cgpa}/10`,
  },

  {
    period: "2021 - 2023",
    title: "Sant Tulsi Das Inter College, Rehla",
    subtitle: "Higher Secondary Education (Class XII)",
    description:
      "Physics, Chemistry, Mathematics and Computer Science | 79.6%",
  },

  {
    period: "2011 - 2021",
    title: "M. Draupadi ND GGS Public School",
    subtitle: "Secondary Education (Class X)",
    description: "Percentage: 83.6%",
  },
];

export const experienceTimeline: JourneyItem[] = [
  {
    title: "Flipkart Gridlock Hackathon 2.0",
    subtitle: "Machine Learning Developer | Team LogicLane",
    description:
      "Developed a traffic demand forecasting model using CatBoost, achieving an R² score of 0.9079.",
  },

  {
    period: "2025",
    title: "GirlScript Summer of Code",
    subtitle: "Open Source Contributor",
    description:
      "Participated in collaborative open-source software development through the GirlScript Summer of Code programme.",
  },

  {
    title: "Competitive Programming",
    subtitle: `Codeforces ${codingStats.rank}`,
    description:
      `Achieved a peak rating of ${codingStats.peakRating} on Codeforces and solved ${codingStats.problemsSolved} algorithmic problems using C++.`,
  },
];
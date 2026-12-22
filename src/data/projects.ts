export interface Project {
  id: string;
  title: string;
  category: string;
  description: string;
  problem: string;
  solution: string;
  implementation: string;
  features: string[];
  technologies: string[];
  image: string;
  imageAlt: string;
  github: string;
  demo?: string;
}

export const projects: Project[] = [
  {
    id: "worklens-ai",
    title: "WorkLens AI",
    category: "Full Stack & Machine Learning",

    description:
      "A workforce analytics platform that explores the impact of artificial intelligence on jobs across 20,000 employee records.",

    problem:
      "Understanding how AI adoption affects workforce roles and employment risk across different industries.",

    solution:
      "An interactive dashboard that presents workforce trends and predicts potential job risks.",

    implementation:
      "Developed a full-stack application with a Random Forest model, REST APIs and interactive data visualisations.",

    features: [
      "Workforce analytics dashboard",
      "AI adoption analysis",
      "Job risk prediction",
      "Interactive data visualisation",
    ],

    technologies: [
      "Next.js",
      "React",
      "Node.js",
      "Express.js",
      "FastAPI",
      "Scikit-learn",
      "Recharts",
      "Tailwind CSS",
    ],

    image: "images/projects/worklens-logo.webp",
    imageAlt: "WorkLens AI — Workforce Risk Analytics. Layoff risk among 20,000 profiles. High 6,797, medium 6,601, low 6,602.",

    github: "https://github.com/Mr-NILESH-KUMAR/WorkLens-AI",
    demo: "https://work-lens-ai.vercel.app/",
  },

  {
    id: "fake-news-detector",
    title: "Fake News Detector",
    category: "Natural Language Processing",

    description:
      "A machine learning model that classifies news headlines using natural language processing and statistical learning.",

    problem:
      "The rapid spread of misleading news makes it difficult to assess the reliability of online information.",

    solution:
      "A text classification model that identifies patterns associated with real and fake news headlines.",

    implementation:
      "Processed a dataset of over 23,000 articles using NLTK, extracted features with TF-IDF and trained a Logistic Regression model.",

    features: [
      "Text preprocessing",
      "TF-IDF feature extraction",
      "News headline classification",
      "87.16% accuracy on 4,640 test headlines",
    ],

    technologies: [
      "Python",
      "NLTK",
      "Pandas",
      "Scikit-learn",
      "TF-IDF",
      "Jupyter Notebook",
    ],

    image: "images/projects/fake-news.svg",
    imageAlt: "The model correctly classified 729 fake and 3,315 real headlines out of 4,640 test cases.",

    github: "https://github.com/Mr-NILESH-KUMAR/fake-news-detector",
  },

  {
    id: "spendly",
    title: "Spendly",
    category: "Full Stack Development",

    description:
      "A personal expense management application that helps users track daily spending and organise financial records.",

    problem:
      "Managing daily expenses manually makes it difficult to maintain organised financial records.",

    solution:
      "A web application that allows users to record expenses and organise their spending into categories.",

    implementation:
      "Built using Flask and Jinja2 for server-side rendering, with JavaScript for interactive features and Pytest for testing.",

    features: [
      "Expense tracking",
      "Category-based organisation",
      "Financial record management",
    ],

    technologies: [
      "Python",
      "Flask",
      "Werkzeug",
      "Jinja2",
      "HTML",
      "CSS",
      "JavaScript",
      "Pytest",
    ],

    image: "images/projects/spendly.svg",
    imageAlt: "Spendly sample for March 2026. Bills lead the four categories shown at ₹4,500, followed by food at ₹3,200.",

    github: "https://github.com/Mr-NILESH-KUMAR/Kharch",
  },
];

export const upcomingProjects: Project[] = [];

import type { IconType } from "react-icons";
import { FaJava, FaCss3Alt } from "react-icons/fa";
import { VscVscode, VscTerminal } from "react-icons/vsc";

import {
  SiC, SiCplusplus, SiPython, SiJavascript, SiHtml5,
  SiReact, SiNextdotjs, SiNodedotjs, SiExpress, SiFlask,
  SiFastapi, SiBootstrap, SiTailwindcss, SiJinja,
  SiScikitlearn, SiPytorch, SiNumpy, SiPandas,
  SiMongodb, SiMysql, SiGit, SiGithub, SiRender,
  SiJupyter, SiPytest,
} from "react-icons/si";

import {
  LuChartLine, LuWrench, LuNetwork, LuLanguages,
  LuFileText, LuBookOpen, LuBrain, LuGitBranch,
  LuChartSpline, LuChartScatter, LuSearch, LuChartPie,
  LuListTree, LuWorkflow, LuTable, LuBlocks,
  LuClock, LuDatabase, LuCpu,
} from "react-icons/lu";

export interface Skill {
  name: string;
  icon: IconType;
}

export interface SkillGroup {
  category: string;
  skills: Skill[];
}

export const skillGroups: SkillGroup[] = [
  {
    category: "Languages",
    skills: [
      { name: "C", icon: SiC },
      { name: "C++", icon: SiCplusplus },
      { name: "Java", icon: FaJava },
      { name: "Python", icon: SiPython },
      { name: "JavaScript", icon: SiJavascript },
    ],
  },

  {
    category: "Web",
    skills: [
      { name: "HTML", icon: SiHtml5 },
      { name: "CSS", icon: FaCss3Alt },
      { name: "React", icon: SiReact },
      { name: "Next.js", icon: SiNextdotjs },
      { name: "Node.js", icon: SiNodedotjs },
      { name: "Express.js", icon: SiExpress },
      { name: "Flask", icon: SiFlask },
      { name: "FastAPI", icon: SiFastapi },
      { name: "Bootstrap", icon: SiBootstrap },
      { name: "Tailwind CSS", icon: SiTailwindcss },
      { name: "Recharts", icon: LuChartLine },
      { name: "Jinja2", icon: SiJinja },
      { name: "Werkzeug", icon: LuWrench },
      { name: "REST APIs", icon: LuNetwork },
    ],
  },

  {
    category: "AI & Data",
    skills: [
      { name: "NLP", icon: LuLanguages },
      { name: "TF-IDF", icon: LuFileText },
      { name: "NLTK", icon: LuBookOpen },
      { name: "scikit-learn", icon: SiScikitlearn },
      { name: "PyTorch", icon: SiPytorch },
      { name: "Reinforcement Learning", icon: LuBrain },
      { name: "CatBoost", icon: LuGitBranch },
      { name: "NumPy", icon: SiNumpy },
      { name: "pandas", icon: SiPandas },
      { name: "Matplotlib", icon: LuChartSpline },
      { name: "Seaborn", icon: LuChartScatter },
      { name: "Data Analysis", icon: LuSearch },
      { name: "Data Visualisation", icon: LuChartPie },
    ],
  },

  {
    category: "Databases & Tools",
    skills: [
      { name: "MongoDB", icon: SiMongodb },
      { name: "MySQL", icon: SiMysql },
      { name: "Git", icon: SiGit },
      { name: "GitHub", icon: SiGithub },
      { name: "VS Code", icon: VscVscode },
      { name: "Terminal", icon: VscTerminal },
      { name: "Render", icon: SiRender },
      { name: "Jupyter", icon: SiJupyter },
      { name: "pytest", icon: SiPytest },
    ],
  },

  {
    category: "Core CS",
    skills: [
      { name: "Data Structures", icon: LuListTree },
      { name: "Algorithms", icon: LuWorkflow },
      { name: "Dynamic Programming", icon: LuTable },
      { name: "OOP", icon: LuBlocks },
      { name: "Time & Space Complexity", icon: LuClock },
      { name: "DBMS", icon: LuDatabase },
      { name: "Operating Systems", icon: LuCpu },
    ],
  },
];
// Shared types for all assessments

export interface UserData {
  name: string;
  age: string;
}

export interface Answer {
  questionId: number;
  value: number;
}

export interface Question {
  id: number;
  category: string;
  text: string;
  tip: string;
}

export interface AnswerOption {
  value: number;
  label: string;
  color: string;
}

export interface CategoryConfig {
  key: string;
  label: string;
  color: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
  gradient: string;
}

export interface AssessmentConfig {
  id: string;
  name: string;
  fullName: string;
  description: string;
  shortDescription: string;
  icon: string;
  color: string;
  bgColor: string;
  gradient: string;
  duration: string;
  questions: Question[];
  categories: CategoryConfig[];
  answerOptions: AnswerOption[];
  ageRange: { min: number; max: number };
  features: {
    icon: string;
    title: string;
    description: string;
  }[];
}

export type TestStage = "start" | "questions" | "unlock" | "result";

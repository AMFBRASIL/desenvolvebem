// Export all assessment configurations
export * from "./tdah";
export * from "./tea";
export * from "./dislexia";
export * from "./ansiedade";
export * from "./discalculia";
export * from "./superdotacao";
export * from "./apraxia";
export * from "./tdl";
export * from "./disgrafia";
export * from "./tpas";
export * from "./tpv";
export * from "./tdc";

import { tdahQuestions, tdahAnswerOptions, tdahCategories, tdahConfig } from "./tdah";
import { teaQuestions, teaAnswerOptions, teaCategories, teaConfig } from "./tea";
import { dislexiaQuestions, dislexiaAnswerOptions, dislexiaCategories, dislexiaConfig } from "./dislexia";
import { ansiedadeQuestions, ansiedadeAnswerOptions, ansiedadeCategories, ansiedadeConfig } from "./ansiedade";
import { discalculiaQuestions, discalculiaAnswerOptions, discalculiaCategories, discalculiaConfig } from "./discalculia";
import { superdotacaoQuestions, superdotacaoAnswerOptions, superdotacaoCategories, superdotacaoConfig } from "./superdotacao";
import { apraxiaQuestions, apraxiaAnswerOptions, apraxiaCategories, apraxiaConfig } from "./apraxia";
import { tdlQuestions, tdlAnswerOptions, tdlCategories, tdlConfig } from "./tdl";
import { disgrafiaQuestions, disgrafiaAnswerOptions, disgrafiaCategories, disgrafiaConfig } from "./disgrafia";
import { tpasQuestions, tpasAnswerOptions, tpasCategories, tpasConfig } from "./tpas";
import { tpvQuestions, tpvAnswerOptions, tpvCategories, tpvConfig } from "./tpv";
import { tdcQuestions, tdcAnswerOptions, tdcCategories, tdcConfig } from "./tdc";

export const assessmentData = {
  tdah: { questions: tdahQuestions, answerOptions: tdahAnswerOptions, categories: tdahCategories, config: tdahConfig },
  tea: { questions: teaQuestions, answerOptions: teaAnswerOptions, categories: teaCategories, config: teaConfig },
  dislexia: { questions: dislexiaQuestions, answerOptions: dislexiaAnswerOptions, categories: dislexiaCategories, config: dislexiaConfig },
  ansiedade: { questions: ansiedadeQuestions, answerOptions: ansiedadeAnswerOptions, categories: ansiedadeCategories, config: ansiedadeConfig },
  discalculia: { questions: discalculiaQuestions, answerOptions: discalculiaAnswerOptions, categories: discalculiaCategories, config: discalculiaConfig },
  superdotacao: { questions: superdotacaoQuestions, answerOptions: superdotacaoAnswerOptions, categories: superdotacaoCategories, config: superdotacaoConfig },
  apraxia: { questions: apraxiaQuestions, answerOptions: apraxiaAnswerOptions, categories: apraxiaCategories, config: apraxiaConfig },
  tdl: { questions: tdlQuestions, answerOptions: tdlAnswerOptions, categories: tdlCategories, config: tdlConfig },
  disgrafia: { questions: disgrafiaQuestions, answerOptions: disgrafiaAnswerOptions, categories: disgrafiaCategories, config: disgrafiaConfig },
  tpas: { questions: tpasQuestions, answerOptions: tpasAnswerOptions, categories: tpasCategories, config: tpasConfig },
  tpv: { questions: tpvQuestions, answerOptions: tpvAnswerOptions, categories: tpvCategories, config: tpvConfig },
  tdc: { questions: tdcQuestions, answerOptions: tdcAnswerOptions, categories: tdcCategories, config: tdcConfig },
};

export type AssessmentType = keyof typeof assessmentData;

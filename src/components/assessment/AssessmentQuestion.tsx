import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, Lightbulb, CheckCircle } from "lucide-react";
import { Question, AnswerOption, CategoryConfig } from "@/types/assessment";

interface AssessmentQuestionProps {
  question: Question;
  questionNumber: number;
  totalQuestions: number;
  selectedValue?: number;
  onAnswer: (value: number) => void;
  onNext: () => void;
  onPrevious: () => void;
  isFirst: boolean;
  isLast: boolean;
  answerOptions: AnswerOption[];
  categories: CategoryConfig[];
  gradientClass: string;
}

const AssessmentQuestion = ({
  question,
  questionNumber,
  totalQuestions,
  selectedValue,
  onAnswer,
  onNext,
  onPrevious,
  isFirst,
  isLast,
  answerOptions,
  categories,
  gradientClass,
}: AssessmentQuestionProps) => {
  const handleAnswerClick = (value: number) => {
    onAnswer(value);
    setTimeout(() => {
      onNext();
    }, 300);
  };

  const getCategoryInfo = (categoryKey: string) => {
    const category = categories.find((c) => c.key === categoryKey);
    if (category) {
      return { label: category.label, color: `${category.bgColor} ${category.textColor}` };
    }
    return { label: categoryKey, color: "bg-gray-100 text-gray-700" };
  };

  const categoryInfo = getCategoryInfo(question.category);

  // Calculate which part of the test we're in
  const partNumber = Math.ceil(questionNumber / Math.ceil(totalQuestions / categories.length));

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      transition={{ duration: 0.3 }}
      className="min-h-[calc(100vh-12rem)] flex items-center justify-center py-8"
    >
      <div className="container mx-auto px-4">
        <div className="max-w-3xl mx-auto">
          {/* Category Badge */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="flex justify-center mb-6"
          >
            <span className={`px-4 py-1.5 rounded-full text-sm font-medium ${categoryInfo.color}`}>
              {categoryInfo.label} (Parte {partNumber})
            </span>
          </motion.div>

          {/* Question Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-card border border-border rounded-3xl p-8 md:p-10 shadow-soft mb-6"
          >
            {/* Question Number */}
            <div className="flex items-center justify-center mb-6">
              <div className={`w-12 h-12 rounded-full bg-gradient-to-br ${gradientClass} flex items-center justify-center text-white font-bold text-lg shadow-glow`}>
                {questionNumber}
              </div>
            </div>

            {/* Question Text */}
            <h2 className="text-xl md:text-2xl font-semibold text-foreground text-center leading-relaxed mb-8">
              {question.text}
            </h2>

            {/* Answer Options */}
            <div className="space-y-3">
              {answerOptions.map((option, index) => (
                <motion.button
                  key={option.value}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + index * 0.05 }}
                  onClick={() => handleAnswerClick(option.value)}
                  className={`w-full p-4 rounded-xl border-2 transition-all duration-200 flex items-center gap-4 text-left group hover:scale-[1.02] ${
                    selectedValue === option.value
                      ? `${option.color} border-current shadow-md`
                      : "bg-muted/30 border-border hover:border-primary/50 hover:bg-muted/50"
                  }`}
                >
                  <div
                    className={`w-8 h-8 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                      selectedValue === option.value
                        ? "border-current bg-current/20"
                        : "border-muted-foreground/30 group-hover:border-primary/50"
                    }`}
                  >
                    {selectedValue === option.value ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : (
                      <span className="text-sm font-medium text-muted-foreground">
                        {option.value}
                      </span>
                    )}
                  </div>
                  <span
                    className={`font-medium ${
                      selectedValue === option.value ? "" : "text-foreground"
                    }`}
                  >
                    {option.label}
                  </span>
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* Tip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3 mb-8"
          >
            <Lightbulb className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-amber-800">
              <strong>Dica:</strong> {question.tip}
            </p>
          </motion.div>

          {/* Navigation */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="flex justify-between items-center gap-4"
          >
            <Button
              variant="outline"
              size="lg"
              onClick={onPrevious}
              disabled={isFirst}
              className="flex-1 max-w-[200px]"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Anterior
            </Button>

            <div className="flex-1 flex justify-center">
              <div className="flex gap-1.5">
                {Array.from({ length: Math.min(totalQuestions, 20) }).map((_, i) => {
                  const actualIndex = totalQuestions > 20 
                    ? Math.floor(i * totalQuestions / 20)
                    : i;
                  return (
                    <div
                      key={i}
                      className={`w-2 h-2 rounded-full transition-all ${
                        actualIndex === questionNumber - 1
                          ? `bg-gradient-to-r ${gradientClass} w-6`
                          : actualIndex < questionNumber - 1
                          ? "bg-primary/50"
                          : "bg-muted"
                      }`}
                    />
                  );
                })}
              </div>
            </div>

            <Button
              variant="hero"
              size="lg"
              onClick={onNext}
              disabled={selectedValue === undefined}
              className={`flex-1 max-w-[200px] bg-gradient-to-r ${gradientClass}`}
            >
              {isLast ? "Ver Resultado" : "Próxima"}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default AssessmentQuestion;

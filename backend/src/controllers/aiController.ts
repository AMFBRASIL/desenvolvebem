import { Request, Response } from 'express';
import { asyncHandler } from '../middleware/errorHandler';
import { AssessmentModel, AssessmentTypeModel } from '../models/Assessment';
import { generateAssessmentReport } from '../services/openaiService';

/**
 * Generate AI report for an assessment
 * This should be called after payment is confirmed
 */
export const generateAssessmentAIReport = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.id;
  const userRole = (req as any).user.role?.slug;
  const { id } = req.params;

  const assessment = await AssessmentModel.findById(parseInt(id));
  
  if (!assessment) {
    return res.status(404).json({ success: false, error: 'Assessment not found' });
  }

  // Verify ownership - admins can access any assessment
  const isAdmin = userRole === 'admin';
  if (!isAdmin && Number(assessment.user_id) !== Number(userId)) {
    return res.status(403).json({ success: false, error: 'Access denied' });
  }

  // Check if assessment is paid
  if (!assessment.is_paid) {
    return res.status(400).json({ 
      success: false, 
      error: 'Assessment must be paid before generating AI report' 
    });
  }

  // Check if report already exists
  if (assessment.ai_report) {
    return res.json({
      success: true,
      data: {
        report: assessment.ai_report,
        cached: true,
      },
    });
  }

  // Get assessment type
  const assessmentType = await AssessmentTypeModel.findById(assessment.assessment_type_id);
  if (!assessmentType) {
    return res.status(404).json({ success: false, error: 'Assessment type not found' });
  }

  // Get answers
  const answers = await AssessmentModel.getAnswers(assessment.id);

  if (!answers || answers.length === 0) {
    return res.status(400).json({ 
      success: false, 
      error: 'No answers found for this assessment' 
    });
  }

  // Parse user data
  let userData: { name: string; age: string } = { name: 'Participante', age: 'N/A' };
  if (assessment.user_data) {
    try {
      const parsed = typeof assessment.user_data === 'string' 
        ? JSON.parse(assessment.user_data) 
        : assessment.user_data;
      userData = {
        name: parsed.name || 'Participante',
        age: parsed.age || 'N/A',
      };
    } catch (error) {
      console.error('Error parsing user_data:', error);
    }
  }

  try {
    // Generate AI report
    const aiReport = await generateAssessmentReport({
      assessment,
      assessmentType: {
        name: assessmentType.name,
        full_name: assessmentType.full_name,
        description: assessmentType.description || undefined,
      },
      answers,
      userData,
    });

    // Save report to database
    await AssessmentModel.update(assessment.id, {
      ai_report: aiReport,
    });

    res.json({
      success: true,
      data: {
        report: aiReport,
        cached: false,
      },
    });
  } catch (error: any) {
    console.error('Error generating AI report:', error);
    res.status(500).json({
      success: false,
      error: error.message || 'Error generating AI report',
    });
  }
});

/**
 * Get AI report for an assessment (if already generated)
 */
export const getAssessmentAIReport = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.id;
  const userRole = (req as any).user.role?.slug;
  const { id } = req.params;

  const assessment = await AssessmentModel.findById(parseInt(id));
  
  if (!assessment) {
    return res.status(404).json({ success: false, error: 'Assessment not found' });
  }

  // Verify ownership - admins can access any assessment
  const isAdmin = userRole === 'admin';
  if (!isAdmin && Number(assessment.user_id) !== Number(userId)) {
    return res.status(403).json({ success: false, error: 'Access denied' });
  }

  // Check if assessment is paid (admins can see even if not paid)
  if (!isAdmin && !assessment.is_paid) {
    return res.status(400).json({ 
      success: false, 
      error: 'Assessment must be paid to view AI report' 
    });
  }

  if (!assessment.ai_report) {
    return res.status(404).json({ 
      success: false, 
      error: 'AI report not generated yet. Please generate it first.' 
    });
  }

  res.json({
    success: true,
    data: {
      report: assessment.ai_report,
    },
  });
});

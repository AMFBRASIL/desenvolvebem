import { Request, Response } from 'express';
import { AssessmentModel, AssessmentTypeModel, ChildModel } from '../models/Assessment';
import { createPaymentPreference, createPixPayment } from '../services/mercadoPago';
import { asyncHandler } from '../middleware/errorHandler';
import { generateAssessmentReport, getAssessmentRecommendation as getAIRecommendation } from '../services/openaiService';
import { sendAssessmentReportEmail } from '../services/emailService';
import { UserModel } from '../models/User';
import pool from '../config/database';

/**
 * Generate AI report asynchronously (non-blocking)
 */
async function generateAIReportAsync(assessmentId: number): Promise<void> {
  // LOG IMEDIATO - deve aparecer assim que a função é chamada
  console.log('\n');
  console.log('████████████████████████████████████████████████████████████████████████████');
  console.log('████████████████████████████████████████████████████████████████████████████');
  console.log(`████ [AI Report] 🚀 FUNÇÃO CHAMADA - Assessment ID: ${assessmentId} ████`);
  console.log('████████████████████████████████████████████████████████████████████████████');
  console.log('████████████████████████████████████████████████████████████████████████████');
  console.log(`[AI Report] Timestamp: ${new Date().toISOString()}`);
  console.log(`[AI Report] Function: generateAIReportAsync`);
  console.log(`[AI Report] Parameter: assessmentId = ${assessmentId}`);
  console.log(`[AI Report] Stack trace:`, new Error().stack?.split('\n').slice(1, 4).join('\n'));
  console.log('');
  
  // Verificar se OpenAI está configurado ANTES de começar
  const { config } = await import('../config/env');
  console.log(`[AI Report] Verificando configuração OpenAI...`);
  console.log(`[AI Report] API Key exists:`, !!config.openai.apiKey);
  console.log(`[AI Report] API Key length:`, config.openai.apiKey?.length || 0);
  
  if (!config.openai.apiKey) {
    console.error(`[AI Report] ❌ OpenAI API Key NÃO CONFIGURADA!`);
    console.error(`[AI Report] A geração de relatório será pulada.`);
    return;
  }
  
  try {
    console.log(`[AI Report] Step 1: Fetching assessment ${assessmentId} from database...`);
    const assessment = await AssessmentModel.findById(assessmentId);
    if (!assessment) {
      console.error(`[AI Report] ❌ Assessment ${assessmentId} not found in database`);
      return;
    }
    console.log(`[AI Report] ✅ Assessment found:`, {
      id: assessment.id,
      status: assessment.status,
      has_ai_report: !!assessment.ai_report,
      ai_report_length: assessment.ai_report?.length || 0,
    });
    
    if (assessment.ai_report) {
      console.log(`[AI Report] ⚠️  Assessment ${assessmentId} already has a report (${assessment.ai_report.length} chars)`);
      return; // Already has report
    }

    console.log(`[AI Report] Step 2: Fetching assessment type (ID: ${assessment.assessment_type_id})...`);
    const assessmentType = await AssessmentTypeModel.findById(assessment.assessment_type_id);
    if (!assessmentType) {
      console.error(`[AI Report] ❌ Assessment type not found for assessment ${assessmentId}`);
      return;
    }
    console.log(`[AI Report] ✅ Assessment type found:`, {
      id: assessmentType.id,
      name: assessmentType.name,
      full_name: assessmentType.full_name,
    });

    console.log(`[AI Report] Step 3: Fetching answers for assessment ${assessmentId}...`);
    const answers = await AssessmentModel.getAnswers(assessment.id);
    if (!answers || answers.length === 0) {
      console.error(`[AI Report] ❌ No answers found for assessment ${assessmentId}`);
      return;
    }
    console.log(`[AI Report] ✅ Found ${answers.length} answers for assessment ${assessmentId}`);
    console.log(`[AI Report] Sample answers:`, answers.slice(0, 3).map(a => ({
      question_id: a.question_id,
      answer_value: a.answer_value,
      category: a.category,
    })));

    console.log(`[AI Report] Step 4: Parsing user data...`);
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
        console.log(`[AI Report] ✅ User data parsed:`, userData);
      } catch (error) {
        console.error(`[AI Report] ⚠️  Error parsing user_data:`, error);
        console.log(`[AI Report] Using default user data`);
      }
    } else {
      console.log(`[AI Report] ⚠️  No user_data found, using defaults`);
    }

    console.log(`\n[AI Report] Step 5: Calling OpenAI API for assessment ${assessmentId}...`);
    console.log(`[AI Report] ──────────────────────────────────────────────────────`);
    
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

    console.log(`\n[AI Report] Step 6: Report generated successfully!`);
    console.log(`[AI Report] Report length: ${aiReport.length} characters`);
    console.log(`[AI Report] Report preview (first 150 chars):`);
    console.log(`"${aiReport.substring(0, 150)}..."`);
    
    console.log(`\n[AI Report] Step 7: Saving report to database for assessment ${assessmentId}...`);
    console.log(`[AI Report] Executing UPDATE query...`);

    const updateResult = await AssessmentModel.update(assessment.id, {
      ai_report: aiReport,
    });

    console.log(`[AI Report] Update query executed`);
    console.log(`[AI Report] Step 8: Verifying report was saved...`);

    // Wait a bit to ensure database commit
    await new Promise(resolve => setTimeout(resolve, 500));

    // Verify the report was saved
    const updatedAssessment = await AssessmentModel.findById(assessment.id);
    if (updatedAssessment?.ai_report) {
      console.log(`\n╔══════════════════════════════════════════════════════════════╗`);
      console.log(`║ [AI Report] ✅ SUCCESS! Report saved for assessment ${assessmentId}`);
      console.log(`║ Report length: ${updatedAssessment.ai_report.length} characters`);
      console.log(`║ Report preview: ${updatedAssessment.ai_report.substring(0, 100)}...`);
      console.log(`╚══════════════════════════════════════════════════════════════╝\n`);
    } else {
      console.error(`\n╔══════════════════════════════════════════════════════════════╗`);
      console.error(`║ [AI Report] ❌ ERROR! Report NOT saved for assessment ${assessmentId}`);
      console.error(`║ Field ai_report is still NULL after update`);
      console.error(`║ Update result:`, updateResult);
      console.error(`║ Updated assessment:`, {
        id: updatedAssessment?.id,
        has_ai_report: !!updatedAssessment?.ai_report,
      });
      console.error(`╚══════════════════════════════════════════════════════════════╝\n`);
      
      // Try direct SQL update as fallback
      console.log(`[AI Report] Attempting direct SQL update as fallback...`);
      try {
        const pool = (await import('../config/database')).default;
        await pool.query(
          'UPDATE assessments SET ai_report = ? WHERE id = ?',
          [aiReport, assessment.id]
        );
        console.log(`[AI Report] Direct SQL update executed`);
        
        // Verify again
        const recheck = await AssessmentModel.findById(assessment.id);
        if (recheck?.ai_report) {
          console.log(`[AI Report] ✅ Direct SQL update successful!`);
        } else {
          console.error(`[AI Report] ❌ Direct SQL update also failed`);
        }
      } catch (sqlError: any) {
        console.error(`[AI Report] ❌ Direct SQL update error:`, sqlError.message);
      }
    }
  } catch (error: any) {
    console.error(`\n╔══════════════════════════════════════════════════════════════╗`);
    console.error(`║ [AI Report] ❌ ERROR generating AI report for assessment ${assessmentId}`);
    console.error(`╚══════════════════════════════════════════════════════════════╝`);
    console.error(`[AI Report] Error type:`, error.constructor.name);
    console.error(`[AI Report] Error message:`, error.message);
    console.error(`[AI Report] Error code:`, error.code);
    if (error.stack) {
      console.error(`[AI Report] Error stack:`);
      console.error(error.stack);
    }
    console.error(`\n`);
    // Don't throw - this is async and shouldn't block assessment save
  }
}

// Get all assessment types
export const getAssessmentTypes = asyncHandler(async (req: Request, res: Response) => {
  const types = await AssessmentTypeModel.findAll();
  res.json({ success: true, data: types });
});

// Get assessment type by slug
export const getAssessmentTypeBySlug = asyncHandler(async (req: Request, res: Response) => {
  const { slug } = req.params;
  const type = await AssessmentTypeModel.findBySlug(slug);
  
  if (!type) {
    return res.status(404).json({ success: false, error: 'Assessment type not found' });
  }
  
  res.json({ success: true, data: type });
});

// Create a public assessment (without authentication)
export const createPublicAssessment = asyncHandler(async (req: Request, res: Response) => {
  const { assessment_type_slug, child_id, user_data } = req.body;

  // Get assessment type
  const assessmentType = await AssessmentTypeModel.findBySlug(assessment_type_slug);
  if (!assessmentType) {
    return res.status(404).json({ success: false, error: 'Assessment type not found' });
  }

  let childId = child_id;
  
  // Create a temporary child if not provided (for public assessments)
  if (!childId) {
    const childData: any = {
      name: user_data?.name || 'Temporário',
      birth_date: new Date(),
      gender: 'other',
      parent_id: null,
      professional_id: null,
      school_id: null,
    };

    const child = await ChildModel.create(childData);
    childId = child.id;
  }

  // Create assessment WITHOUT user_id (NULL) for public assessments
  const assessment = await AssessmentModel.create({
    assessment_type_id: assessmentType.id,
    child_id: childId,
    user_id: null, // NULL for public assessments - no user authentication
    user_data,
  });

  res.status(201).json({ success: true, data: assessment });
});

// Create a new assessment (authenticated)
export const createAssessment = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.id;
  const { assessment_type_slug, child_id, user_data } = req.body;

  // Get assessment type
  const assessmentType = await AssessmentTypeModel.findBySlug(assessment_type_slug);
  if (!assessmentType) {
    return res.status(404).json({ success: false, error: 'Assessment type not found' });
  }

  // Verify child belongs to user (if child_id provided)
  const userRole = (req as any).user.role?.slug;
  let childId = child_id;
  if (childId) {
    const child = await ChildModel.findById(childId);
    if (!child) {
      return res.status(404).json({ success: false, error: 'Child not found' });
    }
    
    // Check access based on user role
    if (userRole === 'admin') {
      // Admin can access any child
    } else if (userRole === 'professional') {
      // Professional can access if:
      // 1. child.professional_id = userId
      // 2. child has assessments created by this professional
      const [assessmentRows]: any = await pool.query(
        `SELECT COUNT(*) as count FROM assessments WHERE child_id = ? AND user_id = ?`,
        [childId, userId]
      );
      const hasAssessment = assessmentRows[0]?.count > 0;
      
      if (child.professional_id !== userId && !hasAssessment) {
        return res.status(403).json({ success: false, error: 'Access denied. This patient is not linked to you.' });
      }
    } else if (userRole === 'school') {
      // School can access if:
      // 1. child.school_id = userId
      // 2. child has assessments created by this school
      const [assessmentRows]: any = await pool.query(
        `SELECT COUNT(*) as count FROM assessments WHERE child_id = ? AND user_id = ?`,
        [childId, userId]
      );
      const hasAssessment = assessmentRows[0]?.count > 0;
      
      if (child.school_id !== userId && !hasAssessment) {
        return res.status(403).json({ success: false, error: 'Access denied. This student is not linked to you.' });
      }
    } else {
      // Parent can only access their own children
      if (child.parent_id !== userId) {
        return res.status(403).json({ success: false, error: 'Child not found or access denied' });
      }
    }
  } else {
    // Create a temporary child if not provided
    // Determine if user is a professional, school, or parent
    let childData: any = {
      name: user_data?.name || 'Temporário',
      birth_date: new Date(),
      gender: 'other',
    };

    if (userRole === 'professional') {
      // Professional creating a patient - ONLY set professional_id
      childData.parent_id = null;
      childData.professional_id = userId;
      childData.school_id = null;
    } else if (userRole === 'school') {
      // School creating a student - ONLY set school_id
      childData.parent_id = null;
      childData.professional_id = null;
      childData.school_id = userId;
    } else {
      // Regular parent creating their child
      childData.parent_id = userId;
      childData.professional_id = null;
      childData.school_id = null;
    }

    const child = await ChildModel.create(childData);
    childId = child.id;
  }

  // Create assessment (access code will be generated automatically)
  const assessment = await AssessmentModel.create({
    assessment_type_id: assessmentType.id,
    child_id: childId,
    user_id: userId,
    user_data,
  });

  res.status(201).json({ success: true, data: assessment });
});

// Get user's assessments
export const getUserAssessments = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.id;
  const userRole = (req as any).user.role?.slug;
  const childId = req.query.child_id ? parseInt(req.query.child_id as string) : undefined;
  
  // If admin, return all assessments
  if (userRole === 'admin') {
    const assessments = await AssessmentModel.findAll();
    return res.json({ success: true, data: assessments });
  }
  
  // For schools: get all assessments for children linked to this school via school_id
  if (userRole === 'school') {
    const assessments = await AssessmentModel.findBySchoolId(userId, childId);
    return res.json({ success: true, data: assessments });
  }
  
  // Otherwise, return only user's assessments (created by this user)
  const assessments = await AssessmentModel.findByUserId(userId, childId);
  res.json({ success: true, data: assessments });
});

// Get assessment by ID
// Get assessment by code (public endpoint for consultation)
export const getAssessmentByCode = asyncHandler(async (req: Request, res: Response) => {
  const { code } = req.params;

  if (!code || code.trim().length === 0) {
    return res.status(400).json({ success: false, error: 'Código inválido' });
  }

  // Try to find by access_code first (e.g., TDAH-2026-001)
  let assessment = await AssessmentModel.findByAccessCode(code.trim().toUpperCase());
  
  // If not found by access_code, try by ID (backward compatibility)
  if (!assessment) {
    const assessmentId = parseInt(code);
    if (!isNaN(assessmentId) && assessmentId > 0) {
      assessment = await AssessmentModel.findById(assessmentId);
    }
  }
  
  if (!assessment) {
    return res.status(404).json({ success: false, error: 'Triagem não encontrada. Verifique o código informado.' });
  }

  // Validate assessment conditions
  if (assessment.status !== 'completed') {
    return res.status(400).json({ 
      success: false, 
      error: 'Esta triagem ainda não foi finalizada',
      status: assessment.status 
    });
  }

  if (!assessment.is_paid) {
    return res.status(400).json({ 
      success: false, 
      error: 'Esta triagem ainda não foi paga' 
    });
  }

  if (!assessment.paid_at) {
    return res.status(400).json({ 
      success: false, 
      error: 'Data de pagamento não encontrada' 
    });
  }

  if (!assessment.payment_transaction_id) {
    return res.status(400).json({ 
      success: false, 
      error: 'ID de transação não encontrado' 
    });
  }

  // All validations passed - return assessment with answers
  const answers = await AssessmentModel.getAnswers(assessment.id);

  res.json({ success: true, data: { ...assessment, answers } });
});

// Get assessment by ID (public - no authentication required)
export const getAssessmentByIdPublic = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const assessment = await AssessmentModel.findById(parseInt(id));
  
  if (!assessment) {
    return res.status(404).json({ success: false, error: 'Assessment not found' });
  }

  // No ownership verification for public access
  // Get answers
  const answers = await AssessmentModel.getAnswers(assessment.id);

  // Get assessment type details
  let assessmentType = null;
  const type = await AssessmentTypeModel.findById(assessment.assessment_type_id);
  if (type) {
    assessmentType = {
      id: type.id,
      slug: type.slug,
      name: type.name,
      full_name: type.full_name,
      price: type.price,
    };
  }
  
  // Get child name
  let childName = null;
  let childBirthDate = null;
  if (assessment.child_id) {
    const child = await ChildModel.findById(assessment.child_id);
    if (child) {
      childName = child.name;
      childBirthDate = child.birth_date;
    }
  }

  // Build response with all related data
  const responseData: any = {
    ...assessment,
    answers,
    assessment_type: assessmentType,
    child_name: childName,
    child_birth_date: childBirthDate,
  };

  res.json({ success: true, data: responseData });
});

export const getAssessmentById = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.id;
  const userRole = (req as any).user.role?.slug;
  const { id } = req.params;

  const assessment = await AssessmentModel.findById(parseInt(id));
  
  if (!assessment) {
    return res.status(404).json({ success: false, error: 'Assessment not found' });
  }

  // Debug: Log IDs for troubleshooting
  console.log('[getAssessmentById] Debug info:', {
    assessment_id: assessment.id,
    assessment_user_id: assessment.user_id,
    assessment_user_id_type: typeof assessment.user_id,
    current_user_id: userId,
    current_user_id_type: typeof userId,
    user_role: userRole,
    is_admin: userRole === 'admin',
    ids_match: Number(assessment.user_id) === Number(userId),
  });

  // Verify ownership - admins can see any assessment
  // Public assessments (user_id is NULL) cannot be accessed via this authenticated route
  const isAdmin = userRole === 'admin';
  if (!isAdmin) {
    // If assessment has no user_id (public), deny access via authenticated route
    if (assessment.user_id === null) {
      console.log('[getAssessmentById] Access denied: Public assessment cannot be accessed via authenticated route');
      return res.status(403).json({ success: false, error: 'Access denied. Use public consultation endpoint.' });
    }
    // If assessment belongs to another user, deny access
    if (Number(assessment.user_id) !== Number(userId)) {
      console.log('[getAssessmentById] Access denied:', {
        assessment_user_id: assessment.user_id,
        requested_user_id: userId,
        is_admin: false,
      });
      return res.status(403).json({ success: false, error: 'Access denied' });
    }
  }

  // Get answers
  const answers = await AssessmentModel.getAnswers(assessment.id);

  // Get assessment type details (including price) - try from assessment first, then fetch if needed
  let assessmentType = null;
  if ((assessment as any).assessment_type_name) {
    // Data already included from JOIN in findById
    assessmentType = {
      id: assessment.assessment_type_id,
      slug: (assessment as any).assessment_type_slug,
      name: (assessment as any).assessment_type_name,
      full_name: (assessment as any).assessment_type_full_name,
      price: (assessment as any).assessment_type_price || 29.90,
    };
  } else {
    // Fetch if not included
    const type = await AssessmentTypeModel.findById(assessment.assessment_type_id);
    if (type) {
      assessmentType = {
        id: type.id,
        slug: type.slug,
        name: type.name,
        full_name: type.full_name,
        price: type.price,
      };
    }
  }
  
  // Get child name - try from assessment first, then fetch if needed
  let childName = (assessment as any).child_name;
  let childBirthDate = (assessment as any).child_birth_date;
  
  if (!childName && assessment.child_id) {
    const child = await ChildModel.findById(assessment.child_id);
    if (child) {
      childName = child.name;
      childBirthDate = child.birth_date;
    }
  }

  // Build response with all related data
  const responseData: any = {
    ...assessment,
    answers,
    assessment_type: assessmentType,
    child_name: childName,
    child_birth_date: childBirthDate,
  };

  res.json({ success: true, data: responseData });
});

// Save assessment answers
// Helper function to save answers and generate AI report
async function saveAnswersAndGenerateReport(
  assessmentId: number,
  data: {
    answers?: any[];
    time_spent_seconds?: number;
    score?: number;
    total_score?: number;
    percentage?: number;
    risk_level?: 'low' | 'moderate' | 'elevated' | 'high';
  }
): Promise<void> {
  const { answers, time_spent_seconds, score, total_score, percentage, risk_level } = data;

  // Save answers
  if (answers && Array.isArray(answers)) {
    await AssessmentModel.saveAnswers(assessmentId, answers);
  }

  // Update assessment
  const updateData: any = {
    status: 'pending',
    completed_at: new Date(),
  };

  if (time_spent_seconds !== undefined) updateData.time_spent_seconds = time_spent_seconds;
  if (score !== undefined) updateData.score = score;
  if (total_score !== undefined) updateData.total_score = total_score;
  if (percentage !== undefined) updateData.percentage = percentage;
  if (risk_level !== undefined) updateData.risk_level = risk_level;

  await AssessmentModel.update(assessmentId, updateData);

  // Generate AI report asynchronously
  console.log(`[Assessment Controller] 🚀 Iniciando geração de relatório IA para assessment ${assessmentId}`);
  generateAIReportAsync(assessmentId).catch(error => {
    console.error(`[Assessment Controller] ❌ Erro ao gerar relatório IA:`, error);
  });
}

// Save assessment answers (public - no authentication required)
export const saveAssessmentAnswersPublic = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { answers, time_spent_seconds, score, total_score, percentage, risk_level } = req.body;

  console.log(`[Assessment Controller] 📥 saveAssessmentAnswersPublic - Assessment ID: ${id}`);

  const assessment = await AssessmentModel.findById(parseInt(id));
  
  if (!assessment) {
    return res.status(404).json({ success: false, error: 'Assessment not found' });
  }

  // No ownership verification for public assessments
  // Save answers and continue with AI report generation
  await saveAnswersAndGenerateReport(assessment.id, {
    answers,
    time_spent_seconds,
    score,
    total_score,
    percentage,
    risk_level,
  });

  res.json({ success: true, message: 'Answers saved successfully' });
});

export const saveAssessmentAnswers = asyncHandler(async (req: Request, res: Response) => {
  console.log('\n');
  console.log('████████████████████████████████████████████████████████████████████████████');
  console.log('████████████████████████████████████████████████████████████████████████████');
  console.log('████ [Assessment Controller] 📥 saveAssessmentAnswers CHAMADO ████');
  console.log('████████████████████████████████████████████████████████████████████████████');
  console.log('████████████████████████████████████████████████████████████████████████████');
  console.log(`[Assessment Controller] Timestamp: ${new Date().toISOString()}`);
  console.log(`[Assessment Controller] Assessment ID: ${req.params.id}`);
  console.log(`[Assessment Controller] User ID: ${(req as any).user.id}`);
  console.log(`[Assessment Controller] Body:`, {
    answers_count: req.body.answers?.length || 0,
    time_spent: req.body.time_spent_seconds,
    score: req.body.score,
    percentage: req.body.percentage,
    risk_level: req.body.risk_level,
  });
  console.log('');

  const userId = (req as any).user.id;
  const { id } = req.params;
  const { answers, time_spent_seconds, score, total_score, percentage, risk_level } = req.body;

  console.log(`[Assessment Controller] Buscando assessment ${id} no banco...`);
  const assessment = await AssessmentModel.findById(parseInt(id));
  
  if (!assessment) {
    console.error(`[Assessment Controller] ❌ Assessment ${id} não encontrado`);
    return res.status(404).json({ success: false, error: 'Assessment not found' });
  }
  console.log(`[Assessment Controller] ✅ Assessment encontrado:`, {
    id: assessment.id,
    user_id: assessment.user_id,
    status: assessment.status,
  });

  // Verify ownership
  // Public assessments (user_id is NULL) should use saveAssessmentAnswersPublic
  if (assessment.user_id === null) {
    console.error(`[Assessment Controller] ❌ Acesso negado - Assessment público deve usar rota pública`);
    return res.status(403).json({ success: false, error: 'Access denied. Use public endpoint for public assessments.' });
  }
  if (assessment.user_id !== userId) {
    console.error(`[Assessment Controller] ❌ Acesso negado - user_id não corresponde`);
    return res.status(403).json({ success: false, error: 'Access denied' });
  }
  console.log(`[Assessment Controller] ✅ Propriedade verificada`);

  // Save answers and generate report
  await saveAnswersAndGenerateReport(assessment.id, {
    answers,
    time_spent_seconds,
    score,
    total_score,
    percentage,
    risk_level,
  });

  // Get updated assessment to return
  const updatedAssessment = await AssessmentModel.findById(assessment.id);

  res.json({ success: true, data: updatedAssessment });
});

// Link assessment to current user by access code
export const linkAssessmentByCode = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.id;
  const { code } = req.body;

  if (!code || !code.trim()) {
    return res.status(400).json({ success: false, error: 'Código é obrigatório' });
  }

  // Find assessment by access code
  const assessment = await AssessmentModel.findByAccessCode(code.trim().toUpperCase());
  
  if (!assessment) {
    return res.status(404).json({ success: false, error: 'Triagem não encontrada. Verifique o código informado.' });
  }

  // Check if assessment is already linked to this user
  // If user_id is NULL, it's a public assessment and can be linked
  if (assessment.user_id !== null && assessment.user_id === userId) {
    return res.status(400).json({ success: false, error: 'Esta triagem já está vinculada à sua conta.' });
  }

  // Verify assessment is completed and paid
  if (assessment.status !== 'completed') {
    return res.status(400).json({ 
      success: false, 
      error: 'Esta triagem ainda não foi finalizada' 
    });
  }

  if (!assessment.is_paid) {
    return res.status(400).json({ 
      success: false, 
      error: 'Esta triagem ainda não foi paga' 
    });
  }

  // Get or create child for the user
  let childId = assessment.child_id;
  
  // Check if child belongs to another user - if so, create a new child entry
  const existingChild = await ChildModel.findById(childId);
  const userRole = (req as any).user.role?.slug;
  
  // Check if child belongs to current user based on role
  let childBelongsToUser = false;
  if (userRole === 'professional') {
    childBelongsToUser = existingChild?.professional_id === userId;
  } else if (userRole === 'school') {
    childBelongsToUser = existingChild?.school_id === userId;
  } else {
    childBelongsToUser = existingChild?.parent_id === userId;
  }
  
  if (existingChild && !childBelongsToUser) {
    // Parse user_data to get child info
    let userData = assessment.user_data;
    if (typeof userData === 'string') {
      try {
        userData = JSON.parse(userData);
      } catch (e) {
        userData = {};
      }
    }

    // Create a new child entry for this user
    const userRole = (req as any).user.role?.slug;
    let childData: any = {
      name: existingChild.name || userData?.name || 'Criança',
      birth_date: existingChild.birth_date || new Date(),
      gender: existingChild.gender || 'other',
    };

    if (userRole === 'professional') {
      childData.parent_id = null;
      childData.professional_id = userId;
      childData.school_id = null;
    } else if (userRole === 'school') {
      childData.parent_id = null;
      childData.professional_id = null;
      childData.school_id = userId;
    } else {
      childData.parent_id = userId;
      childData.professional_id = null;
      childData.school_id = null;
    }

    const newChild = await ChildModel.create(childData);
    childId = newChild.id;
  } else if (!existingChild) {
    // If child doesn't exist, create one
    let userData = assessment.user_data;
    if (typeof userData === 'string') {
      try {
        userData = JSON.parse(userData);
      } catch (e) {
        userData = {};
      }
    }

    const userRole = (req as any).user.role?.slug;
    let childData: any = {
      name: userData?.name || 'Criança',
      birth_date: new Date(),
      gender: 'other',
    };

    if (userRole === 'professional') {
      childData.parent_id = null;
      childData.professional_id = userId;
      childData.school_id = null;
    } else if (userRole === 'school') {
      childData.parent_id = null;
      childData.professional_id = null;
      childData.school_id = userId;
    } else {
      childData.parent_id = userId;
      childData.professional_id = null;
      childData.school_id = null;
    }

    const newChild = await ChildModel.create(childData);
    childId = newChild.id;
  }

  // Update assessment to link to current user
  const updatedAssessment = await AssessmentModel.update(assessment.id, {
    user_id: userId,
    child_id: childId,
  });

  if (!updatedAssessment) {
    return res.status(500).json({ success: false, error: 'Erro ao vincular triagem' });
  }

  // Send assessment report email to user (async, don't wait)
  try {
    // Get user email
    const user = await UserModel.findById(userId);
    if (user && user.email) {
      // Get assessment type
      const assessmentType = await AssessmentTypeModel.findById(assessment.assessment_type_id);
      
      // Get answers
      const answers = await AssessmentModel.getAnswers(assessment.id);
      
      // Send email asynchronously (don't block response)
      sendAssessmentReportEmail({
        userEmail: user.email,
        userName: user.name || user.email.split('@')[0],
        assessment: updatedAssessment,
        assessmentType: assessmentType || {},
        answers: answers || [],
        aiReport: updatedAssessment.ai_report || null,
      }).catch((error) => {
        console.error('[Assessment Controller] Error sending assessment report email:', error);
        // Don't fail the request if email fails
      });
    }
  } catch (error) {
    console.error('[Assessment Controller] Error preparing assessment report email:', error);
    // Don't fail the request if email preparation fails
  }

  res.json({ 
    success: true, 
    message: 'Triagem vinculada com sucesso!',
    data: updatedAssessment 
  });
});

// Create payment preference for assessment
export const createAssessmentPayment = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.id;
  const { id } = req.params;

  const assessment = await AssessmentModel.findById(parseInt(id));
  
  if (!assessment) {
    return res.status(404).json({ success: false, error: 'Assessment not found' });
  }

  // Verify ownership
  if (assessment.user_id !== userId) {
    return res.status(403).json({ success: false, error: 'Access denied' });
  }

  // Check if already paid
  if (assessment.is_paid) {
    return res.status(400).json({ success: false, error: 'Assessment already paid' });
  }

  // Get assessment type for price
  const assessmentType = await AssessmentTypeModel.findById(assessment.assessment_type_id);
  if (!assessmentType) {
    return res.status(404).json({ success: false, error: 'Assessment type not found' });
  }

  // Get user info
  const user = (req as any).user;

  // Ensure amount is a number (MySQL DECIMAL can be returned as string)
  const amount = parseFloat(String(assessmentType.price || 29.90));
  if (isNaN(amount) || amount <= 0) {
    return res.status(400).json({ 
      success: false, 
      error: 'Valor da triagem inválido' 
    });
  }

  // Create payment preference
  const { config } = await import('../config/env');
  // Ensure frontendUrl is a string (not array)
  const frontendUrl = Array.isArray(config.cors.origin)
    ? config.cors.origin[0]
    : (typeof config.cors.origin === 'string' ? config.cors.origin : process.env.FRONTEND_URL || 'http://localhost:8080');
  
  const paymentData = {
    assessmentId: assessment.id,
    amount: amount,
    description: `Triagem ${assessmentType.name}`,
    payerEmail: user.email,
    payerName: user.name || user.email.split('@')[0] || 'Cliente',
    backUrl: frontendUrl,
    successUrl: `${frontendUrl}/avaliacao/${assessmentType.slug}/success?assessment_id=${assessment.id}`,
    failureUrl: `${frontendUrl}/avaliacao/${assessmentType.slug}/failure?assessment_id=${assessment.id}`,
    pendingUrl: `${frontendUrl}/avaliacao/${assessmentType.slug}/pending?assessment_id=${assessment.id}`,
  };

  const paymentPreference = await createPaymentPreference(paymentData);

  res.json({ success: true, data: paymentPreference });
});

// Create PIX payment for assessment (public - no authentication required)
export const createAssessmentPixPaymentPublic = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { payerCpf, payerEmail, payerName, amount: customAmount } = req.body;

  const assessment = await AssessmentModel.findById(parseInt(id));
  
  if (!assessment) {
    return res.status(404).json({ success: false, error: 'Assessment not found' });
  }

  // No ownership verification for public payments
  // Check if already paid
  if (assessment.is_paid) {
    return res.status(400).json({ success: false, error: 'Assessment already paid' });
  }

  // Get assessment type for price
  const assessmentType = await AssessmentTypeModel.findById(assessment.assessment_type_id);
  if (!assessmentType) {
    return res.status(404).json({ success: false, error: 'Assessment type not found' });
  }

  // Validate payer data (required for public payments)
  console.log('[createAssessmentPixPaymentPublic] Received data:', {
    assessmentId: id,
    payerEmail: payerEmail ? `${payerEmail.substring(0, 20)}...` : 'MISSING',
    payerName: payerName || 'NOT PROVIDED',
    hasPayerEmail: !!payerEmail,
    payerEmailType: typeof payerEmail,
    payerEmailLength: payerEmail?.length || 0,
  });

  if (!payerEmail) {
    console.error('[createAssessmentPixPaymentPublic] ❌ Missing payerEmail');
    return res.status(400).json({ 
      success: false, 
      error: 'E-mail do pagador é obrigatório.' 
    });
  }

  // Trim and validate email format
  const trimmedEmail = String(payerEmail).trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  if (!emailRegex.test(trimmedEmail)) {
    console.error('[createAssessmentPixPaymentPublic] ❌ Invalid email format:', trimmedEmail);
    return res.status(400).json({ 
      success: false, 
      error: `E-mail do pagador inválido: "${trimmedEmail}". Formato esperado: exemplo@dominio.com` 
    });
  }

  // Use trimmed email
  const finalPayerEmail = trimmedEmail;
  console.log('[createAssessmentPixPaymentPublic] ✅ Valid email:', finalPayerEmail);

  // Parse user_data to get name if not provided
  let payerNameFinal = payerName;
  if (!payerNameFinal && assessment.user_data) {
    try {
      const userData = typeof assessment.user_data === 'string' 
        ? JSON.parse(assessment.user_data) 
        : assessment.user_data;
      payerNameFinal = userData.name || payerEmail.split('@')[0] || 'Cliente';
    } catch {
      payerNameFinal = payerEmail.split('@')[0] || 'Cliente';
    }
  }

  // Get amount - use custom amount if provided (for discounts), otherwise use assessment type price
  let amount = customAmount ? parseFloat(String(customAmount)) : parseFloat(String(assessmentType.price || 29.90));
  if (isNaN(amount) || amount <= 0) {
    return res.status(400).json({ 
      success: false, 
      error: 'Valor da triagem inválido' 
    });
  }
  
  // Ensure amount doesn't exceed the original price (security check)
  const originalPrice = parseFloat(String(assessmentType.price || 29.90));
  if (amount > originalPrice) {
    console.warn('[createAssessmentPixPaymentPublic] Amount exceeds original price, using original price');
    amount = originalPrice;
  }
  
  // Round to 2 decimal places to ensure proper format for MercadoPago
  amount = Math.round(amount * 100) / 100;
  
  console.log('[createAssessmentPixPaymentPublic] Using amount:', {
    customAmount: customAmount,
    originalPrice: originalPrice,
    finalAmount: amount,
    formattedAmount: amount.toFixed(2),
    hasDiscount: customAmount && customAmount < originalPrice,
  });

  // Create PIX payment
  const { config } = await import('../config/env');
  const frontendUrl = Array.isArray(config.cors.origin) 
    ? config.cors.origin[0] 
    : config.cors.origin || process.env.FRONTEND_URL || 'http://localhost:8080';

  const pixPaymentData = {
    assessmentId: assessment.id,
    amount: amount,
    description: `Triagem ${assessmentType.name}`,
    payerEmail: finalPayerEmail, // Use validated and trimmed email
    payerName: payerNameFinal || finalPayerEmail.split('@')[0] || 'Cliente',
    payerCpf: payerCpf || undefined,
  };

  console.log('Creating PIX payment with data:', {
    assessmentId: pixPaymentData.assessmentId,
    amount: pixPaymentData.amount,
    payerEmail: pixPaymentData.payerEmail,
    payerName: pixPaymentData.payerName,
    mercadoPagoAccessToken: config.mercadoPago.accessToken ? '✅ Configured' : '❌ Missing',
    mercadoPagoAccessTokenLength: config.mercadoPago.accessToken?.length || 0,
  });
  
  // Validate MercadoPago configuration
  if (!config.mercadoPago.accessToken) {
    console.error('❌ MERCADOPAGO_ACCESS_TOKEN não configurado no .env!');
    throw new Error('Configuração do MercadoPago não encontrada. Verifique o arquivo .env');
  }

  const pixPayment = await createPixPayment(pixPaymentData);

  // Update assessment with payment preference ID
  await AssessmentModel.update(assessment.id, {
    payment_preference_id: pixPayment.id,
  });

  res.json({ success: true, data: pixPayment });
});

// Create PIX payment for assessment (authenticated)
export const createAssessmentPixPayment = asyncHandler(async (req: Request, res: Response) => {
  const userId = (req as any).user.id;
  const { id } = req.params;
  const { payerCpf } = req.body;

  const assessment = await AssessmentModel.findById(parseInt(id));
  
  if (!assessment) {
    return res.status(404).json({ success: false, error: 'Assessment not found' });
  }

  // Verify ownership
  if (assessment.user_id !== userId) {
    return res.status(403).json({ success: false, error: 'Access denied' });
  }

  // Check if already paid
  if (assessment.is_paid) {
    return res.status(400).json({ success: false, error: 'Assessment already paid' });
  }

  // Get assessment type for price
  const assessmentType = await AssessmentTypeModel.findById(assessment.assessment_type_id);
  if (!assessmentType) {
    return res.status(404).json({ success: false, error: 'Assessment type not found' });
  }

  // Get user info
  const user = (req as any).user;

  // Validate user data
  if (!user || !user.email) {
    return res.status(400).json({ 
      success: false, 
      error: 'Dados do usuário incompletos. E-mail é obrigatório.' 
    });
  }

  // Ensure user has a name (fallback to email if name is missing)
  const userName = user.name || user.email.split('@')[0] || 'Cliente';

  // Ensure amount is a number (MySQL DECIMAL can be returned as string)
  const amount = parseFloat(String(assessmentType.price || 29.90));
  if (isNaN(amount) || amount <= 0) {
    return res.status(400).json({ 
      success: false, 
      error: 'Valor da triagem inválido' 
    });
  }

  // Create PIX payment
  const pixPaymentData = {
    assessmentId: assessment.id,
    amount: amount,
    description: `Triagem ${assessmentType.name}`,
    payerEmail: user.email,
    payerName: userName,
    payerCpf: payerCpf,
  };

  console.log('Creating PIX payment with data:', {
    assessmentId: pixPaymentData.assessmentId,
    amount: pixPaymentData.amount,
    payerEmail: pixPaymentData.payerEmail,
    payerName: pixPaymentData.payerName,
  });

  const pixPayment = await createPixPayment(pixPaymentData);

  // Update assessment with payment preference ID
  await AssessmentModel.update(assessment.id, {
    payment_preference_id: pixPayment.id,
  });

  res.json({ success: true, data: pixPayment });
});

// Mark assessment as paid (called after successful payment)
export const markAssessmentAsPaid = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const assessment = await AssessmentModel.findById(parseInt(id));
  
  if (!assessment) {
    return res.status(404).json({ success: false, error: 'Assessment not found' });
  }

  await AssessmentModel.update(assessment.id, { is_paid: true });

  res.json({ success: true, message: 'Assessment marked as paid' });
});

// Get assessment recommendation from AI assistant (public endpoint)
export const getAssessmentRecommendation = asyncHandler(async (req: Request, res: Response) => {
  const { answers } = req.body;

  if (!answers || typeof answers !== 'object') {
    return res.status(400).json({ 
      success: false, 
      error: 'Respostas são obrigatórias' 
    });
  }

  try {
    const recommendation = await getAIRecommendation(answers);
    
    res.json({ 
      success: true, 
      data: recommendation 
    });
  } catch (error: unknown) {
    console.error('[Assessment Controller] Error getting recommendation:', error);
    const errorMessage = error instanceof Error ? error.message : 'Erro ao processar recomendação';
    res.status(500).json({
      success: false,
      error: errorMessage,
    });
  }
});

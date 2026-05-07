import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { AssessmentModel, ChildModel } from '../models/Assessment';
import pool from '../config/database';
import { sendEmail } from '../services/emailService';
import { SystemSettingsModel } from '../models/SystemSettings';

export class DashboardController {
  /**
   * Get dashboard statistics for responsible users
   */
  static async getResponsibleDashboard(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Não autenticado' });
        return;
      }

      const userId = req.user.id;

      // Get children count
      const children = await ChildModel.findByParentId(userId);
      const childrenCount = children.length;

      // Get assessments count (all assessments regardless of status)
      const assessments = await AssessmentModel.findByUserId(userId);
      const assessmentsCount = assessments.length;

      // Get total reports count (all assessments - both pending and completed)
      // This shows the total number of triagens/relatórios
      const reportsCount = assessmentsCount;

      // Get recent activities (last 5)
      const recentAssessments = assessments
        .sort((a: any, b: any) => {
          const dateA = new Date(a.created_at || 0).getTime();
          const dateB = new Date(b.created_at || 0).getTime();
          return dateB - dateA;
        })
        .slice(0, 5)
        .map((assessment: any) => ({
          id: assessment.id,
          type: 'assessment',
          title: assessment.assessment_type_name || 'Triagem',
          status: assessment.status,
          is_paid: assessment.is_paid === 1 || assessment.is_paid === true,
          completed_at: assessment.completed_at ? new Date(assessment.completed_at).toISOString() : null,
          created_at: assessment.created_at ? new Date(assessment.created_at).toISOString() : null,
          child_name: assessment.child_name || (assessment.user_data && typeof assessment.user_data === 'object' ? assessment.user_data.name : null),
        }));

      // Get available games count (active games in game_types table)
      let gamesCount = 0;
      try {
        const [gameRows]: any = await pool.query(
          `SELECT COUNT(*) as count FROM game_types 
           WHERE is_active = 1`,
          []
        );
        gamesCount = gameRows[0]?.count || 0;
      } catch (error) {
        // Table might not exist, use default
        console.error('Error fetching games count:', error);
        gamesCount = 0;
      }

      res.json({
        success: true,
        data: {
          stats: {
            childrenCount,
            assessmentsCount,
            reportsCount,
            gamesCount,
          },
          recentActivities: recentAssessments,
        },
      });
    } catch (error: any) {
      console.error('Error fetching responsible dashboard:', error);
      res.status(500).json({ 
        success: false,
        error: 'Erro ao buscar dados do dashboard', 
        details: error.message 
      });
    }
  }

  /**
   * Get dashboard statistics for professional users
   */
  static async getProfessionalDashboard(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Não autenticado' });
        return;
      }

      const userId = req.user.id;
      const userRole = req.user.role?.slug;

      // Only professionals can access this endpoint
      if (userRole !== 'professional') {
        res.status(403).json({ 
          success: false,
          error: 'Acesso negado. Apenas profissionais podem acessar esta rota.' 
        });
        return;
      }

      // Get patients count (children linked to this professional)
      const [patientRows]: any = await pool.query(
        `SELECT COUNT(DISTINCT c.id) as count
         FROM children c
         WHERE c.status = 'active' 
           AND (
             c.professional_id = ? 
             OR c.id IN (
               SELECT DISTINCT child_id 
               FROM assessments 
               WHERE user_id = ?
             )
           )`,
        [userId, userId]
      );
      const patientsCount = Number(patientRows[0]?.count || 0);

      // Get assessments count created by this professional
      const [assessmentsRows]: any = await pool.query(
        `SELECT COUNT(*) as count FROM assessments WHERE user_id = ?`,
        [userId]
      );
      const assessmentsCount = Number(assessmentsRows[0]?.count || 0);

      // Get pending assessments (not completed)
      const [pendingRows]: any = await pool.query(
        `SELECT COUNT(*) as count FROM assessments WHERE user_id = ? AND status != 'completed'`,
        [userId]
      );
      const pendingAssessments = Number(pendingRows[0]?.count || 0);

      // Get completed and paid reports count
      const [reportsRows]: any = await pool.query(
        `SELECT COUNT(*) as count 
         FROM assessments 
         WHERE user_id = ? 
           AND status = 'completed' 
           AND (is_paid = 1 OR is_paid = true)`,
        [userId]
      );
      const reportsCount = Number(reportsRows[0]?.count || 0);

      // Get recent activities (last 10)
      const [activitiesRows]: any = await pool.query(
        `SELECT 
          a.id,
          a.status,
          a.is_paid,
          a.completed_at,
          a.created_at,
          at.name as assessment_type_name,
          c.name as child_name,
          a.user_data
         FROM assessments a
         LEFT JOIN assessment_types at ON a.assessment_type_id = at.id
         LEFT JOIN children c ON a.child_id = c.id
         WHERE a.user_id = ?
         ORDER BY a.created_at DESC
         LIMIT 10`,
        [userId]
      );

      const recentActivities = activitiesRows.map((activity: any) => {
        let type = 'assessment';
        let title = activity.assessment_type_name || 'Triagem';
        let icon = 'ClipboardList';
        let color = 'text-primary';

        if (activity.status === 'completed' && (activity.is_paid === 1 || activity.is_paid === true)) {
          type = 'report';
          title = `Relatório de ${activity.child_name || 'paciente'} disponível`;
          icon = 'FileText';
          color = 'text-green-500';
        } else if (activity.status === 'completed') {
          type = 'assessment_completed';
          title = `Avaliação ${activity.assessment_type_name || 'concluída'}`;
          icon = 'CheckCircle';
          color = 'text-blue-500';
        }

        return {
          id: activity.id,
          type,
          title,
          icon,
          color,
          child_name: activity.child_name || (activity.user_data && typeof activity.user_data === 'object' ? activity.user_data.name : null),
          created_at: activity.created_at ? new Date(activity.created_at).toISOString() : null,
          completed_at: activity.completed_at ? new Date(activity.completed_at).toISOString() : null,
        };
      });

      // Calculate commissions (if there's a commission system)
      // For now, we'll return 0, but this can be calculated based on referrals or assessments
      const commissions = 0;

      res.json({
        success: true,
        data: {
          stats: {
            activePatients: patientsCount,
            pendingAssessments,
            commissions,
            reports: reportsCount,
            totalAssessments: assessmentsCount,
          },
          recentActivities,
        },
      });
    } catch (error: any) {
      console.error('Error fetching professional dashboard:', error);
      res.status(500).json({
        success: false,
        error: 'Erro ao buscar dados do dashboard',
        details: error.message,
      });
    }
  }

  /**
   * Get dashboard statistics for school users
   */
  static async getSchoolDashboard(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Não autenticado' });
        return;
      }

      const userId = req.user.id;
      const userRole = req.user.role?.slug;

      // Only schools can access this endpoint
      if (userRole !== 'school') {
        res.status(403).json({ 
          success: false,
          error: 'Acesso negado. Apenas escolas podem acessar esta rota.' 
        });
        return;
      }

      // Get students count (children linked to this school)
      const [studentsRows]: any = await pool.query(
        `SELECT COUNT(DISTINCT c.id) as count
         FROM children c
         WHERE c.status = 'active' 
           AND c.school_id = ?`,
        [userId]
      );
      const studentsCount = Number(studentsRows[0]?.count || 0);

      // Get assessments count created by this school
      const [assessmentsRows]: any = await pool.query(
        `SELECT COUNT(*) as count FROM assessments WHERE user_id = ?`,
        [userId]
      );
      const assessmentsCount = Number(assessmentsRows[0]?.count || 0);

      // Get completed and paid reports count
      const [reportsRows]: any = await pool.query(
        `SELECT COUNT(*) as count 
         FROM assessments 
         WHERE user_id = ? 
           AND status = 'completed' 
           AND (is_paid = 1 OR is_paid = true)`,
        [userId]
      );
      const reportsCount = Number(reportsRows[0]?.count || 0);

      // Get available games count (active game types)
      const [gamesRows]: any = await pool.query(
        `SELECT COUNT(*) as count FROM game_types WHERE is_active = 1`,
        []
      );
      const gamesCount = Number(gamesRows[0]?.count || 0);

      // Get recent activities (last 10)
      const [activitiesRows]: any = await pool.query(
        `SELECT 
          a.id,
          a.status,
          a.is_paid,
          a.completed_at,
          a.created_at,
          at.name as assessment_type_name,
          c.name as child_name,
          a.user_data
         FROM assessments a
         LEFT JOIN assessment_types at ON a.assessment_type_id = at.id
         LEFT JOIN children c ON a.child_id = c.id
         WHERE a.user_id = ?
         ORDER BY a.created_at DESC
         LIMIT 10`,
        [userId]
      );

      const recentActivities = activitiesRows.map((activity: any) => {
        let type = 'assessment';
        let title = activity.assessment_type_name || 'Triagem';
        let icon = 'ClipboardList';
        let color = 'text-primary';
        let timeAgo = '';

        if (activity.status === 'completed' && (activity.is_paid === 1 || activity.is_paid === true)) {
          type = 'report';
          title = `Relatório de ${activity.child_name || 'aluno'} disponível`;
          icon = 'FileText';
          color = 'text-green-500';
        } else if (activity.status === 'completed') {
          type = 'assessment_completed';
          title = `Avaliação ${activity.assessment_type_name || 'concluída'}`;
          icon = 'CheckCircle';
          color = 'text-blue-500';
        } else if (activity.status === 'in_progress') {
          type = 'assessment_in_progress';
          title = `Avaliação ${activity.assessment_type_name || 'em andamento'}`;
          icon = 'Clock';
          color = 'text-amber-500';
        }

        // Calculate time ago
        if (activity.completed_at) {
          timeAgo = getTimeAgo(new Date(activity.completed_at));
        } else if (activity.created_at) {
          timeAgo = getTimeAgo(new Date(activity.created_at));
        }

        return {
          id: activity.id,
          type,
          title,
          icon,
          color,
          child_name: activity.child_name || (activity.user_data && typeof activity.user_data === 'object' ? activity.user_data.name : null),
          created_at: activity.created_at ? new Date(activity.created_at).toISOString() : null,
          completed_at: activity.completed_at ? new Date(activity.completed_at).toISOString() : null,
          time_ago: timeAgo,
        };
      });

      res.json({
        success: true,
        data: {
          stats: {
            students: studentsCount,
            assessments: assessmentsCount,
            reports: reportsCount,
            games: gamesCount,
          },
          recentActivities,
        },
      });
    } catch (error: any) {
      console.error('Error fetching school dashboard:', error);
      res.status(500).json({
        success: false,
        error: 'Erro ao buscar dados do dashboard',
        details: error.message,
      });
    }
  }

  /**
   * Get professional or parent sales and commissions data
   */
  static async getProfessionalSales(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Não autenticado' });
        return;
      }

      const userId = req.user.id;
      const userRole = req.user.role?.slug;
      
      // Only professionals and parents can access this endpoint
      if (userRole !== 'professional' && userRole !== 'parent') {
        res.status(403).json({ 
          success: false,
          error: 'Acesso negado. Apenas profissionais e responsáveis podem acessar esta rota.' 
        });
        return;
      }

      // Get affiliate record (don't create automatically - let user register first)
      let [affiliateRows]: any = await pool.query(
        `SELECT * FROM affiliates WHERE user_id = ?`,
        [userId]
      );

      let affiliateId: number | null = null;
      let referralCode: string | null = null;
      let availableBalance = 0;
      let totalEarnings = 0;
      let totalWithdrawn = 0;
      let commissionRate = 50.00;
      let isAffiliate = false;

      if (affiliateRows.length > 0) {
        // User is already an affiliate
        isAffiliate = true;
        affiliateId = affiliateRows[0].id;
        referralCode = affiliateRows[0].referral_code;
        availableBalance = Number(affiliateRows[0].available_balance || 0);
        totalEarnings = Number(affiliateRows[0].total_earnings || 0);
        totalWithdrawn = Number(affiliateRows[0].total_withdrawn || 0);
        commissionRate = Number(affiliateRows[0].commission_rate || 50.00);
      } else {
        // User is not an affiliate yet - return empty data
        res.json({
          success: true,
          data: {
            isAffiliate: false,
            stats: {
              availableBalance: 0,
              totalEarnings: 0,
              totalReferrals: 0,
              monthlySales: 0,
            },
            affiliate: null,
            transactions: [],
          },
        });
        return;
      }

      // Get total referrals count
      const [referralsRows]: any = await pool.query(
        `SELECT COUNT(*) as count FROM referrals WHERE affiliate_id = ?`,
        [affiliateId]
      );
      const totalReferrals = Number(referralsRows[0]?.count || 0);

      // Get sales count for current month
      const currentMonthStart = new Date();
      currentMonthStart.setDate(1);
      currentMonthStart.setHours(0, 0, 0, 0);
      
      const [monthlySalesRows]: any = await pool.query(
        `SELECT COUNT(*) as count 
         FROM transactions 
         WHERE affiliate_id = ? 
           AND type = 'commission' 
           AND status = 'completed'
           AND created_at >= ?`,
        [affiliateId, currentMonthStart]
      );
      const monthlySales = Number(monthlySalesRows[0]?.count || 0);

      // Get transactions history (last 50)
      // First, get all transactions for this affiliate
      const [transactionsRows]: any = await pool.query(
        `SELECT 
           t.id,
           t.type,
           t.amount,
           t.status,
           t.description,
           t.created_at,
           t.metadata
         FROM transactions t
         WHERE t.affiliate_id = ?
         ORDER BY t.created_at DESC
         LIMIT 50`,
        [affiliateId]
      );

      // For each transaction, try to get assessment details if it's a commission
      const transactionsWithDetails = await Promise.all(
        transactionsRows.map(async (tx: any) => {
          let assessmentTypeName = null;
          let childName = null;
          
          // If it's a commission, try to get assessment details from metadata
          if (tx.type === 'commission' && tx.metadata) {
            try {
              const metadata = typeof tx.metadata === 'string' ? JSON.parse(tx.metadata) : tx.metadata;
              const assessmentId = metadata.assessment_id;
              
              if (assessmentId) {
                const [assessmentRows]: any = await pool.query(
                  `SELECT 
                     a.id,
                     a.access_code,
                     at.name as assessment_type_name,
                     c.name as child_name
                   FROM assessments a
                   LEFT JOIN assessment_types at ON a.assessment_type_id = at.id
                   LEFT JOIN children c ON a.child_id = c.id
                   WHERE a.id = ?`,
                  [assessmentId]
                );
                
                if (assessmentRows.length > 0) {
                  assessmentTypeName = assessmentRows[0].assessment_type_name;
                  childName = assessmentRows[0].child_name;
                }
              }
            } catch (e) {
              // If metadata parsing fails, continue without details
              console.error('Error parsing transaction metadata:', e);
            }
          }
          
          return {
            ...tx,
            assessment_type_name: assessmentTypeName,
            child_name: childName,
          };
        })
      );

      // Format transactions
      const transactions = transactionsWithDetails.map((tx: any) => {
        const amount = Number(tx.amount || 0);
        let description = tx.description || '';
        
        if (!description && tx.type === 'commission') {
          if (tx.assessment_type_name && tx.child_name) {
            description = `Venda - Triagem ${tx.assessment_type_name} - ${tx.child_name}`;
          } else if (tx.assessment_type_name) {
            description = `Venda - Triagem ${tx.assessment_type_name}`;
          } else {
            description = 'Venda - Comissão';
          }
        } else if (!description && tx.type === 'withdrawal') {
          description = 'Saque PIX';
        } else if (!description && tx.type === 'bonus') {
          description = 'Bônus';
        }

        return {
          id: tx.id,
          type: tx.type === 'commission' ? 'sale' : tx.type === 'withdrawal' ? 'withdrawal' : 'bonus',
          description,
          value: amount,
          date: new Date(tx.created_at).toLocaleDateString('pt-BR'),
          status: tx.status === 'completed' ? 'approved' : tx.status === 'pending' ? 'pending' : 'draft',
        };
      });

      res.json({
        success: true,
        data: {
          isAffiliate: true,
          stats: {
            availableBalance,
            totalEarnings,
            totalReferrals,
            monthlySales,
          },
          affiliate: {
            id: affiliateId,
            referralCode,
            commissionRate,
            totalWithdrawn,
          },
          transactions,
        },
      });
    } catch (error: any) {
      console.error('Error fetching professional sales:', error);
      res.status(500).json({
        success: false,
        error: 'Erro ao buscar dados de vendas',
        details: error.message,
      });
    }
  }

  /**
   * Register user as affiliate
   */
  static async registerAsAffiliate(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Não autenticado' });
        return;
      }

      const userId = req.user.id;
      const userRole = req.user.role?.slug;
      
      // Only professionals and parents can register as affiliates
      if (userRole !== 'professional' && userRole !== 'parent') {
        res.status(403).json({ 
          success: false,
          error: 'Acesso negado. Apenas profissionais e responsáveis podem se cadastrar como afiliados.' 
        });
        return;
      }

      // Check if user is already an affiliate
      const [affiliateRows]: any = await pool.query(
        `SELECT * FROM affiliates WHERE user_id = ?`,
        [userId]
      );

      if (affiliateRows.length > 0) {
        res.status(400).json({ 
          success: false,
          error: 'Você já está cadastrado como afiliado.' 
        });
        return;
      }

      // Create affiliate record
      const prefix = userRole === 'professional' ? 'PROF' : 'PARENT';
      const referralCode = `${prefix}-${userId}-${Date.now().toString(36).toUpperCase()}`;
      const commissionRate = 50.00;

      const [insertResult]: any = await pool.query(
        `INSERT INTO affiliates (user_id, referral_code, commission_rate, total_earnings, available_balance, total_withdrawn, is_active)
         VALUES (?, ?, ?, 0, 0, 0, 1)`,
        [userId, referralCode, commissionRate]
      );

      res.json({
        success: true,
        message: 'Cadastro como afiliado realizado com sucesso!',
        data: {
          affiliateId: insertResult.insertId,
          referralCode,
          commissionRate,
        },
      });
    } catch (error: any) {
      console.error('Error registering as affiliate:', error);
      res.status(500).json({
        success: false,
        error: 'Erro ao realizar cadastro como afiliado',
        details: error.message,
      });
    }
  }

  /**
   * Request withdrawal for professional or parent
   */
  static async requestWithdrawal(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Não autenticado' });
        return;
      }

      const userId = req.user.id;
      const userRole = req.user.role?.slug;
      
      // Only professionals and parents can access this endpoint
      if (userRole !== 'professional' && userRole !== 'parent') {
        res.status(403).json({ 
          success: false,
          error: 'Acesso negado. Apenas profissionais e responsáveis podem acessar esta rota.' 
        });
        return;
      }

      const { amount, pixKey, pixKeyType, fullName, cpf, bankName, agency, account, accountType, observations } = req.body;

      // Validate required fields
      if (!amount || amount <= 0) {
        res.status(400).json({ success: false, error: 'Valor inválido' });
        return;
      }

      if (!pixKey || !fullName || !cpf) {
        res.status(400).json({ success: false, error: 'Campos obrigatórios não preenchidos' });
        return;
      }

      // Get affiliate record
      const [affiliateRows]: any = await pool.query(
        `SELECT * FROM affiliates WHERE user_id = ?`,
        [userId]
      );

      if (affiliateRows.length === 0) {
        res.status(404).json({ success: false, error: 'Registro de afiliado não encontrado' });
        return;
      }

      const affiliate = affiliateRows[0];
      const availableBalance = Number(affiliate.available_balance || 0);

      if (amount > availableBalance) {
        res.status(400).json({ success: false, error: 'Valor solicitado maior que o saldo disponível' });
        return;
      }

      // Get user info
      const [userRows]: any = await pool.query(
        `SELECT id, name, email, phone FROM users WHERE id = ?`,
        [userId]
      );

      if (userRows.length === 0) {
        res.status(404).json({ success: false, error: 'Usuário não encontrado' });
        return;
      }

      const user = userRows[0];

      // Create withdrawal transaction (pending status)
      const [transactionResult]: any = await pool.query(
        `INSERT INTO transactions (affiliate_id, type, amount, status, description, metadata)
         VALUES (?, 'withdrawal', ?, 'pending', ?, ?)`,
        [
          affiliate.id,
          -amount, // Negative for withdrawal
          `Solicitação de saque via PIX - ${fullName}`,
          JSON.stringify({
            pixKey,
            pixKeyType,
            fullName,
            cpf,
            bankName: bankName || null,
            agency: agency || null,
            account: account || null,
            accountType: accountType || null,
            observations: observations || null,
            requestedAt: new Date().toISOString(),
          }),
        ]
      );

      // Get support email from settings
      const settings = await SystemSettingsModel.getAsObject();
      const supportEmail = settings.support_email || 'contato@desenvolvebem.com.br';

      // Send email with withdrawal request details
      const emailHtml = `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Solicitação de Saque - DesenvolveBem</title>
</head>
<body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; background-color: #f5f5f5;">
  <table role="presentation" style="width: 100%; border-collapse: collapse; background-color: #f5f5f5;">
    <tr>
      <td style="padding: 40px 20px;">
        <table role="presentation" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 12px; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1); overflow: hidden;">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%); padding: 40px 30px; text-align: center;">
              <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: bold;">
                💰 Solicitação de Saque
              </h1>
            </td>
          </tr>
          
          <!-- Main Content -->
          <tr>
            <td style="padding: 40px 30px;">
              <p style="margin: 0 0 20px 0; color: #374151; font-size: 16px; line-height: 1.6;">
                Nova solicitação de saque recebida de um profissional afiliado.
              </p>

              <!-- Professional Info -->
              <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 24px; margin: 30px 0;">
                <h2 style="margin: 0 0 20px 0; color: #111827; font-size: 18px; font-weight: 600;">
                  👤 Dados do Profissional
                </h2>
                <table role="presentation" style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                      <span style="color: #6b7280; font-size: 14px; font-weight: 500;">Nome:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">${user.name}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                      <span style="color: #6b7280; font-size: 14px; font-weight: 500;">Email:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">${user.email}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                      <span style="color: #6b7280; font-size: 14px; font-weight: 500;">Telefone:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">${user.phone || 'N/A'}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;">
                      <span style="color: #6b7280; font-size: 14px; font-weight: 500;">ID do Afiliado:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">#${affiliate.id}</span>
                    </td>
                  </tr>
                </table>
              </div>

              <!-- Withdrawal Details -->
              <div style="background-color: #f0f9ff; border-left: 4px solid #3b82f6; padding: 24px; margin: 30px 0; border-radius: 4px;">
                <h2 style="margin: 0 0 20px 0; color: #1e40af; font-size: 18px; font-weight: 600;">
                  💵 Detalhes do Saque
                </h2>
                <table role="presentation" style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #bfdbfe;">
                      <span style="color: #1e40af; font-size: 14px; font-weight: 500;">Valor Solicitado:</span>
                      <span style="color: #111827; font-size: 16px; font-weight: 600; margin-left: 10px;">R$ ${amount.toFixed(2).replace('.', ',')}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #bfdbfe;">
                      <span style="color: #1e40af; font-size: 14px; font-weight: 500;">Saldo Disponível:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">R$ ${availableBalance.toFixed(2).replace('.', ',')}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;">
                      <span style="color: #1e40af; font-size: 14px; font-weight: 500;">Saldo Após Saque:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">R$ ${(availableBalance - amount).toFixed(2).replace('.', ',')}</span>
                    </td>
                  </tr>
                </table>
              </div>

              <!-- PIX Details -->
              <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 24px; margin: 30px 0;">
                <h2 style="margin: 0 0 20px 0; color: #111827; font-size: 18px; font-weight: 600;">
                  🔑 Dados PIX
                </h2>
                <table role="presentation" style="width: 100%; border-collapse: collapse;">
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                      <span style="color: #6b7280; font-size: 14px; font-weight: 500;">Tipo de Chave:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px; text-transform: capitalize;">${pixKeyType === 'cpf' ? 'CPF' : pixKeyType === 'email' ? 'E-mail' : pixKeyType === 'phone' ? 'Telefone' : 'Chave Aleatória'}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                      <span style="color: #6b7280; font-size: 14px; font-weight: 500;">Chave PIX:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px; font-family: monospace;">${pixKey}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                      <span style="color: #6b7280; font-size: 14px; font-weight: 500;">Nome Completo:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">${fullName}</span>
                    </td>
                  </tr>
                  <tr>
                    <td style="padding: 8px 0;">
                      <span style="color: #6b7280; font-size: 14px; font-weight: 500;">CPF:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px; font-family: monospace;">${cpf}</span>
                    </td>
                  </tr>
                </table>
              </div>

              ${bankName || agency || account ? `
              <!-- Bank Details (if provided) -->
              <div style="background-color: #f9fafb; border: 1px solid #e5e7eb; border-radius: 8px; padding: 24px; margin: 30px 0;">
                <h2 style="margin: 0 0 20px 0; color: #111827; font-size: 18px; font-weight: 600;">
                  🏦 Dados Bancários (Opcional)
                </h2>
                <table role="presentation" style="width: 100%; border-collapse: collapse;">
                  ${bankName ? `
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                      <span style="color: #6b7280; font-size: 14px; font-weight: 500;">Banco:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">${bankName}</span>
                    </td>
                  </tr>
                  ` : ''}
                  ${agency ? `
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                      <span style="color: #6b7280; font-size: 14px; font-weight: 500;">Agência:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">${agency}</span>
                    </td>
                  </tr>
                  ` : ''}
                  ${account ? `
                  <tr>
                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                      <span style="color: #6b7280; font-size: 14px; font-weight: 500;">Conta:</span>
                      <span style="color: #111827; font-size: 14px; margin-left: 10px;">${account} ${accountType === 'conta_corrente' ? '(Corrente)' : '(Poupança)'}</span>
                    </td>
                  </tr>
                  ` : ''}
                </table>
              </div>
              ` : ''}

              ${observations ? `
              <!-- Observations -->
              <div style="background-color: #fef3c7; border-left: 4px solid #f59e0b; padding: 16px; margin: 30px 0; border-radius: 4px;">
                <h3 style="margin: 0 0 10px 0; color: #92400e; font-size: 14px; font-weight: 600;">
                  📝 Observações
                </h3>
                <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.6;">
                  ${observations}
                </p>
              </div>
              ` : ''}

              <div style="background-color: #fef2f2; border-left: 4px solid #ef4444; padding: 16px; margin: 30px 0; border-radius: 4px;">
                <p style="margin: 0; color: #991b1b; font-size: 14px; line-height: 1.6;">
                  <strong>⚠️ Ação Necessária:</strong><br>
                  Processe esta solicitação de saque e atualize o status da transação no sistema.
                </p>
              </div>
            </td>
          </tr>
          
          <!-- Footer -->
          <tr>
            <td style="background-color: #f9fafb; padding: 30px; text-align: center; border-top: 1px solid #e5e7eb;">
              <p style="margin: 0 0 10px 0; color: #6b7280; font-size: 14px;">
                <strong>DesenvolveBem</strong>
              </p>
              <p style="margin: 0; color: #9ca3af; font-size: 12px;">
                Este é um email automático. Por favor, processe a solicitação no sistema.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
      `;

      const emailSent = await sendEmail({
        to: supportEmail,
        subject: `[Solicitação de Saque] ${user.name} - R$ ${amount.toFixed(2).replace('.', ',')}`,
        html: emailHtml,
      });

      if (!emailSent) {
        console.error('[Withdrawal] Failed to send email, but transaction was created');
        // Still return success as transaction was created
      }

      res.json({
        success: true,
        message: 'Solicitação de saque enviada com sucesso',
        data: {
          transactionId: transactionResult.insertId,
        },
      });
    } catch (error: any) {
      console.error('Error processing withdrawal request:', error);
      res.status(500).json({
        success: false,
        error: 'Erro ao processar solicitação de saque',
        details: error.message,
      });
    }
  }

  /**
   * Get admin dashboard statistics
   */
  static async getAdminDashboard(req: AuthRequest, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({ error: 'Não autenticado' });
        return;
      }

      // Check if user is admin
      if (req.user.role?.slug !== 'admin') {
        res.status(403).json({ error: 'Acesso negado' });
        return;
      }

      // Get total users count
      const [userRows]: any = await pool.query(
        `SELECT COUNT(*) as count FROM users WHERE is_active = 1`
      );
      const totalUsers = userRows[0]?.count || 0;

      // Get total children count
      const [childrenRows]: any = await pool.query(
        `SELECT COUNT(*) as count FROM children WHERE status = 'active'`
      );
      const totalChildren = childrenRows[0]?.count || 0;

      // Get total assessments count
      const [assessmentsRows]: any = await pool.query(
        `SELECT COUNT(*) as count FROM assessments`
      );
      const totalAssessments = assessmentsRows[0]?.count || 0;

      // Get monthly revenue (last 6 months)
      const [revenueRows]: any = await pool.query(
        `SELECT 
          DATE_FORMAT(created_at, '%Y-%m') as month,
          SUM(amount) as total
        FROM transactions
        WHERE type = 'assessment_payment' 
          AND status = 'completed'
          AND created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
        GROUP BY DATE_FORMAT(created_at, '%Y-%m')
        ORDER BY month ASC`
      );

      // Get current month revenue
      const [currentMonthRevenue]: any = await pool.query(
        `SELECT COALESCE(SUM(amount), 0) as total
        FROM transactions
        WHERE type = 'assessment_payment' 
          AND status = 'completed'
          AND DATE_FORMAT(created_at, '%Y-%m') = DATE_FORMAT(NOW(), '%Y-%m')`
      );
      const monthlyRevenue = Number(currentMonthRevenue[0]?.total || 0);

      // Get previous month revenue for comparison
      const [previousMonthRevenue]: any = await pool.query(
        `SELECT COALESCE(SUM(amount), 0) as total
        FROM transactions
        WHERE type = 'assessment_payment' 
          AND status = 'completed'
          AND DATE_FORMAT(created_at, '%Y-%m') = DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 1 MONTH), '%Y-%m')`
      );
      const prevRevenue = Number(previousMonthRevenue[0]?.total || 0);
      const revenueChange = prevRevenue > 0 ? ((monthlyRevenue - prevRevenue) / prevRevenue) * 100 : 0;

      // Get users count change (current month vs previous month)
      const [currentMonthUsers]: any = await pool.query(
        `SELECT COUNT(*) as count
        FROM users
        WHERE DATE_FORMAT(created_at, '%Y-%m') = DATE_FORMAT(NOW(), '%Y-%m')`
      );
      const [previousMonthUsers]: any = await pool.query(
        `SELECT COUNT(*) as count
        FROM users
        WHERE DATE_FORMAT(created_at, '%Y-%m') = DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 1 MONTH), '%Y-%m')`
      );
      const currentUsers = currentMonthUsers[0]?.count || 0;
      const prevUsers = previousMonthUsers[0]?.count || 0;
      const usersChange = prevUsers > 0 ? ((currentUsers - prevUsers) / prevUsers) * 100 : 0;

      // Get children count change
      const [currentMonthChildren]: any = await pool.query(
        `SELECT COUNT(*) as count
        FROM children
        WHERE DATE_FORMAT(created_at, '%Y-%m') = DATE_FORMAT(NOW(), '%Y-%m')`
      );
      const [previousMonthChildren]: any = await pool.query(
        `SELECT COUNT(*) as count
        FROM children
        WHERE DATE_FORMAT(created_at, '%Y-%m') = DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 1 MONTH), '%Y-%m')`
      );
      const currentChildren = currentMonthChildren[0]?.count || 0;
      const prevChildren = previousMonthChildren[0]?.count || 0;
      const childrenChange = prevChildren > 0 ? ((currentChildren - prevChildren) / prevChildren) * 100 : 0;

      // Get assessments count change
      const [currentMonthAssessments]: any = await pool.query(
        `SELECT COUNT(*) as count
        FROM assessments
        WHERE DATE_FORMAT(created_at, '%Y-%m') = DATE_FORMAT(NOW(), '%Y-%m')`
      );
      const [previousMonthAssessments]: any = await pool.query(
        `SELECT COUNT(*) as count
        FROM assessments
        WHERE DATE_FORMAT(created_at, '%Y-%m') = DATE_FORMAT(DATE_SUB(NOW(), INTERVAL 1 MONTH), '%Y-%m')`
      );
      const currentAssessments = currentMonthAssessments[0]?.count || 0;
      const prevAssessments = previousMonthAssessments[0]?.count || 0;
      const assessmentsChange = prevAssessments > 0 ? ((currentAssessments - prevAssessments) / prevAssessments) * 100 : 0;

      // Get monthly data for charts (last 6 months)
      // Get assessments per month
      const [assessmentsMonthly]: any = await pool.query(
        `SELECT 
          DATE_FORMAT(a.created_at, '%Y-%m') as month,
          COUNT(*) as triagens
        FROM assessments a
        WHERE a.created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
        GROUP BY DATE_FORMAT(a.created_at, '%Y-%m')
        ORDER BY month ASC`
      );

      // Get users per month
      const [usersMonthly]: any = await pool.query(
        `SELECT 
          DATE_FORMAT(u.created_at, '%Y-%m') as month,
          COUNT(*) as usuarios
        FROM users u
        WHERE u.created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
        GROUP BY DATE_FORMAT(u.created_at, '%Y-%m')
        ORDER BY month ASC`
      );

      // Get payments per month
      const [paymentsMonthly]: any = await pool.query(
        `SELECT 
          DATE_FORMAT(t.created_at, '%Y-%m') as month,
          COALESCE(SUM(t.amount), 0) as pagamentos
        FROM transactions t
        WHERE t.type = 'assessment_payment' 
          AND t.status = 'completed'
          AND t.created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
        GROUP BY DATE_FORMAT(t.created_at, '%Y-%m')
        ORDER BY month ASC`
      );

      // Combine data by month
      const monthlyMap = new Map();
      
      assessmentsMonthly.forEach((row: any) => {
        monthlyMap.set(row.month, { month: row.month, triagens: Number(row.triagens || 0), usuarios: 0, pagamentos: 0 });
      });
      
      usersMonthly.forEach((row: any) => {
        const existing = monthlyMap.get(row.month) || { month: row.month, triagens: 0, usuarios: 0, pagamentos: 0 };
        existing.usuarios = Number(row.usuarios || 0);
        monthlyMap.set(row.month, existing);
      });
      
      paymentsMonthly.forEach((row: any) => {
        const existing = monthlyMap.get(row.month) || { month: row.month, triagens: 0, usuarios: 0, pagamentos: 0 };
        existing.pagamentos = Number(row.pagamentos || 0);
        monthlyMap.set(row.month, existing);
      });

      const monthlyDataRows = Array.from(monthlyMap.values());

      // Format monthly data
      const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
      const monthlyData = monthlyDataRows.map((row: any) => {
        const date = new Date(row.month + '-01');
        return {
          month: monthNames[date.getMonth()],
          triagens: Number(row.triagens || 0),
          usuarios: Number(row.usuarios || 0),
          pagamentos: Number(row.pagamentos || 0),
        };
      });

      // Get assessment distribution by type
      const [assessmentDistributionRows]: any = await pool.query(
        `SELECT 
          at.name,
          COUNT(a.id) as value
        FROM assessment_types at
        LEFT JOIN assessments a ON a.assessment_type_id = at.id
        WHERE at.is_active = 1
        GROUP BY at.id, at.name
        ORDER BY value DESC`
      );

      const assessmentDistribution = assessmentDistributionRows.map((row: any) => ({
        name: row.name,
        value: Number(row.value || 0),
      }));

      // Get risk level distribution
      const [riskDistributionRows]: any = await pool.query(
        `SELECT 
          risk_level as name,
          COUNT(*) as value
        FROM assessments
        WHERE risk_level IS NOT NULL
        GROUP BY risk_level`
      );

      const riskDistribution = riskDistributionRows.map((row: any) => {
        const riskMap: Record<string, string> = {
          low: 'Baixo',
          moderate: 'Moderado',
          elevated: 'Alto',
          high: 'Muito Alto',
        };
        return {
          name: riskMap[row.name] || row.name,
          value: Number(row.value || 0),
        };
      });

      // Get recent activities (last 10)
      const [recentActivitiesRows]: any = await pool.query(
        `SELECT 
          a.id,
          u.name as user_name,
          at.name as assessment_type,
          a.status,
          a.completed_at,
          a.created_at
        FROM assessments a
        JOIN users u ON a.user_id = u.id
        JOIN assessment_types at ON a.assessment_type_id = at.id
        ORDER BY a.created_at DESC
        LIMIT 10`
      );

      const recentActivities = recentActivitiesRows.map((row: any) => ({
        id: row.id,
        user: row.user_name,
        action: row.status === 'completed' ? 'completou triagem' : row.status === 'in_progress' ? 'iniciou triagem' : 'criou triagem',
        target: row.assessment_type,
        time: getTimeAgo(new Date(row.created_at)),
        type: row.status === 'completed' ? 'success' : row.status === 'in_progress' ? 'info' : 'warning',
      }));

      // Get pending approvals (assessments that need review)
      const [pendingRows]: any = await pool.query(
        `SELECT 
          a.id,
          at.name as assessment_type,
          u.name as user_name,
          c.name as child_name,
          a.created_at
        FROM assessments a
        JOIN assessment_types at ON a.assessment_type_id = at.id
        JOIN users u ON a.user_id = u.id
        LEFT JOIN children c ON a.child_id = c.id
        WHERE a.status = 'completed' AND a.is_paid = 1
        ORDER BY a.created_at DESC
        LIMIT 5`
      );

      const pendingApprovals = pendingRows.map((row: any, index: number) => ({
        id: row.id,
        title: `${row.assessment_type} - ${row.child_name || 'Sem nome'}`,
        subtitle: row.user_name,
        type: 'Relatório',
        priority: index === 0 ? 'high' : index < 3 ? 'medium' : 'low',
        date: new Date(row.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      }));

      res.json({
        success: true,
        data: {
          kpis: {
            totalUsers: {
              value: totalUsers,
              change: usersChange,
            },
            totalChildren: {
              value: totalChildren,
              change: childrenChange,
            },
            totalAssessments: {
              value: totalAssessments,
              change: assessmentsChange,
            },
            monthlyRevenue: {
              value: monthlyRevenue,
              change: revenueChange,
            },
          },
          charts: {
            monthlyData,
            assessmentDistribution,
            riskDistribution,
          },
          recentActivities,
          pendingApprovals,
        },
      });
    } catch (error: any) {
      console.error('Error fetching admin dashboard:', error);
      res.status(500).json({ 
        success: false,
        error: 'Erro ao buscar dados do dashboard', 
        details: error.message 
      });
    }
  }
}

// Helper function to get time ago
function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Agora';
  if (diffMins < 60) return `${diffMins} min`;
  if (diffHours < 24) return `${diffHours}h`;
  if (diffDays < 7) return `${diffDays} dias`;
  return date.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
}

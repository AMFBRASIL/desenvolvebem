import OpenAI from 'openai';
import { config } from '../config/env';
import { Assessment, AssessmentAnswer } from '../models/Assessment';

// Initialize OpenAI client
console.log('\n[OpenAI Service] 🔧 Initializing OpenAI client at module load...');
console.log('[OpenAI Service] API Key exists:', !!config.openai.apiKey);
console.log('[OpenAI Service] API Key length:', config.openai.apiKey?.length || 0);

let openai: OpenAI;
try {
  openai = new OpenAI({
    apiKey: config.openai.apiKey,
  });
  console.log('[OpenAI Service] ✅ OpenAI client initialized successfully\n');
} catch (error: any) {
  console.error('[OpenAI Service] ❌ ERROR initializing OpenAI client:', error.message);
  throw error;
}

export interface AssessmentDataForAI {
  assessment: Assessment;
  assessmentType: {
    name: string;
    full_name: string;
    description?: string;
  };
  answers: AssessmentAnswer[];
  userData: {
    name: string;
    age: string;
  };
}

/**
 * Generate AI report for assessment
 */
export async function generateAssessmentReport(data: AssessmentDataForAI): Promise<string> {
  // LOG IMEDIATO quando a função é chamada
  console.log('\n');
  console.log('████████████████████████████████████████████████████████████████████████████');
  console.log('████████████████████████████████████████████████████████████████████████████');
  console.log('████ [OpenAI Service] 🚀 generateAssessmentReport CHAMADA ████');
  console.log('████████████████████████████████████████████████████████████████████████████');
  console.log('████████████████████████████████████████████████████████████████████████████');
  console.log(`[OpenAI Service] Timestamp: ${new Date().toISOString()}`);
  console.log(`[OpenAI Service] Assessment ID: ${data.assessment.id}`);
  console.log('');
  
  if (!config.openai.apiKey) {
    console.error('\n');
    console.error('████████████████████████████████████████████████████████████████████████████');
    console.error('████ [OpenAI Service] ❌ ERRO: API Key NÃO CONFIGURADA ████');
    console.error('████████████████████████████████████████████████████████████████████████████');
    console.error('[OpenAI Service] Verifique se OPENAI_API_KEY está no arquivo .env');
    console.error('[OpenAI Service] Valor atual:', config.openai.apiKey ? 'EXISTS' : 'MISSING');
    console.error('');
    throw new Error('OpenAI API key not configured. Please set OPENAI_API_KEY in .env file');
  }
  
  console.log('████████████████████████████████████████████████████████████████████████████');
  console.log('████ [OpenAI Service] ✅ API Key CONFIGURADA ████');
  console.log('████████████████████████████████████████████████████████████████████████████');
  console.log('[OpenAI Service] API Key length:', config.openai.apiKey.length, 'characters');
  console.log('[OpenAI Service] API Key starts with:', config.openai.apiKey.substring(0, 7) + '...');
  console.log('');

  const { assessment, assessmentType, answers, userData } = data;

  // Convert numeric fields from MySQL DECIMAL (which can be strings) to numbers
  const normalizedAssessment = {
    ...assessment,
    score: Number(assessment.score || 0),
    total_score: Number(assessment.total_score || 0),
    percentage: Number(assessment.percentage || 0),
    time_spent_seconds: Number(assessment.time_spent_seconds || 0),
  };
  
  console.log('[OpenAI Service] 📊 Assessment Data:');
  console.log('  - Assessment ID:', assessment.id);
  console.log('  - Assessment Type:', assessmentType.name);
  console.log('  - User Name:', userData.name);
  console.log('  - User Age:', userData.age);
  console.log('  - Number of Answers:', answers.length);
  console.log('  - Score:', normalizedAssessment.score, '(original:', assessment.score, ', type:', typeof assessment.score, ')');
  console.log('  - Total Score:', normalizedAssessment.total_score, '(original:', assessment.total_score, ', type:', typeof assessment.total_score, ')');
  console.log('  - Percentage:', normalizedAssessment.percentage, '(original:', assessment.percentage, ', type:', typeof assessment.percentage, ')');
  console.log('  - Risk Level:', assessment.risk_level);

  // Build detailed prompt with all assessment data
  console.log('[OpenAI Service] 🔨 Building prompt...');
  const prompt = buildAssessmentPrompt(normalizedAssessment, assessmentType, answers, userData);
  console.log('[OpenAI Service] ✅ Prompt built successfully');
  console.log('[OpenAI Service] Prompt length:', prompt.length, 'characters');
  console.log('[OpenAI Service] Prompt preview (first 500 chars):');
  console.log(prompt.substring(0, 500) + '...\n');

  try {
    console.log('');
    console.log('╔═══════════════════════════════════════════════════════════════════════════════╗');
    console.log('║              [OpenAI Service] 📤 PREPARING REQUEST TO OPENAI API             ║');
    console.log('╚═══════════════════════════════════════════════════════════════════════════════╝');
    console.log('');
    console.log('[OpenAI Service] 📋 Request Configuration:');
    console.log('  - Model: gpt-4o-mini');
    console.log('  - Temperature: 0.7');
    console.log('  - Max tokens: 2000');
    console.log('');
    
    const systemMessage = `Você é um psicólogo clínico especializado em avaliações neuropsicológicas e desenvolvimento infantil. 
          Sua função é analisar dados de triagens e gerar relatórios detalhados, científicos e empáticos baseados em:
          - Evidências científicas de livros e artigos acadêmicos
          - Análise cuidadosa dos dados fornecidos
          - Recomendações práticas e acionáveis
          
          IMPORTANTE: 
          - Sempre baseie suas análises em literatura científica
          - Seja empático e respeitoso
          - Forneça informações claras e compreensíveis
          - Inclua recomendações práticas
          - Não faça diagnósticos definitivos (apenas triagem)
          - Use linguagem técnica mas acessível`;

    console.log('[OpenAI Service] 📝 Message Details:');
    console.log('  - System message length:', systemMessage.length, 'characters');
    console.log('  - User message (prompt) length:', prompt.length, 'characters');
    console.log('  - Total tokens (estimated):', Math.ceil((systemMessage.length + prompt.length) / 4));
    console.log('');
    
    const startTime = Date.now();
    console.log('\n');
    console.log('████████████████████████████████████████████████████████████████████████████');
    console.log('████████████████████████████████████████████████████████████████████████████');
    console.log('████ [OpenAI Service] 🚀 ENVIANDO REQUISIÇÃO PARA OPENAI API ████');
    console.log('████████████████████████████████████████████████████████████████████████████');
    console.log('████████████████████████████████████████████████████████████████████████████');
    console.log(`[OpenAI Service] ⏱️  Início: ${new Date().toISOString()}`);
    console.log(`[OpenAI Service] 🔗 Endpoint: https://api.openai.com/v1/chat/completions`);
    console.log(`[OpenAI Service] 📦 Model: gpt-4o-mini`);
    console.log(`[OpenAI Service] 📊 Prompt size: ${prompt.length} characters`);
    console.log(`[OpenAI Service] 📊 System message size: ${systemMessage.length} characters`);
    console.log('');
    console.log('[OpenAI Service] ⏳ Aguardando resposta da OpenAI...');
    console.log('');
    
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini', // Using GPT-4o-mini for cost efficiency, can be changed to gpt-4 if needed
      messages: [
        {
          role: 'system',
          content: systemMessage,
        },
        {
          role: 'user',
          content: prompt,
        },
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    const endTime = Date.now();
    const duration = endTime - startTime;
    console.log('');
    console.log('╔═══════════════════════════════════════════════════════════════════════════════╗');
    console.log('║              [OpenAI Service] ✅ RESPONSE RECEIVED FROM OPENAI                ║');
    console.log('╚═══════════════════════════════════════════════════════════════════════════════╝');
    console.log('[OpenAI Service] ⏱️  Request completed in:', duration, 'ms');
    console.log('[OpenAI Service] ⏱️  Request completed at:', new Date().toISOString());
    console.log('');
    
    console.log('[OpenAI Service] 📥 Response details:');
    console.log('  - ID:', completion.id);
    console.log('  - Model:', completion.model);
    console.log('  - Created:', completion.created);
    console.log('  - Choices count:', completion.choices?.length || 0);
    console.log('  - Usage:', JSON.stringify(completion.usage, null, 2));

    if (!completion.choices || completion.choices.length === 0) {
      console.error('[OpenAI Service] ❌ No choices in response');
      console.error('[OpenAI Service] Full response:', JSON.stringify(completion, null, 2));
      throw new Error('OpenAI retornou resposta sem choices');
    }

    const firstChoice = completion.choices[0];
    console.log('[OpenAI Service] First choice details:');
    console.log('  - Finish reason:', firstChoice.finish_reason);
    console.log('  - Index:', firstChoice.index);
    console.log('  - Message role:', firstChoice.message?.role);
    console.log('  - Message content length:', firstChoice.message?.content?.length || 0);

    const report = firstChoice.message?.content || '';
    
    if (!report) {
      console.error('[OpenAI Service] ❌ OpenAI returned empty content');
      console.error('[OpenAI Service] First choice:', JSON.stringify(firstChoice, null, 2));
      console.error('[OpenAI Service] Full response:', JSON.stringify(completion, null, 2));
      throw new Error('OpenAI não retornou conteúdo');
    }

    console.log('[OpenAI Service] ✅ Report generated successfully');
    console.log('[OpenAI Service] Report length:', report.length, 'characters');
    console.log('[OpenAI Service] Report preview (first 300 chars):');
    console.log('─'.repeat(60));
    console.log(report.substring(0, 300) + '...');
    console.log('─'.repeat(60));
    console.log('[OpenAI Service] ========== Report Generation Complete ==========\n');

    return report;
  } catch (error: any) {
    console.error('\n========== [OpenAI Service] ERROR ==========');
    console.error('[OpenAI Service] Error type:', error.constructor.name);
    console.error('[OpenAI Service] Error message:', error.message);
    console.error('[OpenAI Service] Error code:', error.code);
    console.error('[OpenAI Service] Error status:', error.status);
    console.error('[OpenAI Service] Error response:', error.response);
    
    if (error.stack) {
      console.error('[OpenAI Service] Error stack:');
      console.error(error.stack);
    }
    
    console.error('[OpenAI Service] ============================================\n');
    
    throw new Error(`Erro ao gerar relatório por IA: ${error.message || 'Erro desconhecido'}`);
  }
}

/**
 * Build comprehensive prompt for AI analysis
 */
function buildAssessmentPrompt(
  assessment: Assessment,
  assessmentType: { name: string; full_name: string; description?: string },
  answers: AssessmentAnswer[],
  userData: { name: string; age: string }
): string {
  console.log('[OpenAI Service] 🔨 Building prompt with data:');
  console.log('  - Assessment:', assessment.id);
  console.log('  - Type:', assessmentType.name);
  console.log('  - Answers count:', answers.length);
  console.log('  - User:', userData.name, userData.age);
  // Group answers by category
  console.log('[OpenAI Service] 📊 Grouping answers by category...');
  const answersByCategory: Record<string, AssessmentAnswer[]> = {};
  answers.forEach(answer => {
    const category = answer.category || 'Geral';
    if (!answersByCategory[category]) {
      answersByCategory[category] = [];
    }
    answersByCategory[category].push(answer);
  });
  console.log('[OpenAI Service] Categories found:', Object.keys(answersByCategory).join(', '));

  // Calculate category scores
  console.log('[OpenAI Service] 📈 Calculating category scores...');
  const categoryScores: Record<string, { total: number; count: number; average: number }> = {};
  Object.keys(answersByCategory).forEach(category => {
    const categoryAnswers = answersByCategory[category];
    const total = categoryAnswers.reduce((sum, a) => sum + a.answer_value, 0);
    const count = categoryAnswers.length;
    categoryScores[category] = {
      total,
      count,
      average: count > 0 ? total / count : 0,
    };
    console.log(`[OpenAI Service]   ${category}: ${total} points, ${count} questions, avg: ${categoryScores[category].average.toFixed(2)}`);
  });

  // Build answers summary
  console.log('[OpenAI Service] 📝 Building answers summary...');
  const answersSummary = answers.map((answer, index) => {
    return `Pergunta ${index + 1}${answer.question_text ? `: ${answer.question_text}` : ''}
    Categoria: ${answer.category || 'Geral'}
    Resposta: ${answer.answer_value} (escala 0-4)`;
  }).join('\n\n');
  console.log('[OpenAI Service] Answers summary length:', answersSummary.length, 'characters');

  const prompt = `
# ANÁLISE DE TRIAGEM - ${assessmentType.full_name.toUpperCase()}

## DADOS DO PARTICIPANTE
- Nome: ${userData.name}
- Idade: ${userData.age} anos
- Tipo de Triagem: ${assessmentType.full_name} (${assessmentType.name})
${assessmentType.description ? `- Descrição: ${assessmentType.description}` : ''}

## RESULTADOS DA TRIAGEM
- Pontuação Total: ${Number(assessment.score || 0)} de ${Number(assessment.total_score || 0)} pontos
- Percentual: ${Number(assessment.percentage || 0).toFixed(2)}%
- Nível de Risco: ${assessment.risk_level || 'Não definido'}
- Tempo de Resposta: ${Math.floor((Number(assessment.time_spent_seconds) || 0) / 60)} minutos e ${(Number(assessment.time_spent_seconds) || 0) % 60} segundos
- Data da Triagem: ${assessment.completed_at ? new Date(assessment.completed_at).toLocaleDateString('pt-BR') : 'N/A'}

## ANÁLISE POR CATEGORIA
${Object.keys(categoryScores).map(category => {
  const score = categoryScores[category];
  return `### ${category}
- Total de Pontos: ${score.total} de ${score.count * 4} possíveis
- Média: ${score.average.toFixed(2)} (escala 0-4)
- Número de Questões: ${score.count}`;
}).join('\n\n')}

## RESPOSTAS DETALHADAS
${answersSummary}

## INSTRUÇÕES PARA ANÁLISE

Por favor, gere um relatório completo e detalhado seguindo esta estrutura:

### 1. RESUMO EXECUTIVO
- Resuma de forma clara e objetiva o que os dados da triagem indicam sobre ${userData.name}
- Destaque os principais pontos de atenção identificados
- Seja empático e respeitoso na linguagem

### 2. ANÁLISE DETALHADA POR CATEGORIA
Para cada categoria avaliada:
- Analise os padrões de resposta
- Explique o que esses padrões podem indicar
- Baseie-se em literatura científica sobre ${assessmentType.full_name}
- Cite conceitos relevantes de livros e artigos científicos

### 3. INTERPRETAÇÃO DOS RESULTADOS
- Interprete a pontuação geral e o nível de risco
- Explique o que esses números significam na prática
- Relacione com o desenvolvimento típico para a idade de ${userData.age} anos
- Destaque pontos fortes e áreas que podem precisar de atenção

### 4. RECOMENDAÇÕES BASEADAS EM EVIDÊNCIAS
- Forneça recomendações práticas e acionáveis
- Baseie-se em intervenções com evidência científica
- Inclua sugestões para pais/cuidadores
- Sugira quando buscar avaliação profissional mais detalhada

### 5. OBSERVAÇÕES IMPORTANTES
- Lembre que esta é uma triagem, não um diagnóstico definitivo
- Enfatize a importância de avaliação profissional quando necessário
- Seja claro sobre limitações da triagem

IMPORTANTE: 
- Use linguagem técnica mas acessível
- Baseie todas as análises em literatura científica
- Seja empático e respeitoso
- Forneça informações úteis e práticas
- Formate o texto de forma clara e organizada

Gere o relatório completo agora:
`;

  console.log('[OpenAI Service] ✅ Prompt construction complete');
  console.log('[OpenAI Service] Final prompt length:', prompt.length, 'characters');
  console.log('[OpenAI Service] Prompt sections:');
  console.log('  - Header:', prompt.substring(0, 100).replace(/\n/g, ' '));
  console.log('  - Participant data: Included');
  console.log('  - Results: Included');
  console.log('  - Category analysis:', Object.keys(categoryScores).length, 'categories');
  console.log('  - Answers:', answers.length, 'answers');
  console.log('  - Instructions: Included');

  return prompt;
}

/**
 * Get assessment recommendation based on user answers to assistant questions
 */
export async function getAssessmentRecommendation(answers: Record<string, string>): Promise<{
  recommendedTest: string;
  testName: string;
  explanation: string;
  confidence: string;
}> {
  if (!config.openai.apiKey) {
    throw new Error('OpenAI API Key não configurada');
  }

  console.log('[OpenAI Service] 🤖 Getting assessment recommendation from AI assistant');
  console.log('[OpenAI Service] Answers received:', answers);

  // Map answers to readable format
  const ageMap: Record<string, string> = {
    '2-4': '2 a 4 anos',
    '5-7': '5 a 7 anos',
    '8-12': '8 a 12 anos',
    '13-17': '13 a 17 anos',
  };

  const behaviorMap: Record<string, string> = {
    'never': 'Nunca ou raramente',
    'sometimes': 'Às vezes',
    'often': 'Frequentemente',
    'always': 'Sempre ou quase sempre',
  };

  const systemMessage = `Você é um assistente especializado em desenvolvimento infantil e transtornos do neurodesenvolvimento. 
Sua função é analisar respostas de pais/responsáveis sobre o comportamento de uma criança e recomendar qual teste de triagem 
é mais adequado para investigar possíveis transtornos.

Testes disponíveis:
- TDAH (Transtorno do Déficit de Atenção e Hiperatividade): Para sintomas de desatenção, hiperatividade e impulsividade
- TEA (Transtorno do Espectro Autista): Para dificuldades em comunicação social e comportamentos repetitivos
- TDL (Transtorno do Desenvolvimento da Linguagem): Para atrasos na aquisição e uso da linguagem
- Dislexia: Para dificuldades na leitura, escrita e processamento fonológico
- Discalculia: Para dificuldades específicas com números e cálculos matemáticos
- Disgrafia: Para dificuldades na expressão escrita, caligrafia e ortografia
- TPAS (Transtorno do Processamento Auditivo): Para dificuldades no processamento de informações auditivas
- TPV (Transtorno do Processamento Visual): Para dificuldades na interpretação de informações visuais
- TDC (Transtorno do Desenvolvimento da Coordenação): Para dificuldades motoras e de coordenação
- Apraxia de Fala: Para dificuldades no planejamento e coordenação dos movimentos da fala
- Superdotação: Para identificar altas habilidades
- Ansiedade Infantil: Para sintomas de ansiedade, preocupação excessiva e comportamentos evitativos

IMPORTANTE: 
- Analise TODAS as respostas fornecidas
- Considere a idade da criança (alguns transtornos são mais comuns em certas faixas etárias)
- Se múltiplos sinais estiverem presentes, priorize o mais significativo
- Se não houver sinais claros, recomende o teste mais geral ou explique que pode ser desenvolvimento típico
- Seja específico e claro na explicação
- Use linguagem acessível para pais/responsáveis

Responda APENAS em formato JSON válido com a seguinte estrutura:
{
  "recommendedTest": "Nome do teste (ex: TDAH, TEA, TDL)",
  "testName": "Nome completo do teste",
  "explanation": "Explicação detalhada de por que este teste foi recomendado, baseado nas respostas fornecidas",
  "confidence": "Alto", "Médio" ou "Baixo"
}`;

  const userMessage = `Analise as seguintes respostas sobre o comportamento de uma criança e recomende o teste de triagem mais adequado:

Idade da criança: ${ageMap[answers.age] || answers.age || 'Não informado'}

Dificuldade para manter atenção: ${behaviorMap[answers.attention] || answers.attention || 'Não informado'}
Hiperatividade/movimento constante: ${behaviorMap[answers.hyperactivity] || answers.hyperactivity || 'Não informado'}
Dificuldades de linguagem/comunicação: ${behaviorMap[answers.language] || answers.language || 'Não informado'}
Dificuldades de interação social: ${behaviorMap[answers.social] || answers.social || 'Não informado'}
Comportamentos repetitivos: ${behaviorMap[answers.repetitive] || answers.repetitive || 'Não informado'}
Dificuldades de aprendizagem: ${behaviorMap[answers.learning] || answers.learning || 'Não informado'}
Impulsividade: ${behaviorMap[answers.impulsivity] || answers.impulsivity || 'Não informado'}

Baseado nessas informações, qual teste de triagem você recomenda e por quê?`;

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: systemMessage,
        },
        {
          role: 'user',
          content: userMessage,
        },
      ],
      temperature: 0.7,
      max_tokens: 1000,
      response_format: { type: 'json_object' },
    });

    const responseContent = completion.choices[0]?.message?.content;
    if (!responseContent) {
      throw new Error('OpenAI não retornou conteúdo');
    }

    console.log('[OpenAI Service] ✅ Recommendation received');
    console.log('[OpenAI Service] Response:', responseContent);

    const recommendation = JSON.parse(responseContent);

    // Validate response structure
    if (!recommendation.recommendedTest || !recommendation.explanation) {
      throw new Error('Resposta da IA em formato inválido');
    }

    // Map test names
    const testNameMap: Record<string, string> = {
      'TDAH': 'Transtorno do Déficit de Atenção e Hiperatividade',
      'TEA': 'Transtorno do Espectro Autista',
      'TDL': 'Transtorno do Desenvolvimento da Linguagem',
      'Dislexia': 'Transtorno de Aprendizagem - Dislexia',
      'Discalculia': 'Transtorno de Aprendizagem - Discalculia',
      'Disgrafia': 'Transtorno da Escrita - Disgrafia',
      'TPAS': 'Transtorno do Processamento Auditivo',
      'TPV': 'Transtorno do Processamento Visual',
      'TDC': 'Transtorno do Desenvolvimento da Coordenação',
      'Apraxia': 'Apraxia de Fala na Infância',
      'Superdotação': 'Altas Habilidades / Superdotação',
      'Ansiedade': 'Transtorno de Ansiedade Infantil',
    };

    return {
      recommendedTest: recommendation.recommendedTest,
      testName: recommendation.testName || testNameMap[recommendation.recommendedTest] || recommendation.recommendedTest,
      explanation: recommendation.explanation,
      confidence: recommendation.confidence || 'Médio',
    };
  } catch (error: any) {
    console.error('[OpenAI Service] ❌ Error getting recommendation:', error);
    throw new Error(`Erro ao obter recomendação: ${error.message || 'Erro desconhecido'}`);
  }
}

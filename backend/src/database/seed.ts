import pool from '../config/database';
import bcrypt from 'bcryptjs';

async function seed() {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();
    
    console.log('🌱 Iniciando seed do banco de dados...');
    
    // ============================================
    // 1. ROLES - Perfis do Sistema
    // ============================================
    console.log('📝 Inserindo roles...');
    await connection.execute(`
      INSERT IGNORE INTO roles (id, name, slug, description) VALUES
      (1, 'Administrador', 'admin', 'Administrador completo do sistema com acesso total'),
      (2, 'Profissional', 'professional', 'Profissional de saúde (Psicólogo, Neuropsicólogo, Fonoaudiólogo)'),
      (3, 'Responsável', 'parent', 'Pais, mães e responsáveis'),
      (4, 'Escola', 'school', 'Instituições de ensino')
    `);
    console.log('✅ Roles inseridos');
    
    // ============================================
    // 2. PERMISSIONS - Permissões do Sistema
    // ============================================
    console.log('📝 Inserindo permissions...');
    await connection.execute(`
      INSERT IGNORE INTO permissions (id, name, slug, description, resource, action) VALUES
      -- Dashboard
      (1, 'Ver Dashboard', 'dashboard.view', 'Visualizar dashboard principal', 'dashboard', 'view'),
      
      -- Usuários
      (2, 'Gerenciar Usuários', 'users.manage', 'Criar, editar e deletar usuários', 'users', 'manage'),
      (3, 'Ver Usuários', 'users.view', 'Visualizar lista de usuários', 'users', 'view'),
      (4, 'Editar Usuários', 'users.edit', 'Editar informações de usuários', 'users', 'edit'),
      (5, 'Deletar Usuários', 'users.delete', 'Deletar usuários do sistema', 'users', 'delete'),
      
      -- Avaliações
      (6, 'Criar Avaliações', 'assessments.create', 'Criar novas avaliações', 'assessments', 'create'),
      (7, 'Ver Avaliações', 'assessments.view', 'Visualizar avaliações', 'assessments', 'view'),
      (8, 'Editar Avaliações', 'assessments.edit', 'Editar avaliações', 'assessments', 'edit'),
      (9, 'Deletar Avaliações', 'assessments.delete', 'Deletar avaliações', 'assessments', 'delete'),
      (10, 'Gerenciar Avaliações', 'assessments.manage', 'Gerenciar todas as avaliações', 'assessments', 'manage'),
      
      -- Relatórios
      (11, 'Ver Relatórios', 'reports.view', 'Visualizar relatórios', 'reports', 'view'),
      (12, 'Criar Relatórios', 'reports.create', 'Criar relatórios', 'reports', 'create'),
      (13, 'Aprovar Relatórios', 'reports.approve', 'Aprovar relatórios', 'reports', 'approve'),
      (14, 'Publicar Relatórios', 'reports.publish', 'Publicar relatórios', 'reports', 'publish'),
      (15, 'Gerenciar Relatórios', 'reports.manage', 'Gerenciar todos os relatórios', 'reports', 'manage'),
      
      -- Crianças/Pacientes
      (16, 'Gerenciar Crianças', 'children.manage', 'Gerenciar crianças/pacientes', 'children', 'manage'),
      (17, 'Ver Crianças', 'children.view', 'Visualizar crianças/pacientes', 'children', 'view'),
      (18, 'Criar Crianças', 'children.create', 'Cadastrar novas crianças/pacientes', 'children', 'create'),
      (19, 'Editar Crianças', 'children.edit', 'Editar informações de crianças/pacientes', 'children', 'edit'),
      
      -- Jogos
      (20, 'Gerenciar Jogos', 'games.manage', 'Gerenciar jogos terapêuticos', 'games', 'manage'),
      (21, 'Ver Jogos', 'games.view', 'Visualizar jogos', 'games', 'view'),
      
      -- Afiliados
      (22, 'Gerenciar Afiliados', 'affiliates.manage', 'Gerenciar sistema de afiliados', 'affiliates', 'manage'),
      (23, 'Ver Afiliados', 'affiliates.view', 'Visualizar informações de afiliados', 'affiliates', 'view'),
      
      -- Configurações
      (24, 'Gerenciar Configurações', 'settings.manage', 'Gerenciar configurações do sistema', 'settings', 'manage'),
      (25, 'Ver Configurações', 'settings.view', 'Visualizar configurações', 'settings', 'view')
    `);
    console.log('✅ Permissions inseridas');
    
    // ============================================
    // 3. ROLE_PERMISSIONS - Vincular Permissões aos Roles
    // ============================================
    console.log('📝 Vinculando permissions aos roles...');
    await connection.execute(`
      INSERT IGNORE INTO role_permissions (role_id, permission_id) VALUES
      -- Admin tem TODAS as permissões
      (1, 1), (1, 2), (1, 3), (1, 4), (1, 5), (1, 6), (1, 7), (1, 8), (1, 9), (1, 10),
      (1, 11), (1, 12), (1, 13), (1, 14), (1, 15), (1, 16), (1, 17), (1, 18), (1, 19),
      (1, 20), (1, 21), (1, 22), (1, 23), (1, 24), (1, 25),
      
      -- Professional (Psicólogo/Neuropsicólogo/Fonoaudiólogo)
      (2, 1), -- dashboard.view
      (2, 7), -- assessments.view
      (2, 6), -- assessments.create
      (2, 8), -- assessments.edit
      (2, 11), -- reports.view
      (2, 12), -- reports.create
      (2, 13), -- reports.approve
      (2, 17), -- children.view
      (2, 18), -- children.create
      (2, 19), -- children.edit
      (2, 16), -- children.manage (próprios pacientes)
      (2, 21), -- games.view
      
      -- Parent (Responsável)
      (3, 1), -- dashboard.view
      (3, 7), -- assessments.view
      (3, 6), -- assessments.create
      (3, 11), -- reports.view
      (3, 17), -- children.view
      (3, 18), -- children.create
      (3, 19), -- children.edit
      (3, 16), -- children.manage (próprios filhos)
      (3, 21), -- games.view
      (3, 22), -- affiliates.manage (pode ser afiliado)
      (3, 23), -- affiliates.view
      
      -- School (Escola)
      (4, 1), -- dashboard.view
      (4, 7), -- assessments.view
      (4, 6), -- assessments.create
      (4, 11), -- reports.view
      (4, 17), -- children.view
      (4, 18), -- children.create
      (4, 19), -- children.edit
      (4, 16), -- children.manage (próprios alunos)
      (4, 21) -- games.view
    `);
    console.log('✅ Role permissions vinculadas');
    
    // ============================================
    // 4. USERS - Usuários de Teste
    // ============================================
    console.log('📝 Criando usuários de teste...');
    
    const defaultPassword = await bcrypt.hash('12345678', 10); // Senha padrão: 12345678
    
    // Admin
    await connection.execute(`
      INSERT IGNORE INTO users (id, email, password_hash, name, phone, role_id, is_active, is_verified) VALUES
      (1, 'admin@desenvolvebem.com.br', ?, 'Administrador Sistema', '(11) 99999-9999', 1, TRUE, TRUE)
    `, [defaultPassword]);
    console.log('✅ Admin criado: admin@desenvolvebem.com.br / 12345678');
    
    // Professionals
    await connection.execute(`
      INSERT IGNORE INTO users (id, email, password_hash, name, phone, role_id, is_active, is_verified) VALUES
      (2, 'maria.silva@profissional.com', ?, 'Dra. Maria Silva', '(11) 98765-4321', 2, TRUE, TRUE),
      (3, 'joao.santos@profissional.com', ?, 'Dr. João Santos', '(11) 97654-3210', 2, TRUE, TRUE),
      (4, 'ana.costa@profissional.com', ?, 'Dra. Ana Costa', '(11) 96543-2109', 2, TRUE, TRUE)
    `, [defaultPassword, defaultPassword, defaultPassword]);
    console.log('✅ Professionals criados: maria.silva@profissional.com, joao.santos@profissional.com, ana.costa@profissional.com / 12345678');
    
    // Professional Profiles
    await connection.execute(`
      INSERT IGNORE INTO professional_profiles (user_id, crp, specialization, license_number, bio, years_experience) VALUES
      (2, 'CRP 06/123456', 'Neuropsicóloga', 'CRP 06/123456', 'Especialista em avaliação neuropsicológica infantil', 10),
      (3, 'CRP 06/234567', 'Psicólogo Clínico', 'CRP 06/234567', 'Especialista em TDAH e TEA', 8),
      (4, 'CRP 06/345678', 'Fonoaudióloga', 'CRP 06/345678', 'Especialista em linguagem infantil', 12)
    `);
    console.log('✅ Professional profiles criados');
    
    // Parents
    await connection.execute(`
      INSERT IGNORE INTO users (id, email, password_hash, name, phone, role_id, is_active, is_verified) VALUES
      (5, 'joao.responsavel@email.com', ?, 'João Santos', '(11) 95432-1098', 3, TRUE, TRUE),
      (6, 'maria.responsavel@email.com', ?, 'Maria Oliveira', '(11) 94321-0987', 3, TRUE, TRUE),
      (7, 'pedro.responsavel@email.com', ?, 'Pedro Costa', '(11) 93210-9876', 3, TRUE, TRUE)
    `, [defaultPassword, defaultPassword, defaultPassword]);
    console.log('✅ Parents criados: joao.responsavel@email.com, maria.responsavel@email.com, pedro.responsavel@email.com / 12345678');
    
    // Schools
    await connection.execute(`
      INSERT IGNORE INTO users (id, email, password_hash, name, phone, role_id, is_active, is_verified) VALUES
      (8, 'escola@colegioexemplo.edu.br', ?, 'Colégio Exemplo', '(11) 3210-9876', 4, TRUE, TRUE),
      (9, 'contato@escolanova.edu.br', ?, 'Escola Nova', '(11) 3109-8765', 4, TRUE, TRUE)
    `, [defaultPassword, defaultPassword]);
    console.log('✅ Schools criadas: escola@colegioexemplo.edu.br, contato@escolanova.edu.br / 12345678');
    
    // School Profiles
    await connection.execute(`
      INSERT IGNORE INTO school_profiles (user_id, cnpj, name, address, city, state, zip_code, phone, total_students) VALUES
      (8, '12.345.678/0001-90', 'Colégio Exemplo', 'Rua Exemplo, 123', 'São Paulo', 'SP', '01234-567', '(11) 3210-9876', 500),
      (9, '23.456.789/0001-91', 'Escola Nova', 'Av. Nova, 456', 'São Paulo', 'SP', '01234-568', '(11) 3109-8765', 300)
    `);
    console.log('✅ School profiles criados');
    
    // ============================================
    // 5. ASSESSMENT TYPES - Tipos de Avaliação
    // ============================================
    console.log('📝 Inserindo assessment types...');
    await connection.execute(`
      INSERT IGNORE INTO assessment_types (slug, name, full_name, description, short_description, icon, color, bg_color, gradient, duration_minutes, age_range_min, age_range_max) VALUES
      ('tdah', 'TDAH', 'Transtorno do Déficit de Atenção e Hiperatividade', 'Avalia sintomas de desatenção, hiperatividade e impulsividade', 'Avalia sinais de desatenção, hiperatividade e impulsividade', 'Zap', 'amber', 'bg-amber-100', 'from-amber-500 to-orange-500', 15, 4, 17),
      ('tea', 'TEA', 'Transtorno do Espectro Autista', 'Avalia padrões de comunicação social e comportamentos repetitivos', 'Avalia padrões de comunicação social e comportamentos repetitivos', 'Heart', 'blue', 'bg-blue-100', 'from-blue-500 to-cyan-500', 25, 2, 18),
      ('dislexia', 'Dislexia', 'Transtorno de Aprendizagem', 'Avalia dificuldades na leitura, escrita e processamento fonológico', 'Identifica sinais de dificuldades na leitura e escrita', 'BookOpen', 'amber', 'bg-amber-100', 'from-amber-500 to-orange-500', 20, 6, 14),
      ('superdotacao', 'Superdotação', 'Altas Habilidades', 'Identifica potencial acima da média em áreas intelectuais, criativas ou artísticas', 'Identifica potencial acima da média', 'Sparkles', 'yellow', 'bg-yellow-100', 'from-yellow-500 to-amber-500', 30, 4, 18),
      ('apraxia', 'Apraxia', 'Apraxia de Fala na Infância', 'Avalia dificuldades no planejamento e coordenação dos movimentos da fala', 'Avalia dificuldades na coordenação da fala', 'MessageSquare', 'rose', 'bg-rose-100', 'from-rose-500 to-pink-500', 15, 2, 12),
      ('tdl', 'TDL', 'Transtorno do Desenvolvimento da Linguagem', 'Avalia atrasos na aquisição e uso da linguagem', 'Avalia atrasos na linguagem', 'Users', 'teal', 'bg-teal-100', 'from-teal-500 to-cyan-500', 20, 3, 12),
      ('discalculia', 'Discalculia', 'Transtorno de Aprendizagem Matemática', 'Avalia dificuldades específicas com números e cálculos matemáticos', 'Avalia dificuldades com matemática', 'Calculator', 'indigo', 'bg-indigo-100', 'from-indigo-500 to-violet-500', 20, 6, 14),
      ('disgrafia', 'Disgrafia', 'Transtorno da Escrita', 'Avalia dificuldades na expressão escrita, caligrafia e ortografia', 'Avalia dificuldades na escrita', 'FileText', 'orange', 'bg-orange-100', 'from-orange-500 to-amber-500', 15, 6, 14),
      ('tpas', 'TPAS', 'Transtorno do Processamento Auditivo', 'Avalia dificuldades no processamento de informações auditivas', 'Avalia processamento auditivo', 'Music', 'cyan', 'bg-cyan-100', 'from-cyan-500 to-blue-500', 25, 5, 16),
      ('tpv', 'TPV', 'Transtorno do Processamento Visual', 'Avalia dificuldades na interpretação de informações visuais', 'Avalia processamento visual', 'Eye', 'emerald', 'bg-emerald-100', 'from-emerald-500 to-teal-500', 20, 5, 14),
      ('tdc', 'TDC', 'Transtorno do Desenvolvimento da Coordenação', 'Avalia dificuldades motoras e de coordenação', 'Avalia coordenação motora', 'HandMetal', 'pink', 'bg-pink-100', 'from-pink-500 to-rose-500', 20, 4, 12),
      ('ansiedade', 'Ansiedade', 'Transtorno de Ansiedade Infantil', 'Avalia sintomas de ansiedade, preocupação excessiva e comportamentos evitativos', 'Avalia sintomas de ansiedade', 'Zap', 'red', 'bg-red-100', 'from-red-500 to-rose-500', 15, 6, 17)
    `);
    console.log('✅ Assessment types inseridos');
    
    // ============================================
    // 6. GAME TYPES - Tipos de Jogos
    // ============================================
    console.log('📝 Inserindo game types...');
    await connection.execute(`
      INSERT IGNORE INTO game_types (slug, title, description, category, target_areas, age_range_min, age_range_max, duration_minutes, difficulty, color, is_popular, is_new) VALUES
      ('memory-match', 'Jogo da Memória Terapêutico', 'Exercita memória de trabalho e atenção visual', 'Cognitivo', '["TDAH", "Memória", "Atenção"]', 4, 12, 15, 'Fácil', 'from-violet-500 to-purple-600', TRUE, FALSE),
      ('focus-trainer', 'Treinador de Foco', 'Atividades interativas para melhorar sustentação da atenção', 'Atenção', '["TDAH", "Impulsividade", "Foco"]', 5, 14, 20, 'Médio', 'from-blue-500 to-cyan-600', TRUE, FALSE),
      ('speech-sounds', 'Sons e Palavras', 'Exercícios de consciência fonológica e articulação', 'Linguagem', '["Apraxia", "TDL", "Fonologia"]', 3, 10, 15, 'Fácil', 'from-emerald-500 to-teal-600', FALSE, TRUE),
      ('visual-perception', 'Percepção Visual', 'Atividades para desenvolver discriminação visual', 'Perceptual', '["TPV", "Dislexia", "Coordenação"]', 4, 12, 15, 'Médio', 'from-amber-500 to-orange-600', FALSE, FALSE),
      ('listening-skills', 'Escuta Ativa', 'Treinamento auditivo para melhorar processamento', 'Auditivo', '["TPAS", "Atenção Auditiva", "Linguagem"]', 5, 14, 15, 'Médio', 'from-pink-500 to-rose-600', FALSE, FALSE),
      ('fine-motor', 'Coordenação Motora Fina', 'Atividades de traçado e manipulação', 'Motor', '["TDC", "Disgrafia", "Coordenação"]', 4, 10, 20, 'Fácil', 'from-lime-500 to-green-600', FALSE, TRUE),
      ('puzzle-logic', 'Quebra-Cabeças Lógicos', 'Desafios de raciocínio lógico', 'Cognitivo', '["Superdotação", "Raciocínio", "Lógica"]', 6, 16, 30, 'Avançado', 'from-indigo-500 to-blue-600', TRUE, FALSE),
      ('math-games', 'Matemática Divertida', 'Jogos para desenvolver senso numérico', 'Matemática', '["Discalculia", "Raciocínio", "Números"]', 5, 14, 20, 'Médio', 'from-cyan-500 to-blue-600', FALSE, FALSE),
      ('reading-adventure', 'Aventura da Leitura', 'Atividades de decodificação e fluência', 'Leitura', '["Dislexia", "Fluência", "Compreensão"]', 6, 12, 25, 'Médio', 'from-red-500 to-pink-600', FALSE, FALSE),
      ('social-skills', 'Habilidades Sociais', 'Cenários interativos para praticar comunicação', 'Social', '["TEA", "Ansiedade", "Comunicação"]', 5, 16, 20, 'Médio', 'from-fuchsia-500 to-purple-600', FALSE, TRUE),
      ('calm-zone', 'Zona da Calma', 'Exercícios de respiração e mindfulness', 'Emocional', '["Ansiedade", "Regulação", "Relaxamento"]', 4, 16, 15, 'Fácil', 'from-sky-500 to-cyan-600', TRUE, FALSE),
      ('sequence-master', 'Mestre das Sequências', 'Atividades de sequenciamento visual e auditivo', 'Cognitivo', '["TDAH", "Planejamento", "Organização"]', 5, 12, 15, 'Médio', 'from-teal-500 to-emerald-600', FALSE, FALSE)
    `);
    console.log('✅ Game types inseridos');
    
    await connection.commit();
    console.log('\n✅ Seed completed successfully!');
    console.log('\n📋 Resumo dos usuários criados:');
    console.log('═══════════════════════════════════════════════════════════');
    console.log('🔐 Senha padrão para TODOS os usuários: 12345678');
    console.log('');
    console.log('👑 ADMINISTRADOR:');
    console.log('   admin@desenvolvebem.com.br');
    console.log('');
    console.log('👨‍⚕️ PROFISSIONAIS:');
    console.log('   maria.silva@profissional.com (Dra. Maria Silva - Neuropsicóloga)');
    console.log('   joao.santos@profissional.com (Dr. João Santos - Psicólogo)');
    console.log('   ana.costa@profissional.com (Dra. Ana Costa - Fonoaudióloga)');
    console.log('');
    console.log('👨‍👩‍👧‍👦 RESPONSÁVEIS:');
    console.log('   joao.responsavel@email.com (João Santos)');
    console.log('   maria.responsavel@email.com (Maria Oliveira)');
    console.log('   pedro.responsavel@email.com (Pedro Costa)');
    console.log('');
    console.log('🏫 ESCOLAS:');
    console.log('   escola@colegioexemplo.edu.br (Colégio Exemplo)');
    console.log('   contato@escolanova.edu.br (Escola Nova)');
    console.log('═══════════════════════════════════════════════════════════\n');
  } catch (error: any) {
    await connection.rollback();
    console.error('❌ Seed failed:', error.message);
    throw error;
  } finally {
    connection.release();
  }
}

// Run seed if called directly
if (require.main === module) {
  seed()
    .then(() => {
      console.log('✨ Seeding complete!');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Seeding error:', error);
      process.exit(1);
    });
}

export default seed;

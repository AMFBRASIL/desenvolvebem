import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { 
  ArrowLeft, 
  Save,
  Settings,
  Globe,
  Mail,
  CreditCard,
  Brain,
  Shield,
  Flag,
  Bell,
  CheckCircle2,
  XCircle,
  Loader2,
  Eye,
  EyeOff,
  TestTube,
  AlertCircle,
  Info
} from 'lucide-react';
import { toast } from 'sonner';
import { settingsApi } from '@/services/api';
import { motion } from 'framer-motion';

interface Setting {
  id: number;
  setting_key: string;
  setting_value: string | null;
  setting_type: 'string' | 'number' | 'boolean' | 'json' | 'email' | 'url' | 'password';
  category: string;
  label: string;
  description: string | null;
  is_public: boolean;
  is_encrypted: boolean;
}

export default function AdminSettings() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState<Record<string, Setting>>({});
  const [groupedSettings, setGroupedSettings] = useState<Record<string, Setting[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [changedSettings, setChangedSettings] = useState<Record<string, any>>({});
  const [showPasswords, setShowPasswords] = useState<Record<string, boolean>>({});
  const [testingConnection, setTestingConnection] = useState<string | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    setIsLoading(true);
    try {
      const response = await settingsApi.getAll();
      if (response.success && response.data) {
        const settingsMap: Record<string, Setting> = {};
        response.data.settings.forEach((setting: Setting) => {
          settingsMap[setting.setting_key] = setting;
        });
        setSettings(settingsMap);
        setGroupedSettings(response.data.grouped);
      }
    } catch (error: any) {
      console.error('Error loading settings:', error);
      toast.error('Erro ao carregar configurações');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSettingChange = (key: string, value: any) => {
    setChangedSettings(prev => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = async () => {
    if (Object.keys(changedSettings).length === 0) {
      toast.info('Nenhuma alteração para salvar');
      return;
    }

    setIsSaving(true);
    try {
      const settingsArray = Object.entries(changedSettings).map(([key, value]) => ({
        key,
        value,
      }));

      const response = await settingsApi.updateMultiple(settingsArray);
      if (response.success) {
        toast.success('Configurações salvas com sucesso!');
        setChangedSettings({});
        await loadSettings(); // Reload to get updated values
      }
    } catch (error: any) {
      console.error('Error saving settings:', error);
      toast.error(error.message || 'Erro ao salvar configurações');
    } finally {
      setIsSaving(false);
    }
  };

  const handleTestSMTP = async () => {
    const smtpSettings = {
      host: changedSettings.smtp_host || settings.smtp_host?.setting_value || '',
      port: Number(changedSettings.smtp_port || settings.smtp_port?.setting_value || 587),
      secure: changedSettings.smtp_secure !== undefined 
        ? changedSettings.smtp_secure 
        : settings.smtp_secure?.setting_value === 'true',
      user: changedSettings.smtp_user || settings.smtp_user?.setting_value || '',
      password: changedSettings.smtp_password || settings.smtp_password?.setting_value || '',
      from_email: changedSettings.smtp_from_email || settings.smtp_from_email?.setting_value || '',
    };

    if (!smtpSettings.host || !smtpSettings.user || !smtpSettings.password) {
      toast.error('Preencha todos os campos SMTP antes de testar');
      return;
    }

    setTestingConnection('smtp');
    try {
      const response = await settingsApi.testSMTP(smtpSettings);
      if (response.success) {
        toast.success('Conexão SMTP testada com sucesso!');
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao testar conexão SMTP');
    } finally {
      setTestingConnection(null);
    }
  };

  const handleTestOpenAI = async () => {
    const apiKey = changedSettings.ai_openai_api_key || settings.ai_openai_api_key?.setting_value || '';
    
    if (!apiKey) {
      toast.error('Informe a API Key da OpenAI antes de testar');
      return;
    }

    setTestingConnection('openai');
    try {
      const response = await settingsApi.testOpenAI(apiKey);
      if (response.success) {
        toast.success('Conexão OpenAI testada com sucesso!');
      }
    } catch (error: any) {
      toast.error(error.message || 'Erro ao testar conexão OpenAI');
    } finally {
      setTestingConnection(null);
    }
  };

  const getSettingValue = (key: string): any => {
    if (changedSettings[key] !== undefined) {
      return changedSettings[key];
    }
    const setting = settings[key];
    if (!setting) return '';
    
    if (setting.setting_type === 'boolean') {
      return setting.setting_value === 'true';
    }
    if (setting.setting_type === 'number') {
      return Number(setting.setting_value) || 0;
    }
    return setting.setting_value || '';
  };

  const togglePasswordVisibility = (key: string) => {
    setShowPasswords(prev => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const renderSettingField = (setting: Setting) => {
    const value = getSettingValue(setting.setting_key);
    const isPassword = setting.setting_type === 'password';
    const showPassword = showPasswords[setting.setting_key] || false;

    if (setting.setting_type === 'boolean') {
      return (
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <Label htmlFor={setting.setting_key} className="text-base font-semibold">
              {setting.label}
            </Label>
            {setting.description && (
              <p className="text-sm text-muted-foreground mt-1">{setting.description}</p>
            )}
          </div>
          <Switch
            id={setting.setting_key}
            checked={value}
            onCheckedChange={(checked) => handleSettingChange(setting.setting_key, checked)}
          />
        </div>
      );
    }

    if (setting.setting_type === 'number') {
      return (
        <div className="space-y-2">
          <Label htmlFor={setting.setting_key} className="text-base font-semibold">
            {setting.label}
          </Label>
          {setting.description && (
            <p className="text-sm text-muted-foreground">{setting.description}</p>
          )}
          <Input
            id={setting.setting_key}
            type="number"
            value={value}
            onChange={(e) => handleSettingChange(setting.setting_key, Number(e.target.value))}
            className="mt-2"
          />
        </div>
      );
    }

    // String, email, url, password
    return (
      <div className="space-y-2">
        <Label htmlFor={setting.setting_key} className="text-base font-semibold">
          {setting.label}
        </Label>
        {setting.description && (
          <p className="text-sm text-muted-foreground">{setting.description}</p>
        )}
        <div className="relative">
          <Input
            id={setting.setting_key}
            type={isPassword && !showPassword ? 'password' : 'text'}
            value={value}
            onChange={(e) => handleSettingChange(setting.setting_key, e.target.value)}
            className={isPassword ? 'pr-10' : ''}
            placeholder={setting.setting_type === 'email' ? 'exemplo@email.com' : ''}
          />
          {isPassword && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="absolute right-0 top-0 h-full"
              onClick={() => togglePasswordVisibility(setting.setting_key)}
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </Button>
          )}
        </div>
      </div>
    );
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Acesso Negado</h1>
          <p className="text-muted-foreground">Apenas administradores podem acessar esta página.</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const hasChanges = Object.keys(changedSettings).length > 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/10 to-background pb-24 md:pb-6">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-sm border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link to="/dashboard" className="p-2 -ml-2 hover:bg-muted rounded-lg transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="font-bold text-foreground">Configurações do Sistema</h1>
              <p className="text-xs text-muted-foreground">Gerencie todas as configurações da plataforma</p>
            </div>
          </div>
          {hasChanges && (
            <Button
              onClick={handleSave}
              disabled={isSaving}
              className="gap-2 bg-gradient-to-r from-violet-500 to-indigo-600"
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Salvar Alterações
                </>
              )}
            </Button>
          )}
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-7xl">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 md:grid-cols-3 lg:grid-cols-6 mb-6 h-auto">
            <TabsTrigger value="general" className="gap-2">
              <Globe className="w-4 h-4" />
              <span className="hidden sm:inline">Geral</span>
            </TabsTrigger>
            <TabsTrigger value="email" className="gap-2">
              <Mail className="w-4 h-4" />
              <span className="hidden sm:inline">Email</span>
            </TabsTrigger>
            <TabsTrigger value="payment" className="gap-2">
              <CreditCard className="w-4 h-4" />
              <span className="hidden sm:inline">Pagamento</span>
            </TabsTrigger>
            <TabsTrigger value="ai" className="gap-2">
              <Brain className="w-4 h-4" />
              <span className="hidden sm:inline">IA</span>
            </TabsTrigger>
            <TabsTrigger value="security" className="gap-2">
              <Shield className="w-4 h-4" />
              <span className="hidden sm:inline">Segurança</span>
            </TabsTrigger>
            <TabsTrigger value="features" className="gap-2">
              <Flag className="w-4 h-4" />
              <span className="hidden sm:inline">Features</span>
            </TabsTrigger>
          </TabsList>

          {/* General Settings */}
          <TabsContent value="general" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="w-5 h-5" />
                  Configurações Gerais
                </CardTitle>
                <CardDescription>
                  Configurações básicas da plataforma
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {groupedSettings.general?.map((setting) => (
                  <motion.div
                    key={setting.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-lg border bg-card"
                  >
                    {renderSettingField(setting)}
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Email/SMTP Settings */}
          <TabsContent value="email" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="w-5 h-5" />
                  Configurações de Email (SMTP)
                </CardTitle>
                <CardDescription>
                  Configure o servidor SMTP para envio de emails
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {groupedSettings.email?.map((setting) => (
                  <motion.div
                    key={setting.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-lg border bg-card"
                  >
                    {renderSettingField(setting)}
                  </motion.div>
                ))}
                <div className="flex justify-end pt-4 border-t">
                  <Button
                    onClick={handleTestSMTP}
                    disabled={testingConnection === 'smtp'}
                    variant="outline"
                    className="gap-2"
                  >
                    {testingConnection === 'smtp' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Testando...
                      </>
                    ) : (
                      <>
                        <TestTube className="w-4 h-4" />
                        Testar Conexão SMTP
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Payment Settings */}
          <TabsContent value="payment" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Configurações de Pagamento
                </CardTitle>
                <CardDescription>
                  Integração com Mercado Pago
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {groupedSettings.payment?.map((setting) => (
                  <motion.div
                    key={setting.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-lg border bg-card"
                  >
                    {renderSettingField(setting)}
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* AI Settings */}
          <TabsContent value="ai" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="w-5 h-5" />
                  Configurações de Inteligência Artificial
                </CardTitle>
                <CardDescription>
                  Configurações da integração com OpenAI
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {groupedSettings.ai?.map((setting) => (
                  <motion.div
                    key={setting.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-lg border bg-card"
                  >
                    {renderSettingField(setting)}
                  </motion.div>
                ))}
                <div className="flex justify-end pt-4 border-t">
                  <Button
                    onClick={handleTestOpenAI}
                    disabled={testingConnection === 'openai'}
                    variant="outline"
                    className="gap-2"
                  >
                    {testingConnection === 'openai' ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Testando...
                      </>
                    ) : (
                      <>
                        <TestTube className="w-4 h-4" />
                        Testar Conexão OpenAI
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Security Settings */}
          <TabsContent value="security" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="w-5 h-5" />
                  Configurações de Segurança
                </CardTitle>
                <CardDescription>
                  JWT, senhas e rate limiting
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {groupedSettings.security?.map((setting) => (
                  <motion.div
                    key={setting.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-lg border bg-card"
                  >
                    {renderSettingField(setting)}
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Feature Flags */}
          <TabsContent value="features" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Flag className="w-5 h-5" />
                  Feature Flags
                </CardTitle>
                <CardDescription>
                  Ative ou desative funcionalidades do sistema
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {groupedSettings.features?.map((setting) => (
                  <motion.div
                    key={setting.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 rounded-lg border bg-card"
                  >
                    {renderSettingField(setting)}
                  </motion.div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Save Button Fixed Bottom */}
        {hasChanges && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="fixed bottom-4 right-4 z-50"
          >
            <Card className="shadow-2xl border-2 border-violet-500">
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <AlertCircle className="w-4 h-4 text-amber-500" />
                    <span>{Object.keys(changedSettings).length} alteração(ões) não salva(s)</span>
                  </div>
                  <Button
                    onClick={handleSave}
                    disabled={isSaving}
                    size="lg"
                    className="gap-2 bg-gradient-to-r from-violet-500 to-indigo-600"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Salvando...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Salvar Tudo
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </main>
    </div>
  );
}

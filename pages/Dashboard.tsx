
import React, { useState, useEffect, useRef } from 'react';
import { EmptyBoard } from './components/EmptyBoard';
import { parseDateOnly, startOfToday } from './lib/dates';
import { TemplateAction } from './lib/templates';
import { buildTemplateActions } from './lib/templateActions';
import { Sidebar } from './components/Sidebar';
import { IndicatorCard } from './components/IndicatorCard';
import { AccountSettings } from './components/AccountSettings';
import { IndicatorModal, UpgradeModal, ConfirmModal } from './components/Modals';
import { objetivoConcluido } from './lib/indicatorStatus';
import { rastrear } from './lib/pixel';
// Login import removed as routing handles it
// import { INITIAL_INDICATORS, INITIAL_USER } from './constants'; // Removed initial data import
import { INITIAL_USER, STRIPE_CHECKOUT_URL, STRIPE_PORTAL_URL } from './constants';
import { Indicator, PlanType, UserProfile, IndicatorUnit } from './types';
import { Menu, Loader2, CheckCircle2 } from 'lucide-react';
import { supabase } from './lib/supabaseClient'; // Import supabase client

import { useAuth } from './context/AuthContext';

export const Dashboard = () => {
  const { session, loading, signOut } = useAuth();
  const [indicators, setIndicators] = useState<Indicator[]>([]);
  const [user, setUser] = useState<UserProfile>(INITIAL_USER);
  const [currentView, setCurrentView] = useState<'board' | 'account'>('board');
  // Initialize sidebar state based on screen width
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 768; // 768px is the 'md' breakpoint
    }
    return true;
  });
  const [activeIndicatorId, setActiveIndicatorId] = useState<string | null>(null);
  const [indicatorsLoaded, setIndicatorsLoaded] = useState(false);
  const boardRef = useRef<HTMLDivElement>(null);

  // Leva o quadro até o cartão do indicador escolhido na barra lateral.
  const scrollToIndicator = (id: string) => {
    setTimeout(() => {
      const card = boardRef.current?.querySelector<HTMLElement>(`[data-indicator-id="${id}"]`);
      card?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
    }, 50);
  };

  // Modals State
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showIndicatorModal, setShowIndicatorModal] = useState(false);
  const [editingIndicator, setEditingIndicator] = useState<Indicator | null>(null);
  const [confirmar, setConfirmar] = useState<{ titulo: string; texto: string; botao: string; acao: () => void } | null>(null);
  const [verConcluidos, setVerConcluidos] = useState(false);
  const [posicaoCelular, setPosicaoCelular] = useState(0);

  // Handle screen resize
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Fetch data from Supabase
  const fetchIndicators = async () => {
    if (!session?.user) return;

    try {
      const { data, error } = await supabase
        .from('indicators')
        .select(`
          *,
          actions (
            *,
            subTasks:sub_tasks (*)
          ),
          measurements:indicator_measurements (*)
        `)
        .order('created_at', { ascending: true });

      if (error) {
        console.error('Error fetching indicators:', error);
        return;
      }

      // Transform data to match local Types
      const mappedIndicators: Indicator[] = (data || []).map((ind: any) => ({
        id: ind.id,
        title: ind.title,
        description: ind.description,
        unit: ind.unit,
        initialValue: Number(ind.initial_value),
        targetValue: Number(ind.target_value),
        targetDate: undefined, // o prazo é sempre a data da última tarefa
        startDate: (ind.created_at || new Date().toISOString()).slice(0, 10),
        conferidoEm: ind.resultado_conferido_em || undefined,
        measurements: (ind.measurements || [])
          .map((m: any) => ({
            id: m.id,
            value: Number(m.value),
            measuredAt: m.measured_at,
            note: m.note || undefined,
            createdAt: m.created_at,
          }))
          // Mais recente primeiro (pela data do resultado; empate pela hora do lançamento)
          .sort((a: any, b: any) =>
            b.measuredAt.localeCompare(a.measuredAt) || b.createdAt.localeCompare(a.createdAt)),
        currentValue: 0, // Will be calculated below
        plannedValue: 0,
        actions: (ind.actions || []).map((act: any) => ({
          id: act.id,
          title: act.title,
          description: act.description,
          responsible: act.responsible,
          contribution: Number(act.contribution),
          deadline: act.deadline,
          completed: act.completed,
          completedAt: act.completed_at,
          subTasks: (act.subTasks || []).map((st: any) => ({
            id: st.id,
            title: st.title,
            responsible: st.responsible,
            deadline: st.deadline,
            completed: st.completed
          }))
        }))
      }));

      // Calculate current values
      const indicatorsWithCalculatedValues = mappedIndicators.map(ind => {
        const completedSum = ind.actions
          .filter(a => a.completed)
          .reduce((sum, a) => sum + a.contribution, 0);
        const plannedValue = ind.initialValue + completedSum;
        return {
          ...ind,
          plannedValue,
          // O número da meta é sempre o que as tarefas feitas trouxeram.
          currentValue: plannedValue,
        };
      });

      setIndicators(indicatorsWithCalculatedValues);

      // Set active indicator if none selected or invalid
      if (!activeIndicatorId || !indicatorsWithCalculatedValues.find(i => i.id === activeIndicatorId)) {
        if (indicatorsWithCalculatedValues.length > 0) {
          setActiveIndicatorId(indicatorsWithCalculatedValues[0].id);
        }
      }

    } catch (error) {
      console.error('Unexpected error fetching indicators:', error);
    } finally {
      setIndicatorsLoaded(true);
    }
  };

  // Fetch user profile
  const fetchProfile = async () => {
    if (!session?.user) return;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', session.user.id)
      .single();

    if (data) {
      setUser(prev => ({
        ...prev,
        name: data.full_name || session.user.user_metadata?.full_name || prev.name,
        phone: data.phone || '',
        plan: data.plan as PlanType,
        whatsappNotifications: data.whatsapp_notifications,
        weeklySummary: data.weekly_summary !== false,
      }));
    }
  };

  useEffect(() => {
    if (session?.user) {
      setUser(prev => ({
        ...prev,
        email: session.user.email || prev.email,
      }));
      setCurrentView('board'); // Force redirect to board on login
      fetchIndicators();
      fetchProfile();
    }
    // Depende só do ID do usuário: o Supabase troca o objeto `session` a cada
    // renovação de token e ao voltar para a aba, e isso jogava a pessoa de
    // volta para "Indicadores" e recarregava tudo.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id]);

  // Check for Stripe success return.
  // The plan is ONLY changed by the stripe-webhook Edge Function (server side).
  // Here we just wait for the webhook to update the profile and re-read it.
  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    if (query.get('success') !== 'true' || !session?.user) return;

    let cancelled = false;
    const userId = session.user.id;

    const finish = (message: string) => {
      // Clean URL so a refresh doesn't repeat this
      window.history.replaceState({}, '', window.location.pathname);
      alert(message);
    };

    const waitForPlan = async () => {
      for (let attempt = 0; attempt < 10; attempt++) {
        const { data } = await supabase
          .from('profiles')
          .select('plan')
          .eq('id', userId)
          .single();
        if (cancelled) return;

        if (data?.plan === 'basic') {
          setUser(prev => ({ ...prev, plan: 'basic' }));
          // Anúncios: conta a assinatura do Pro (só envia se aceitou os cookies).
          rastrear('Subscribe', { value: 29, currency: 'BRL', predicted_ltv: 29 * 6 });
          finish('Parabéns! Seu Plano Pro foi ativado com sucesso.');
          return;
        }
        await new Promise(resolve => setTimeout(resolve, 3000));
        if (cancelled) return;
      }
      finish('Recebemos seu pagamento e o Plano Pro está sendo ativado. Atualize a página em alguns minutos.');
    };

    waitForPlan();
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user?.id]);

  if (loading) {
    return <div className="flex h-screen items-center justify-center bg-[#f8fafc]">Carregando...</div>;
  }

  // Login Handler REMOVED - Routing handles this

  const handleOpenCreateModal = () => {
    if (user.plan === 'free' && indicators.length >= 2) {
      setShowUpgradeModal(true);
    } else {
      setEditingIndicator(null);
      setShowIndicatorModal(true);
    }
  };

  // Na criação, startValue é o valor de hoje; na edição, é o valor inicial
  // (ponto de partida) — o valor atual vem dos resultados registrados.
  const handleSaveIndicator = async (data: { title: string; description?: string; unit: IndicatorUnit; startValue: number; targetValue: number; targetDate?: string; templateActions?: TemplateAction[] }) => {
    if (!session?.user) return;

    if (editingIndicator) {
      const { error } = await supabase
        .from('indicators')
        .update({
          title: data.title,
          description: data.description,
          unit: data.unit,
          initial_value: data.startValue,
          target_value: data.targetValue,
          target_date: data.targetDate || null,
        })
        .eq('id', editingIndicator.id);

      if (error) {
        console.error('Error updating indicator:', error);
        alert('Erro ao atualizar o objetivo');
      } else {
        fetchIndicators();
        setShowIndicatorModal(false);
        setEditingIndicator(null);
      }

    } else {
      // Create new
      const { data: created, error } = await supabase
        .from('indicators')
        .insert({
          user_id: session.user.id,
          title: data.title,
          description: data.description,
          unit: data.unit,
          initial_value: data.startValue, // For new, initial = current
          target_value: data.targetValue,
          target_date: data.targetDate || null,
        })
        .select('id')
        .single();

      // Modelo escolhido: cria as ações sugeridas junto com o indicador.
      if (!error && created && data.templateActions?.length) {
        const rows = buildTemplateActions(data.templateActions, data.startValue, data.targetValue, data.unit, data.targetDate, user.name)
          .map(a => ({ ...a, indicator_id: created.id, user_id: session.user.id, completed: false }));
        const { error: actionsError } = await supabase.from('actions').insert(rows);
        if (actionsError) console.error('Error creating template actions:', actionsError);
      }

      if (error) {
        console.error('Error creating indicator:', error);
        if (error.message?.includes('LIMITE_PLANO_GRATIS')) {
          setShowIndicatorModal(false);
          setShowUpgradeModal(true);
        } else {
          alert('Erro ao criar o objetivo');
        }
      } else {
        fetchIndicators();
        setShowIndicatorModal(false);
      }
    }
  };

  const handleDeleteIndicator = (id: string) => {
    const nome = indicators.find(i => i.id === id)?.title || 'este objetivo';
    setConfirmar({
      titulo: 'Excluir objetivo?',
      texto: `"${nome}" e todas as tarefas dele serão apagados. Não dá para desfazer.`,
      botao: 'Excluir',
      acao: async () => {
        const { error } = await supabase.from('indicators').delete().eq('id', id);
        if (error) {
          console.error('Error deleting indicator:', error);
          alert('Erro ao excluir o objetivo');
        } else {
          const newIndicators = indicators.filter(i => i.id !== id);
          setIndicators(newIndicators);
          if (activeIndicatorId === id) {
            setActiveIndicatorId(newIndicators[0]?.id || null);
          }
        }
      },
    });
  };

  const handleEditIndicator = (id: string) => {
    const indicator = indicators.find(i => i.id === id);
    if (indicator) {
      setEditingIndicator(indicator);
      setShowIndicatorModal(true);
    }
  };

  const handleAddAction = async (indicatorId: string, title: string, responsible: string, contribution: number, deadline?: string, description?: string) => {
    if (!session?.user) return;

    const { error } = await supabase
      .from('actions')
      .insert({
        indicator_id: indicatorId,
        user_id: session.user.id,
        title,
        description,
        responsible,
        contribution,
        deadline,
        completed: false
      });

    if (error) {
      console.error('Error adding action:', error);
      alert('Erro ao adicionar a tarefa');
    } else {
      fetchIndicators();
    }
  };

  const handleEditAction = async (indicatorId: string, actionId: string, title: string, responsible: string, contribution: number, deadline?: string, description?: string) => {
    const { error } = await supabase
      .from('actions')
      .update({
        title,
        description,
        responsible,
        contribution,
        deadline
      })
      .eq('id', actionId);

    if (error) {
      console.error('Error updating action:', error);
      alert('Erro ao atualizar a tarefa');
    } else {
      fetchIndicators();
    }
  };

  const handleDeleteAction = (indicatorId: string, actionId: string) => {
    const nome = indicators.find(i => i.id === indicatorId)?.actions.find(a => a.id === actionId)?.title || 'esta tarefa';
    setConfirmar({
      titulo: 'Excluir tarefa?',
      texto: `"${nome}" será apagada. Não dá para desfazer.`,
      botao: 'Excluir',
      acao: async () => {
        const { error } = await supabase.from('actions').delete().eq('id', actionId);
        if (error) {
          console.error('Error deleting action:', error);
          alert('Erro ao excluir a tarefa');
        } else {
          fetchIndicators();
        }
      },
    });
  };

  // Concluídos (meta batida e conferida) vão para o fim, escondidos até pedir.
  const abertos = indicators.filter(i => !objetivoConcluido(i));
  const concluidos = indicators.filter(i => objetivoConcluido(i));
  const totalCartoes = abertos.length + (verConcluidos ? concluidos.length : 0);

  const hojeMs = startOfToday().getTime();
  const totalAtrasadas = indicators.reduce(
    (n, ind) => n + ind.actions.filter(a => !a.completed && a.deadline && parseDateOnly(a.deadline).getTime() < hojeMs).length,
    0,
  );

  // PDCA (checar): o dono confirmou que conferiu o resultado depois de fazer tudo.
  const handleConfirmarResultado = async (indicatorId: string) => {
    const { error } = await supabase
      .from('indicators')
      .update({ resultado_conferido_em: new Date().toISOString() })
      .eq('id', indicatorId);
    if (error) {
      console.error('Error confirming result:', error);
      alert('Não foi possível salvar. Tente de novo.');
      return false;
    }
    await fetchIndicators();
    return true;
  };

  const handleToggleAction = async (indicatorId: string, actionId: string) => {
    const indicator = indicators.find(i => i.id === indicatorId);
    const action = indicator?.actions.find(a => a.id === actionId);

    if (action) {
      const newCompleted = !action.completed;
      const newCompletedAt = newCompleted ? new Date().toISOString() : null;

      const { error } = await supabase
        .from('actions')
        .update({
          completed: newCompleted,
          completed_at: newCompletedAt
        })
        .eq('id', actionId);

      if (error) {
        console.error('Error toggling action:', error);
      } else {
        fetchIndicators();
      }
    }
  };

  const handleAddSubTask = async (indicatorId: string, actionId: string, title: string, responsible: string, deadline?: string) => {
    if (!session?.user) return;

    const { error } = await supabase
      .from('sub_tasks')
      .insert({
        action_id: actionId,
        user_id: session.user.id,
        title,
        responsible,
        deadline,
        completed: false
      });

    if (error) {
      console.error('Error adding subtask:', error);
      alert('Erro ao adicionar a etapa');
    } else {
      fetchIndicators();
    }
  };

  const handleEditSubTask = async (indicatorId: string, actionId: string, subTaskId: string, title: string, responsible: string, deadline?: string) => {
    const { error } = await supabase
      .from('sub_tasks')
      .update({
        title,
        responsible,
        deadline
      })
      .eq('id', subTaskId);

    if (error) {
      console.error('Error updating subtask:', error);
      alert('Erro ao editar a etapa');
    } else {
      fetchIndicators();
    }
  };

  const handleDeleteSubTask = async (indicatorId: string, actionId: string, subTaskId: string) => {
    const { error } = await supabase.from('sub_tasks').delete().eq('id', subTaskId);
    if (error) {
      console.error('Error deleting subtask:', error);
      alert('Erro ao excluir a etapa');
    } else {
      fetchIndicators();
    }
  };

  const handleToggleSubTask = async (indicatorId: string, actionId: string, subTaskId: string) => {
    const indicator = indicators.find(i => i.id === indicatorId);
    const action = indicator?.actions.find(a => a.id === actionId);
    const subTask = action?.subTasks.find(s => s.id === subTaskId);

    if (subTask) {
      const { error } = await supabase
        .from('sub_tasks')
        .update({
          completed: !subTask.completed
        })
        .eq('id', subTaskId);

      if (error) {
        console.error('Error toggling subtask:', error);
      } else {
        fetchIndicators();
      }
    }
  };

  // Assinante Pro: abre o portal da Stripe (faturas, cartão e cancelamento).
  const handleManageSubscription = () => {
    const separator = STRIPE_PORTAL_URL.includes('?') ? '&' : '?';
    window.location.href = `${STRIPE_PORTAL_URL}${separator}prefilled_email=${encodeURIComponent(user.email)}`;
  };

  const handleUpdatePlan = (plan: PlanType) => {
    // Já está no plano escolhido: nada a fazer.
    if (plan === user.plan) return;

    // Pro querendo voltar ao Grátis: o cancelamento é feito no portal da Stripe.
    if (plan === 'free') {
      handleManageSubscription();
      return;
    }

    if (!STRIPE_CHECKOUT_URL || !session?.user?.id) {
      alert('O link de pagamento ainda não foi configurado pelo administrador.');
      return;
    }

    // Append client_reference_id and prefilled_email for robust webhook matching
    const separator = STRIPE_CHECKOUT_URL.includes('?') ? '&' : '?';
    const finalUrl = `${STRIPE_CHECKOUT_URL}${separator}client_reference_id=${session?.user?.id}&prefilled_email=${encodeURIComponent(user.email)}`;

    window.location.href = finalUrl;
  };

  // Liga/desliga o resumo semanal por e-mail.
  const handleToggleWeeklySummary = async () => {
    if (!session?.user) return;
    const novo = !user.weeklySummary;
    setUser(prev => ({ ...prev, weeklySummary: novo }));
    const { error } = await supabase.from('profiles').update({ weekly_summary: novo }).eq('id', session.user.id);
    if (error) {
      console.error('Error toggling weekly summary:', error);
      setUser(prev => ({ ...prev, weeklySummary: !novo }));
      alert('Não foi possível alterar. Tente de novo.');
    }
  };

  // Salva nome e telefone. Plano, e-mail e dados da Stripe são protegidos no
  // banco (trigger protege_colunas_plano), então só esses dois campos vão.
  const handleSaveProfile = async ({ name, phone }: { name: string; phone: string }) => {
    if (!session?.user) return false;
    const { error } = await supabase
      .from('profiles')
      .update({ full_name: name, phone: phone || null, updated_at: new Date().toISOString() })
      .eq('id', session.user.id);
    if (error) {
      console.error('Error saving profile:', error);
      return false;
    }
    setUser(prev => ({ ...prev, name, phone }));
    return true;
  };

  return (
    <div className="flex h-screen w-full overflow-hidden bg-[#f8fafc]">

      {/* Modals */}
      <UpgradeModal
        isOpen={showUpgradeModal}
        onClose={() => setShowUpgradeModal(false)}
        onUpgrade={() => handleUpdatePlan('basic')}
      />
      <IndicatorModal
        isOpen={showIndicatorModal}
        onClose={() => {
          setShowIndicatorModal(false);
          setEditingIndicator(null);
        }}
        onSave={handleSaveIndicator}
        initialData={editingIndicator}
      />
      <ConfirmModal
        isOpen={!!confirmar}
        titulo={confirmar?.titulo || ''}
        texto={confirmar?.texto || ''}
        botao={confirmar?.botao || ''}
        onConfirm={() => confirmar?.acao()}
        onClose={() => setConfirmar(null)}
      />

      {/* Sidebar Overlay (Mobile) */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-20 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      {isSidebarOpen && (
        <div className="fixed inset-y-0 left-0 z-30 md:relative md:z-10 h-full shadow-xl">
          <Sidebar
            indicators={indicators}
            currentView={currentView}
            onNavigate={(view) => {
              setCurrentView(view);
              if (window.innerWidth < 768) setIsSidebarOpen(false); // Close on mobile after nav
            }}
            onOpenCreateModal={handleOpenCreateModal}
            activeIndicatorId={activeIndicatorId}
            onSelectIndicator={(id) => {
              setActiveIndicatorId(id);
              scrollToIndicator(id);
              if (window.innerWidth < 768) setIsSidebarOpen(false); // Close on mobile after selection
            }}
            userPlan={user.plan}
          />
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full min-w-0">
        {/* Top Bar */}
        <header className="bg-white h-16 border-b border-gray-200 flex items-center justify-between px-4 shrink-0 z-10">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              aria-label={isSidebarOpen ? 'Fechar menu' : 'Abrir menu'}
              className="p-2 hover:bg-gray-100 rounded-full text-gray-600"
            >
              <Menu className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-medium text-gray-700">
              {currentView === 'account' ? 'Minha conta' : 'Meus objetivos'}
            </h1>
          </div>
          {/* Resumo: só aparece quando tem tarefa atrasada */}
          {currentView === 'board' && totalAtrasadas > 0 && (
            <span className="text-sm font-medium text-red-600">
              {totalAtrasadas === 1 ? '1 tarefa atrasada' : `${totalAtrasadas} tarefas atrasadas`}
            </span>
          )}
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-hidden relative">
          {/* Celular: em qual cartão está ("3 de 12") */}
          {currentView === 'board' && indicatorsLoaded && totalCartoes > 1 && (
            <div className="sm:hidden absolute bottom-2 left-1/2 -translate-x-1/2 z-10 px-3 py-1 rounded-full bg-gray-900/75 text-white text-xs font-medium pointer-events-none">
              {Math.min(posicaoCelular + 1, totalCartoes)} de {totalCartoes}
            </div>
          )}
          {currentView === 'board' && !indicatorsLoaded ? (
            <div className="h-full flex items-center justify-center text-gray-500 gap-2">
              <Loader2 className="w-5 h-5 animate-spin" /> Carregando seus objetivos…
            </div>
          ) : currentView === 'board' && indicators.length === 0 ? (
            <EmptyBoard onCreate={handleOpenCreateModal} />
          ) : currentView === 'board' ? (
            <div
              ref={boardRef}
              onScroll={e => {
                // Celular: um cartão por tela; guarda em qual está para mostrar "3 de 12".
                const el = e.currentTarget;
                const card = el.querySelector<HTMLElement>('[data-indicator-id]');
                if (card) setPosicaoCelular(Math.round(el.scrollLeft / (card.offsetWidth + 12)));
              }}
              className="h-full w-full overflow-x-auto overflow-y-hidden p-3 sm:p-6 snap-x snap-mandatory sm:snap-none scroll-px-3"
            >
              <div className="inline-flex h-full pb-4">
                {[...abertos, ...(verConcluidos ? concluidos : [])].map(indicator => (
                  <IndicatorCard
                    key={indicator.id}
                    indicator={indicator}
                    onAddAction={handleAddAction}
                    onEditAction={handleEditAction}
                    onToggleAction={handleToggleAction}
                    onAddSubTask={handleAddSubTask}
                    onEditSubTask={handleEditSubTask}
                    onToggleSubTask={handleToggleSubTask}
                    onDelete={handleDeleteIndicator}
                    onEdit={handleEditIndicator}
                    onDeleteAction={handleDeleteAction}
                    onDeleteSubTask={handleDeleteSubTask}
                    userName={user.name}
                    onConfirmarResultado={handleConfirmarResultado}
                  />
                ))}

                {/* Ghost Button for Add */}
                <div className="w-[calc(100vw-2.25rem)] sm:w-[340px] shrink-0 mx-1.5 sm:mx-2 snap-start flex flex-col items-center gap-3 pt-2">
                  <button
                    onClick={handleOpenCreateModal}
                    className="flex items-center gap-2 text-gray-400 hover:text-blue-600 transition-colors px-4 py-2 rounded-full bg-gray-100 hover:bg-blue-50"
                  >
                    <span className="text-2xl font-light">+</span>
                    <span className="font-medium">Novo objetivo</span>
                  </button>
                  {/* Objetivos concluídos (meta batida e conferida) ficam guardados aqui */}
                  {concluidos.length > 0 && (
                    <button
                      onClick={() => setVerConcluidos(v => !v)}
                      className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 px-3 py-1.5 rounded-full hover:bg-gray-100"
                    >
                      <CheckCircle2 className="w-4 h-4 text-green-600" />
                      {verConcluidos ? 'Esconder concluídos' : `Ver concluídos (${concluidos.length})`}
                    </button>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full overflow-y-auto custom-scrollbar bg-[#f8fafc]">
              <AccountSettings
                user={user}
                onUpdatePlan={handleUpdatePlan}
                onManageSubscription={handleManageSubscription}
                onSaveProfile={handleSaveProfile}
                onToggleWeeklySummary={handleToggleWeeklySummary}
                indicatorCount={indicators.length}
              />
              <div className="p-6">
                <button onClick={signOut} className="text-red-600 hover:text-red-800 text-sm font-medium">
                  Sair da conta
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};


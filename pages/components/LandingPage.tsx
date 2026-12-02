import React from 'react';
import {
    ArrowRight, Sparkles, Target, LineChart, LifeBuoy, CalendarCheck, Mail,
    ListChecks, TrendingUp, CheckCircle2, Smartphone,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Página de entrada (destino dos anúncios). Público: dono de negócio de qualquer
// setor e ticket (do comércio ao escritório/clínica), sem formação em gestão.
// Linguagem do dia a dia, sem jargão ("plano de ação", "indicador", "ritmo").
// Evitar citar só negócios de ticket baixo: afasta quem vende serviços de valor alto.
// Mensagem central: faturar mais.
//
// Versões por setor: o link do anúncio leva ?para=servicos | comercio | alimentacao
// e a página troca a frase de cima e os exemplos. Sem o parâmetro, versão geral.
type Variante = { chamada: string; exemploMeta: string; exemploTarefas: string };

const VARIANTES: Record<string, Variante> = {
    geral: {
        chamada: 'Para donos de pequenas e médias empresas que querem faturar mais',
        exemploMeta: 'Por exemplo: passar de R$ 60 mil para R$ 100 mil de faturamento no mês.',
        exemploTarefas: 'Por exemplo: pedir indicação para quem já é cliente, retomar orçamentos parados, postar no Instagram. Quem faz e até quando.',
    },
    servicos: {
        chamada: 'Para clínicas, escritórios e prestadores de serviço que querem faturar mais',
        exemploMeta: 'Por exemplo: faturar R$ 80 mil no mês fechando 5 contratos novos.',
        exemploTarefas: 'Por exemplo: retomar orçamentos parados, pedir indicação para clientes satisfeitos, oferecer um serviço a mais para quem já é cliente. Quem faz e até quando.',
    },
    comercio: {
        chamada: 'Para lojas e comércio que querem faturar mais',
        exemploMeta: 'Por exemplo: faturar R$ 60 mil no mês aumentando o valor de cada venda.',
        exemploTarefas: 'Por exemplo: montar kits e combos, oferecer um item a mais no caixa, chamar clientes antigos no WhatsApp. Quem faz e até quando.',
    },
    alimentacao: {
        chamada: 'Para restaurantes, padarias e lanchonetes que querem faturar mais',
        exemploMeta: 'Por exemplo: faturar R$ 50 mil no mês vendendo mais nos dias fracos.',
        exemploTarefas: 'Por exemplo: prato do dia com preço fechado, reforçar o delivery, cartão fidelidade. Quem faz e até quando.',
    },
};

const lerVariante = (): Variante => {
    try {
        const para = new URLSearchParams(window.location.search).get('para') || '';
        return VARIANTES[para] || VARIANTES.geral;
    } catch {
        return VARIANTES.geral;
    }
};

export const LandingPage = () => {
    const navigate = useNavigate();
    const cadastrar = () => navigate('/cadastro');
    const v = React.useMemo(lerVariante, []);

    return (
        <div className="min-h-screen bg-white">
            {/* Header */}
            <header className="fixed w-full bg-white/80 backdrop-blur-md border-b border-gray-100 z-50">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-1">
                        <img src="/logo.png" alt="Supgest Logo" className="w-10 h-10 md:w-14 md:h-14 object-contain" />
                        <span className="text-xl md:text-2xl font-bold text-gray-900 tracking-tight">Supgest</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <a href="#precos" className="hidden md:block text-gray-600 hover:text-blue-600 font-medium text-sm transition-colors">
                            Preços
                        </a>
                        <button
                            onClick={() => navigate('/login')}
                            className="text-gray-600 hover:text-blue-600 font-medium text-sm transition-colors"
                        >
                            Entrar
                        </button>
                        <button
                            onClick={cadastrar}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 md:px-5 py-2 md:py-2.5 rounded-full font-medium text-sm transition-all shadow-lg shadow-blue-200 hover:shadow-blue-300 transform hover:-translate-y-0.5"
                        >
                            Começar grátis
                        </button>
                    </div>
                </div>
            </header>

            {/* Hero */}
            <section className="pt-32 pb-20 px-4 overflow-hidden">
                <div className="max-w-7xl mx-auto text-center relative z-10">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 text-blue-700 text-sm font-medium mb-8">
                        <span className="relative flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                        </span>
                        {v.chamada}
                    </div>

                    <h1 className="text-4xl sm:text-5xl md:text-7xl font-bold text-gray-900 mb-6 tracking-tight leading-tight max-w-4xl mx-auto">
                        Quer faturar mais, mas não sabe <span className="text-blue-600">por onde começar?</span>
                    </h1>

                    <p className="text-lg sm:text-xl text-gray-500 max-w-2xl mx-auto mb-10 leading-relaxed">
                        O Supgest te ajuda a decidir quanto quer faturar no mês, anotar o que fazer para chegar lá
                        e te avisa quando alguma coisa não está dando certo. Simples como uma lista de tarefas.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                        <button
                            onClick={cadastrar}
                            className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-lg shadow-xl shadow-blue-200 hover:shadow-2xl hover:shadow-blue-300 transition-all transform hover:-translate-y-1"
                        >
                            Começar grátis
                        </button>
                        <a
                            href="#como-funciona"
                            className="w-full sm:w-auto px-8 py-4 bg-white hover:bg-gray-50 text-gray-700 border-2 border-gray-100 rounded-xl font-bold text-lg transition-colors flex items-center justify-center gap-2"
                        >
                            Ver como funciona
                            <ArrowRight className="w-5 h-5" />
                        </a>
                    </div>
                    <p className="mt-4 text-sm text-gray-500">Grátis para começar • Sem cartão de crédito • Funciona no celular</p>

                    {/* Dashboard Preview */}
                    <div className="mt-16 relative mx-auto max-w-5xl">
                        <div className="absolute inset-0 bg-blue-500 blur-3xl opacity-10 rounded-full transform scale-110"></div>
                        <div className="relative bg-white rounded-2xl shadow-2xl overflow-hidden border border-gray-100 p-2">
                            <img
                                src="/dashboard-preview.png"
                                alt="Tela do Supgest no computador, com objetivos e tarefas do negócio"
                                className="w-full h-auto rounded-xl opacity-90 hover:opacity-100 transition-opacity"
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Como funciona */}
            <section id="como-funciona" className="py-24 bg-gray-50 scroll-mt-16">
                <div className="max-w-6xl mx-auto px-4">
                    <div className="text-center mb-14">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Como funciona</h2>
                        <p className="text-gray-500 max-w-2xl mx-auto">
                            Três passos. Não precisa entender de gestão.
                        </p>
                    </div>
                    <div className="grid md:grid-cols-3 gap-6">
                        <Passo
                            numero={1}
                            icon={<Target className="w-6 h-6 text-blue-600" />}
                            titulo="Diga quanto quer faturar"
                            texto={v.exemploMeta}
                        />
                        <Passo
                            numero={2}
                            icon={<ListChecks className="w-6 h-6 text-blue-600" />}
                            titulo="Anote o que vai fazer para chegar lá"
                            texto={v.exemploTarefas}
                        />
                        <Passo
                            numero={3}
                            icon={<TrendingUp className="w-6 h-6 text-blue-600" />}
                            titulo="Acompanhe e receba avisos"
                            texto="Marque o que já foi feito e anote quanto vendeu. Se estiver ficando para trás, o Supgest mostra o que dá para fazer."
                        />
                    </div>
                </div>
            </section>

            {/* Recursos */}
            <section className="py-24">
                <div className="max-w-7xl mx-auto px-4">
                    <div className="text-center mb-14">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">O que o Supgest faz por você</h2>
                        <p className="text-gray-500 max-w-2xl mx-auto">
                            Sem planilha complicada e sem precisar pagar consultoria.
                        </p>
                    </div>
                    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        <FeatureCard
                            icon={<Sparkles className="w-7 h-7 text-blue-600" />}
                            title="Ideias prontas para o seu negócio"
                            description="Comércio, serviços, alimentação ou escritório: o Supgest já sugere o que fazer para faturar mais. Você só ajusta os números."
                        />
                        <FeatureCard
                            icon={<Target className="w-7 h-7 text-purple-600" />}
                            title="Avisa se está faltando alguma coisa"
                            description="Se o que você anotou não é suficiente para chegar no que quer, ele te avisa na hora."
                        />
                        <FeatureCard
                            icon={<LineChart className="w-7 h-7 text-green-600" />}
                            title="Mostra se está dando certo"
                            description="Anote quanto vendeu e veja se está perto ou longe do que queria, e quantos dias ainda faltam."
                        />
                        <FeatureCard
                            icon={<LifeBuoy className="w-7 h-7 text-amber-600" />}
                            title="Ajuda quando não está dando certo"
                            description="Dicas simples do que fazer: tarefa atrasada, ideia que não trouxe cliente, mês mais fraco que o esperado."
                        />
                        <FeatureCard
                            icon={<CalendarCheck className="w-7 h-7 text-blue-600" />}
                            title="Conversa de fim de mês"
                            description="Uma vez por mês, três perguntas rápidas: o que deu certo, o que não deu e o que fazer agora."
                        />
                        <FeatureCard
                            icon={<Mail className="w-7 h-7 text-purple-600" />}
                            title="Lembrete toda segunda"
                            description="Você recebe no e-mail o que precisa fazer na semana, para nada ficar esquecido."
                        />
                    </div>
                </div>
            </section>

            {/* Preços */}
            <section id="precos" className="py-24 bg-gray-50 scroll-mt-16">
                <div className="max-w-4xl mx-auto px-4">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-gray-900 mb-4">Quanto custa</h2>
                        <p className="text-gray-500">Comece de graça. Um preço só para o seu negócio, não importa quantas pessoas usem.</p>
                    </div>
                    <div className="grid md:grid-cols-2 gap-6">
                        <PlanCard
                            nome="Grátis"
                            preco="R$ 0"
                            descricao="Para começar"
                            itens={['Até 2 objetivos (ex.: vendas e clientes novos)', 'Tarefas sem limite', 'Ideias prontas e dicas', 'Lembrete toda segunda no e-mail']}
                            botao="Começar grátis"
                            onClick={cadastrar}
                        />
                        <PlanCard
                            destaque
                            nome="Pro"
                            preco="R$ 29"
                            descricao="Para cuidar do negócio inteiro"
                            itens={['Objetivos sem limite', 'Tudo do plano Grátis', 'Um preço só para o negócio todo', 'Cancele quando quiser, sem multa']}
                            botao="Começar grátis e assinar depois"
                            onClick={cadastrar}
                        />
                    </div>
                </div>
            </section>

            {/* Perguntas frequentes */}
            <section className="py-24">
                <div className="max-w-3xl mx-auto px-4">
                    <h2 className="text-3xl font-bold text-gray-900 mb-10 text-center">Perguntas frequentes</h2>
                    <div className="space-y-4">
                        <Pergunta p="Preciso entender de gestão para usar?" r="Não. Se você sabe fazer uma lista de tarefas, sabe usar o Supgest. Ele já traz ideias prontas para o seu tipo de negócio." />
                        <Pergunta p="Preciso de cartão de crédito para começar?" r="Não. O plano Grátis não pede cartão. Você só informa o cartão se quiser assinar o Pro." />
                        <Pergunta p="Funciona no celular?" r="Sim. É só abrir supgest.com no navegador do celular. Não precisa instalar nada." />
                        <Pergunta p="E se eu quiser cancelar o Pro?" r="Você cancela sozinho, em Minha conta, a qualquer momento e sem multa. O Pro continua até o fim do mês que você já pagou." />
                    </div>
                </div>
            </section>

            {/* CTA final */}
            <section className="py-24 bg-[#0F172A] text-white relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600 rounded-full blur-[128px] opacity-20 transform translate-x-1/2 -translate-y-1/2"></div>
                <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
                    <h2 className="text-3xl sm:text-4xl font-bold mb-6">Faturar mais começa com um plano simples</h2>
                    <p className="text-lg sm:text-xl text-gray-400 mb-10 leading-relaxed">
                        Em poucos minutos você define quanto quer faturar e sabe o que fazer esta semana para chegar lá.
                    </p>
                    <button
                        onClick={cadastrar}
                        className="px-10 py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-blue-500/30 transition-all transform hover:-translate-y-1"
                    >
                        Quero começar grátis
                    </button>
                    <p className="mt-6 text-sm text-gray-500 flex items-center justify-center gap-2">
                        <Smartphone className="w-4 h-4" /> Sem cartão de crédito • Sem instalar nada
                    </p>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-white py-12 border-t border-gray-100">
                <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-6">
                    <div className="flex items-center gap-1">
                        <img src="/logo.png" alt="Supgest Logo" className="w-10 h-10 object-contain opacity-50 grayscale hover:grayscale-0 transition-all" />
                        <span className="text-gray-400 font-medium">Supgest © 2026</span>
                    </div>
                    <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-md text-green-600">
                        <a href="https://wa.me/5531972466747" target="_blank" rel="noopener" className="hover:text-gray-900 transition-colors">WhatsApp: (31) 97246-6747</a>
                        <a href="/termos" className="text-gray-500 hover:text-gray-900 transition-colors">Termos de Uso</a>
                        <a href="/privacidade" className="text-gray-500 hover:text-gray-900 transition-colors">Privacidade</a>
                    </div>
                </div>
            </footer>
        </div>
    );
};

const Passo = ({ numero, icon, titulo, texto }: { numero: number; icon: React.ReactNode; titulo: string; texto: string }) => (
    <div className="p-8 bg-white rounded-2xl border border-gray-100 shadow-sm">
        <div className="flex items-center gap-3 mb-4">
            <span className="w-8 h-8 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center">{numero}</span>
            <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">{icon}</div>
        </div>
        <h3 className="text-lg font-bold text-gray-900 mb-2">{titulo}</h3>
        <p className="text-gray-500 leading-relaxed">{texto}</p>
    </div>
);

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
    <div className="p-8 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
        <div className="w-14 h-14 bg-gray-50 rounded-xl flex items-center justify-center mb-6">
            {icon}
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-3">{title}</h3>
        <p className="text-gray-500 leading-relaxed">
            {description}
        </p>
    </div>
);

const PlanCard = ({ nome, preco, descricao, itens, botao, onClick, destaque = false }: {
    nome: string; preco: string; descricao: string; itens: string[]; botao: string; onClick: () => void; destaque?: boolean;
}) => (
    <div className={`relative p-8 rounded-2xl border-2 bg-white ${destaque ? 'border-blue-500 shadow-lg' : 'border-gray-100'}`}>
        {destaque && (
            <span className="absolute -top-3 left-8 px-3 py-1 bg-blue-600 text-white text-xs font-bold rounded-full">MAIS COMPLETO</span>
        )}
        <h3 className="text-xl font-bold text-gray-900">{nome}</h3>
        <p className="text-gray-500 text-sm mt-1">{descricao}</p>
        <div className="mt-6 text-4xl font-bold text-gray-900">
            {preco}<span className="text-base font-normal text-gray-500">/mês</span>
        </div>
        <ul className="mt-6 space-y-3">
            {itens.map(item => (
                <li key={item} className="flex items-start gap-2 text-gray-700">
                    <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" /> {item}
                </li>
            ))}
        </ul>
        <button
            onClick={onClick}
            className={`mt-8 w-full py-3 rounded-xl font-semibold transition-colors ${destaque ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-gray-100 hover:bg-gray-200 text-gray-800'}`}
        >
            {botao}
        </button>
    </div>
);

const Pergunta = ({ p, r }: { p: string; r: string }) => (
    <details className="group p-5 rounded-xl border border-gray-100 bg-white">
        <summary className="cursor-pointer list-none flex justify-between items-center font-semibold text-gray-800">
            {p}
            <span className="text-gray-400 group-open:rotate-45 transition-transform text-xl leading-none">+</span>
        </summary>
        <p className="mt-3 text-gray-600 leading-relaxed">{r}</p>
    </details>
);

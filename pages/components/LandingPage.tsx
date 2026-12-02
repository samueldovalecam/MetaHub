import React from 'react';
import { ArrowRight, Check, Flag, AlertCircle, LifeBuoy } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Página de entrada (destino dos anúncios). Público: dono de negócio de qualquer
// setor e ticket (do comércio ao escritório/clínica), sem formação em gestão.
// Linguagem do dia a dia, sem jargão ("plano de ação", "indicador", "ritmo").
// Evitar citar só negócios de ticket baixo: afasta quem vende serviços de valor alto.
// Mensagem central: faturar mais.
//
// Visual: editorial e direto (texto à esquerda, títulos serifados, tons quentes),
// mostrando a tela real do produto em vez de foto de banco de imagens ou grade de
// ícones genéricos.
//
// Versões por setor: o link do anúncio leva ?para=servicos | comercio | alimentacao
// e a página troca a frase de cima, os exemplos e a tela de exemplo.

type Tarefa = { titulo: string; quem: string; ate: string; valor: string; feita?: boolean };
type Variante = {
    chamada: string;
    exemploMeta: string;
    exemploTarefas: string;
    tela: { atual: string; meta: string; falta: string; progresso: number; tarefas: Tarefa[] };
};

const VARIANTES: Record<string, Variante> = {
    geral: {
        chamada: 'Para donos de pequenas e médias empresas que querem faturar mais',
        exemploMeta: 'Por exemplo: passar de R$ 60 mil para R$ 100 mil de faturamento no mês.',
        exemploTarefas: 'Por exemplo: pedir indicação para quem já é cliente, retomar orçamentos parados, postar no Instagram. Quem faz e até quando.',
        tela: {
            atual: 'R$ 72.400', meta: 'R$ 100.000', falta: 'R$ 27.600', progresso: 0.69,
            tarefas: [
                { titulo: 'Retomar orçamentos parados', quem: 'Ana', ate: '12/12', valor: 'R$ 12.000', feita: true },
                { titulo: 'Pedir indicação para clientes', quem: 'Carlos', ate: '18/12', valor: 'R$ 9.000' },
                { titulo: 'Postar 3 vezes por semana', quem: 'Júlia', ate: '20/12', valor: 'R$ 6.600' },
            ],
        },
    },
    servicos: {
        chamada: 'Para clínicas, escritórios e prestadores de serviço que querem faturar mais',
        exemploMeta: 'Por exemplo: faturar R$ 80 mil no mês fechando 5 contratos novos.',
        exemploTarefas: 'Por exemplo: retomar orçamentos parados, pedir indicação para clientes satisfeitos, oferecer um serviço a mais para quem já é cliente. Quem faz e até quando.',
        tela: {
            atual: 'R$ 58.000', meta: 'R$ 80.000', falta: 'R$ 22.000', progresso: 0.72,
            tarefas: [
                { titulo: 'Retomar 10 orçamentos parados', quem: 'Ana', ate: '12/12', valor: 'R$ 9.000', feita: true },
                { titulo: 'Oferecer pacote mensal aos clientes', quem: 'Carlos', ate: '18/12', valor: 'R$ 8.000' },
                { titulo: 'Pedir indicação a clientes satisfeitos', quem: 'Júlia', ate: '20/12', valor: 'R$ 5.000' },
            ],
        },
    },
    comercio: {
        chamada: 'Para lojas e comércio que querem faturar mais',
        exemploMeta: 'Por exemplo: faturar R$ 60 mil no mês aumentando o valor de cada venda.',
        exemploTarefas: 'Por exemplo: montar kits e combos, oferecer um item a mais no caixa, chamar clientes antigos no WhatsApp. Quem faz e até quando.',
        tela: {
            atual: 'R$ 43.500', meta: 'R$ 60.000', falta: 'R$ 16.500', progresso: 0.7,
            tarefas: [
                { titulo: 'Montar kits e combos', quem: 'Ana', ate: '12/12', valor: 'R$ 6.000', feita: true },
                { titulo: 'Oferecer um item a mais no caixa', quem: 'Equipe', ate: '18/12', valor: 'R$ 5.500' },
                { titulo: 'Chamar clientes antigos no WhatsApp', quem: 'Júlia', ate: '20/12', valor: 'R$ 5.000' },
            ],
        },
    },
    alimentacao: {
        chamada: 'Para restaurantes, padarias e lanchonetes que querem faturar mais',
        exemploMeta: 'Por exemplo: faturar R$ 50 mil no mês vendendo mais nos dias fracos.',
        exemploTarefas: 'Por exemplo: prato do dia com preço fechado, reforçar o delivery, cartão fidelidade. Quem faz e até quando.',
        tela: {
            atual: 'R$ 36.200', meta: 'R$ 50.000', falta: 'R$ 13.800', progresso: 0.68,
            tarefas: [
                { titulo: 'Prato do dia com preço fechado', quem: 'Cozinha', ate: '12/12', valor: 'R$ 5.000', feita: true },
                { titulo: 'Reforçar o delivery nos apps', quem: 'Carlos', ate: '18/12', valor: 'R$ 5.000' },
                { titulo: 'Cartão fidelidade', quem: 'Júlia', ate: '20/12', valor: 'R$ 3.800' },
            ],
        },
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
        <div className="min-h-screen bg-white text-stone-900">
            {/* Topo */}
            <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-stone-200">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
                    <a href="/" className="flex items-center gap-2">
                        <img src="/logo.png" alt="" className="w-9 h-9 object-contain" />
                        <span className="text-lg font-bold tracking-tight">Supgest</span>
                    </a>
                    <nav className="flex items-center gap-5 text-sm">
                        <a href="#precos" className="hidden sm:block text-stone-600 hover:text-stone-900">Preços</a>
                        <button onClick={() => navigate('/login')} className="text-stone-600 hover:text-stone-900">Entrar</button>
                        <button
                            onClick={cadastrar}
                            className="px-4 py-2 rounded-lg bg-stone-900 hover:bg-stone-800 text-white font-medium"
                        >
                            Começar grátis
                        </button>
                    </nav>
                </div>
            </header>

            {/* Abertura */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-12 sm:pt-20 pb-16 sm:pb-24 grid lg:grid-cols-[1.05fr_1fr] gap-12 lg:gap-16 items-center">
                <div>
                    <p className="text-sm font-medium text-blue-700 mb-5">{v.chamada}</p>
                    <h1 className="font-display text-[2.1rem] sm:text-5xl lg:text-[3.4rem] font-bold leading-[1.1] tracking-tight">
                        Quer faturar mais, mas não sabe por onde começar?
                    </h1>
                    <p className="mt-6 text-lg text-stone-600 leading-relaxed max-w-xl">
                        O Supgest te ajuda a decidir quanto quer faturar no mês, anotar o que fazer para chegar lá
                        e te avisa quando alguma coisa não está dando certo. Simples como uma lista de tarefas.
                    </p>
                    <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-4">
                        <button
                            onClick={cadastrar}
                            className="px-7 py-3.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-base"
                        >
                            Começar grátis
                        </button>
                        <a href="#como-funciona" className="inline-flex items-center gap-1.5 font-medium text-stone-700 hover:text-stone-900">
                            Ver como funciona <ArrowRight className="w-4 h-4" />
                        </a>
                    </div>
                    <p className="mt-5 text-sm text-stone-500">Grátis para começar · Sem cartão de crédito · Funciona no celular</p>
                </div>

                <TelaExemplo tela={v.tela} />
            </section>

            {/* Como funciona */}
            <section id="como-funciona" className="bg-stone-50 border-y border-stone-200 scroll-mt-16">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
                    <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight max-w-xl">
                        Três passos. Não precisa entender de gestão.
                    </h2>
                    <ol className="mt-12 grid md:grid-cols-3 gap-10 md:gap-8">
                        <Passo numero="1" titulo="Diga quanto quer faturar" texto={v.exemploMeta} />
                        <Passo numero="2" titulo="Anote o que vai fazer para chegar lá" texto={v.exemploTarefas} />
                        <Passo
                            numero="3"
                            titulo="Acompanhe e receba avisos"
                            texto="Marque o que já foi feito e anote quanto vendeu. Se estiver ficando para trás, o Supgest mostra o que dá para fazer."
                        />
                    </ol>
                </div>
            </section>

            {/* O que faz por você: cada recurso mostrado como aparece no app */}
            <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight max-w-2xl">
                    O que o Supgest faz por você
                </h2>
                <p className="mt-4 text-stone-600 max-w-xl">Sem planilha complicada e sem precisar pagar consultoria.</p>

                <div className="mt-14 space-y-16 sm:space-y-20">
                    <Recurso
                        titulo="Avisa quando o que você anotou não basta"
                        texto="Cada tarefa tem quanto deve trazer. Se a soma não chega na meta, o Supgest te avisa na hora, antes de o mês acabar."
                    >
                        <div className="rounded-xl bg-stone-900 text-white p-4 max-w-sm text-sm shadow-sm">
                            <div className="flex items-center gap-2 font-semibold text-amber-300">
                                <AlertCircle className="w-4 h-4" /> Atenção
                            </div>
                            <p className="mt-1 text-stone-200">
                                Ainda faltam R$ 8.000 em tarefas para chegar na meta. Anote mais alguma coisa para fazer.
                            </p>
                        </div>
                    </Recurso>

                    <Recurso
                        invertido
                        titulo="Mostra se você está indo bem ou ficando para trás"
                        texto="Anote quanto faturou e veja, pela data que você escolheu, se está no caminho. Sem precisar fazer conta."
                    >
                        <div className="space-y-2 max-w-sm">
                            <Selo cor="verde" texto="Indo bem · 12 dias restantes" />
                            <Selo cor="ambar" texto="Ficando para trás · 9 dias restantes" />
                            <p className="text-sm text-amber-800 pl-1">Pelo prazo, já deveria estar em R$ 80.000.</p>
                        </div>
                    </Recurso>

                    <Recurso
                        titulo="Diz o que fazer quando não está dando certo"
                        texto="Tarefa atrasada, ideia que não trouxe cliente, mês mais fraco que o esperado: o Supgest mostra os próximos passos em linguagem simples."
                    >
                        <div className="rounded-xl border border-stone-200 bg-white p-5 max-w-sm text-sm shadow-sm">
                            <div className="flex items-center gap-2 font-semibold text-stone-900">
                                <LifeBuoy className="w-4 h-4 text-amber-600" /> As tarefas foram feitas, mas o resultado não veio
                            </div>
                            <ul className="mt-3 space-y-1.5 text-stone-600 list-disc pl-5">
                                <li>A tarefa foi bem feita?</li>
                                <li>Os clientes responderam? Talvez seja a oferta ou o preço.</li>
                                <li>Repita o que trouxe resultado e troque o que não trouxe.</li>
                            </ul>
                        </div>
                    </Recurso>
                </div>

                <div className="mt-20 border-t border-stone-200 pt-10 grid sm:grid-cols-2 gap-x-10 gap-y-4 text-stone-700">
                    <Item texto="Ideias prontas para comércio, serviços, alimentação e escritório" />
                    <Item texto="Conversa de fim de mês: o que deu certo, o que não deu e o que fazer agora" />
                    <Item texto="Lembrete toda segunda no e-mail com as tarefas da semana" />
                    <Item texto="Funciona no navegador do celular, sem instalar nada" />
                </div>
            </section>

            {/* Preços */}
            <section id="precos" className="bg-stone-50 border-y border-stone-200 scroll-mt-16">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
                    <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-center">Quanto custa</h2>
                    <p className="mt-4 text-stone-600 max-w-xl mx-auto text-center">
                        Comece de graça. Um preço só para o seu negócio, não importa quantas pessoas usem.
                    </p>
                    <div className="mt-10 grid md:grid-cols-2 gap-6 max-w-4xl mx-auto">
                        <Plano
                            nome="Grátis"
                            preco="R$ 0"
                            descricao="Para começar"
                            itens={['Até 2 objetivos (ex.: vendas e clientes novos)', 'Tarefas sem limite', 'Ideias prontas e dicas', 'Lembrete toda segunda no e-mail']}
                            botao="Começar grátis"
                            onClick={cadastrar}
                        />
                        <Plano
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

            {/* Perguntas */}
            <section className="max-w-3xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
                <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">Perguntas frequentes</h2>
                <div className="mt-8 divide-y divide-stone-200 border-y border-stone-200">
                    <Pergunta p="Preciso entender de gestão para usar?" r="Não. Se você sabe fazer uma lista de tarefas, sabe usar o Supgest. Ele já traz ideias prontas para o seu tipo de negócio." />
                    <Pergunta p="Preciso de cartão de crédito para começar?" r="Não. O plano Grátis não pede cartão. Você só informa o cartão se quiser assinar o Pro." />
                    <Pergunta p="Funciona no celular?" r="Sim. É só abrir supgest.com no navegador do celular. Não precisa instalar nada." />
                    <Pergunta p="E se eu quiser cancelar o Pro?" r="Você cancela sozinho, em Minha conta, a qualquer momento e sem multa. O Pro continua até o fim do mês que você já pagou." />
                </div>
            </section>

            {/* Chamada final */}
            <section className="bg-stone-900 text-white">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
                    <div className="max-w-xl">
                        <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
                            Faturar mais começa com um plano simples
                        </h2>
                        <p className="mt-4 text-stone-300">
                            Em poucos minutos você define quanto quer faturar e sabe o que fazer esta semana para chegar lá.
                        </p>
                    </div>
                    <div>
                        <button
                            onClick={cadastrar}
                            className="w-full md:w-auto px-7 py-3.5 rounded-lg bg-white hover:bg-stone-100 text-stone-900 font-semibold"
                        >
                            Quero começar grátis
                        </button>
                        <p className="mt-3 text-sm text-stone-400">Sem cartão de crédito · Sem instalar nada</p>
                    </div>
                </div>
            </section>

            {/* Rodapé */}
            <footer className="border-t border-stone-200">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col md:flex-row justify-between gap-6 text-sm">
                    <div className="flex items-center gap-2 text-stone-500">
                        <img src="/logo.png" alt="" className="w-7 h-7 object-contain" />
                        Supgest © 2026
                    </div>
                    <div className="flex flex-wrap gap-x-6 gap-y-2">
                        <a href="https://wa.me/5531972466747" target="_blank" rel="noopener" className="text-green-700 hover:text-green-800">
                            WhatsApp: (31) 97246-6747
                        </a>
                        <a href="/termos" className="text-stone-500 hover:text-stone-900">Termos de Uso</a>
                        <a href="/privacidade" className="text-stone-500 hover:text-stone-900">Privacidade</a>
                    </div>
                </div>
            </footer>
        </div>
    );
};

// Tela de exemplo: o cartão de objetivo como aparece no app.
const TelaExemplo = ({ tela }: { tela: Variante['tela'] }) => (
    <div className="relative" aria-label="Exemplo da tela do Supgest">
        <div className="rounded-2xl border border-stone-200 bg-white shadow-[0_20px_50px_-20px_rgba(28,25,23,0.25)] overflow-hidden">
            <div className="flex items-center gap-1.5 px-4 py-3 border-b border-stone-100 bg-stone-50">
                <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
                <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
                <span className="w-2.5 h-2.5 rounded-full bg-stone-300" />
                <span className="ml-3 text-xs text-stone-500">Meus objetivos</span>
            </div>
            <div className="p-5 sm:p-6">
                <div className="font-semibold text-lg">Faturamento do mês</div>
                <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
                    <Numero rotulo="Atual" valor={tela.atual} />
                    <Numero rotulo="Meta" valor={tela.meta} cor="text-blue-700" />
                    <Numero rotulo="Falta" valor={tela.falta} destaque />
                </div>
                <div className="mt-4 h-2 rounded-full bg-stone-100 overflow-hidden">
                    <div className="h-full bg-blue-600 rounded-full" style={{ width: `${Math.round(tela.progresso * 100)}%` }} />
                </div>
                <div className="mt-3">
                    <Selo cor="verde" texto="Indo bem · 12 dias restantes" />
                </div>
                <ul className="mt-5 divide-y divide-stone-100">
                    {tela.tarefas.map(t => (
                        <li key={t.titulo} className="py-3 flex items-start gap-3">
                            <span className={`mt-0.5 w-5 h-5 shrink-0 rounded-full border-2 flex items-center justify-center ${t.feita ? 'bg-blue-600 border-blue-600' : 'border-stone-300'}`}>
                                {t.feita && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                            </span>
                            <div className="flex-1 min-w-0">
                                <div className={`text-sm font-medium ${t.feita ? 'text-stone-400 line-through' : 'text-stone-800'}`}>{t.titulo}</div>
                                <div className="text-xs text-stone-500 mt-0.5">{t.quem} · até {t.ate}</div>
                            </div>
                            <span className="text-xs font-medium text-green-700 bg-green-50 px-2 py-0.5 rounded">{t.valor}</span>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    </div>
);

const Numero = ({ rotulo, valor, cor = 'text-stone-900', destaque = false }: { rotulo: string; valor: string; cor?: string; destaque?: boolean }) => (
    <div className={`rounded-lg p-2.5 ${destaque ? 'bg-blue-50' : 'bg-stone-50'}`}>
        <div className="text-stone-500">{rotulo}</div>
        <div className={`mt-0.5 font-semibold ${destaque ? 'text-blue-800' : cor}`}>{valor}</div>
    </div>
);

const Selo = ({ cor, texto }: { cor: 'verde' | 'ambar'; texto: string }) => (
    <div className={`inline-flex items-center gap-2 text-xs font-medium px-2.5 py-1.5 rounded-lg ${cor === 'verde' ? 'bg-green-50 text-green-800' : 'bg-amber-50 text-amber-900'}`}>
        <Flag className="w-3.5 h-3.5" /> {texto}
    </div>
);

const Passo = ({ numero, titulo, texto }: { numero: string; titulo: string; texto: string }) => (
    <li className="list-none">
        <div className="font-display text-5xl font-bold text-blue-600/80 leading-none">{numero}</div>
        <h3 className="mt-4 text-lg font-semibold">{titulo}</h3>
        <p className="mt-2 text-stone-600 leading-relaxed">{texto}</p>
    </li>
);

const Recurso = ({ titulo, texto, children, invertido = false }: { titulo: string; texto: string; children: React.ReactNode; invertido?: boolean }) => (
    <div className="grid md:grid-cols-2 gap-8 md:gap-16 items-center">
        <div className={invertido ? 'md:order-2' : ''}>
            <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">{titulo}</h3>
            <p className="mt-3 text-stone-600 leading-relaxed max-w-md">{texto}</p>
        </div>
        <div className={`rounded-2xl bg-stone-100 p-6 sm:p-10 flex justify-center ${invertido ? 'md:order-1' : ''}`}>
            {children}
        </div>
    </div>
);

const Item = ({ texto }: { texto: string }) => (
    <div className="flex items-start gap-3">
        <Check className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
        <span>{texto}</span>
    </div>
);

const Plano = ({ nome, preco, descricao, itens, botao, onClick, destaque = false }: {
    nome: string; preco: string; descricao: string; itens: string[]; botao: string; onClick: () => void; destaque?: boolean;
}) => (
    <div className={`p-7 rounded-2xl bg-white border ${destaque ? 'border-blue-600 ring-1 ring-blue-600' : 'border-stone-200'}`}>
        <div className="flex items-baseline justify-between">
            <h3 className="text-xl font-semibold">{nome}</h3>
            <span className="text-sm text-stone-500">{descricao}</span>
        </div>
        <div className="mt-5 font-display text-4xl font-bold">
            {preco}<span className="font-sans text-base font-normal text-stone-500">/mês</span>
        </div>
        <ul className="mt-6 space-y-3 text-stone-700">
            {itens.map(item => (
                <li key={item} className="flex items-start gap-2.5">
                    <Check className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" /> {item}
                </li>
            ))}
        </ul>
        <button
            onClick={onClick}
            className={`mt-8 w-full py-3 rounded-lg font-semibold ${destaque ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-stone-900 hover:bg-stone-800 text-white'}`}
        >
            {botao}
        </button>
    </div>
);

const Pergunta = ({ p, r }: { p: string; r: string }) => (
    <details className="group py-5">
        <summary className="cursor-pointer list-none flex justify-between items-center gap-4 font-medium text-stone-900">
            {p}
            <span className="text-stone-400 group-open:rotate-45 transition-transform text-2xl leading-none">+</span>
        </summary>
        <p className="mt-3 text-stone-600 leading-relaxed">{r}</p>
    </details>
);

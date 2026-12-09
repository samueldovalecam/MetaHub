import React from 'react';

// Textos-base de Termos de Uso e Política de Privacidade (LGPD).
// Revise com um profissional e complete com razão social e CNPJ quando houver.
const ATUALIZADO_EM = '1º de dezembro de 2026';
const CONTATO_WHATSAPP = '(31) 97246-6747';

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <section className="mb-8">
    <h2 className="text-lg font-semibold text-gray-900 mb-2">{title}</h2>
    <div className="space-y-2 text-gray-700 leading-relaxed">{children}</div>
  </section>
);

const Privacidade = () => (
  <>
    <Section title="1. Quem somos">
      <p>
        O Supgest (supgest.com) é um software online para definir metas, criar planos de ação e acompanhar indicadores.
        Para os fins da Lei Geral de Proteção de Dados (Lei 13.709/2018 – LGPD), o Supgest é o controlador dos dados
        pessoais tratados no serviço.
      </p>
    </Section>
    <Section title="2. Dados que coletamos">
      <ul className="list-disc pl-6 space-y-1">
        <li><strong>Cadastro:</strong> nome, e-mail, número de WhatsApp/celular e senha (guardada de forma criptografada).</li>
        <li><strong>Conteúdo que você cria:</strong> indicadores, metas, ações, subtarefas, responsáveis e prazos.</li>
        <li><strong>Pagamento:</strong> processado pela Stripe. Não recebemos nem guardamos os dados do seu cartão; guardamos apenas o status da assinatura.</li>
        <li><strong>Origem do cadastro:</strong> se você chegou por um link de anúncio, guardamos de qual anúncio veio, junto com a sua conta, para saber quais anúncios funcionam.</li>
        <li><strong>Navegação:</strong> páginas visitadas e eventos (como o cadastro), por meio do Pixel da Meta, para medir e melhorar nossos anúncios. Só coletamos isso se você aceitar os cookies no aviso do site; se recusar, o Pixel não envia nada.</li>
      </ul>
    </Section>
    <Section title="3. Para que usamos">
      <ul className="list-disc pl-6 space-y-1">
        <li>Criar e manter sua conta e prestar o serviço (execução de contrato).</li>
        <li>Processar a assinatura do plano pago (execução de contrato).</li>
        <li>Enviar avisos sobre a sua conta e o serviço (execução de contrato e legítimo interesse).</li>
        <li>Enviar o resumo semanal das suas metas por e-mail, que pode ser desligado a qualquer momento em Minha conta (legítimo interesse).</li>
        <li>Medir resultados de anúncios e melhorar o produto (legítimo interesse).</li>
        <li>Cumprir obrigações legais e fiscais (obrigação legal).</li>
      </ul>
    </Section>
    <Section title="4. Com quem compartilhamos">
      <p>Somente com fornecedores necessários para operar o serviço:</p>
      <ul className="list-disc pl-6 space-y-1">
        <li><strong>Supabase:</strong> banco de dados e autenticação.</li>
        <li><strong>Cloudflare:</strong> hospedagem do site.</li>
        <li><strong>Resend:</strong> envio de e-mails (confirmação de cadastro, senha e resumo semanal).</li>
        <li><strong>Stripe:</strong> pagamentos.</li>
        <li><strong>Meta (Facebook/Instagram):</strong> medição de anúncios pelo Pixel.</li>
      </ul>
      <p>Alguns desses fornecedores armazenam dados fora do Brasil, com salvaguardas previstas na LGPD. Não vendemos seus dados.</p>
    </Section>
    <Section title="5. Por quanto tempo guardamos">
      <p>
        Mantemos os dados enquanto sua conta existir. Se você pedir a exclusão, apagamos os dados da conta, exceto o que a
        lei nos obrigar a guardar (por exemplo, registros de pagamento).
      </p>
    </Section>
    <Section title="6. Seus direitos">
      <p>
        Você pode pedir a qualquer momento: confirmação e acesso aos seus dados, correção, exclusão, portabilidade,
        informações sobre compartilhamento e revogação do consentimento, quando aplicável.
      </p>
    </Section>
    <Section title="7. Segurança">
      <p>
        Usamos conexão criptografada (HTTPS), senhas protegidas e regras de acesso no banco de dados que impedem que um
        usuário veja os dados de outro.
      </p>
    </Section>
    <Section title="8. Contato">
      <p>Para exercer seus direitos ou tirar dúvidas, fale conosco pelo WhatsApp {CONTATO_WHATSAPP}.</p>
    </Section>
  </>
);

const Termos = () => (
  <>
    <Section title="1. O serviço">
      <p>
        O Supgest é um software online para organizar metas, indicadores e planos de ação da sua empresa. Ao criar uma
        conta, você concorda com estes Termos e com a Política de Privacidade.
      </p>
    </Section>
    <Section title="2. Sua conta">
      <p>
        Você deve informar dados verdadeiros, manter sua senha em segredo e é responsável pelo que for feito na sua conta.
        O conteúdo que você cadastra é seu.
      </p>
    </Section>
    <Section title="3. Planos e pagamento">
      <ul className="list-disc pl-6 space-y-1">
        <li><strong>Plano Grátis:</strong> até 2 objetivos, sem custo.</li>
        <li><strong>Plano Pro:</strong> objetivos ilimitados, por R$ 29,00 por mês por conta, cobrados de forma recorrente pela Stripe. Quem assinou antes de 01/12/2026 mantém o valor contratado.</li>
        <li>Você pode cancelar a assinatura quando quiser; o acesso Pro vale até o fim do período já pago.</li>
        <li>Nas contratações online, você pode desistir em até 7 dias da assinatura e receber o valor de volta (art. 49 do Código de Defesa do Consumidor).</li>
        <li>Avisaremos com antecedência qualquer mudança de preço.</li>
      </ul>
    </Section>
    <Section title="4. Uso permitido">
      <p>
        Não é permitido usar o Supgest para atividades ilegais, tentar acessar dados de outros usuários, burlar limites
        dos planos ou prejudicar o funcionamento do serviço. Contas que fizerem isso podem ser suspensas.
      </p>
    </Section>
    <Section title="5. Disponibilidade">
      <p>
        Trabalhamos para manter o serviço sempre disponível, mas podem ocorrer interrupções para manutenção ou por falhas
        de terceiros. Recomendamos guardar cópia das informações essenciais para o seu negócio.
      </p>
    </Section>
    <Section title="6. Limitação de responsabilidade">
      <p>
        O Supgest é uma ferramenta de organização. As decisões tomadas com base nas informações cadastradas são de
        responsabilidade do usuário.
      </p>
    </Section>
    <Section title="7. Encerramento">
      <p>Você pode encerrar sua conta a qualquer momento pedindo a exclusão pelo nosso contato.</p>
    </Section>
    <Section title="8. Alterações e lei aplicável">
      <p>
        Podemos atualizar estes Termos e avisaremos sobre mudanças importantes. Estes Termos seguem a lei brasileira.
        Contato: WhatsApp {CONTATO_WHATSAPP}.
      </p>
    </Section>
  </>
);

export const LegalPage = ({ doc }: { doc: 'termos' | 'privacidade' }) => {
  const title = doc === 'termos' ? 'Termos de Uso' : 'Política de Privacidade';
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-gray-100">
        <div className="max-w-3xl mx-auto px-4 h-16 flex items-center gap-2">
          <a href="/" className="flex items-center gap-1">
            <img src="/logo.png" alt="Supgest" className="w-10 h-10 object-contain" />
            <span className="text-xl font-bold text-gray-900">Supgest</span>
          </a>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">{title}</h1>
        <p className="text-sm text-gray-500 mb-8">Atualizado em {ATUALIZADO_EM}</p>
        {doc === 'termos' ? <Termos /> : <Privacidade />}
      </main>
    </div>
  );
};

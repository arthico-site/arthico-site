import json, os, sys, html
root = sys.argv[1]
BASE = 'https://arthico.com.br'
MAPS = 'https://www.google.com/maps/search/?api=1&amp;query=Rua+Pl%C3%A1cido+Nunes+Vieira+102+S%C3%A3o+Paulo+04436-040'
P = [
 dict(slug='calculadora-btu', tipo=None, extra='CALC', titulo='Calculadora de BTU: quantos BTUs preciso para cada cômodo? | Arthico',
  desc='Calcule grátis quantos BTUs de ar-condicionado você precisa para quarto, sala, escritório ou loja. Veja o aparelho recomendado e o kit instalado em São Paulo.',
  h1='Calculadora de BTU: qual ar-condicionado comprar para cada cômodo', curto='Calculadora de BTU',
  intro='Coloque as medidas de cada cômodo, quantas pessoas ficam nele e se bate sol da tarde. A calculadora mostra quantos BTUs você precisa, o tamanho de aparelho certo e o kit com instalação que atende.',
  faq=[('Quantos BTUs para um quarto de 12 m²?','Em geral, 9.000 BTU/h atendem um quarto de até 12 m² com 1 ou 2 pessoas e sem sol da tarde. Com sol da tarde ou mais aparelhos ligados, o ideal é 12.000 BTU/h.'),
       ('Quantos metros quadrados 12.000 BTUs refrigeram?','Cerca de 15 a 20 m² em condições normais. Com sol da tarde, muitas pessoas ou cozinha, a área atendida diminui.'),
       ('Comprar mais BTUs do que preciso é ruim?','Um aparelho muito grande liga e desliga demais e controla pior a umidade. Muito pequeno, fica ligado no máximo o tempo todo e não gela. Escolha o tamanho mais próximo acima do cálculo.'),
       ('Inverter vale a pena?','Sim, para quem usa o ar várias horas por dia. O inverter ajusta a velocidade do compressor e gasta menos energia do que o convencional.')]),
 dict(slug='quanto-custa-instalar-ar-condicionado', tipo=None, corpo='instalar', titulo='Quanto custa instalar ar-condicionado em São Paulo? | Arthico',
  desc='Entenda o que muda o preço da instalação de ar-condicionado em São Paulo e veja kits com aparelho novo e instalação num preço só. Orçamento pelo WhatsApp.',
  h1='Quanto custa instalar ar-condicionado em São Paulo', curto='Quanto custa instalar',
  intro='O preço da instalação depende do tipo e da capacidade do aparelho, da distância entre as unidades, da parte elétrica e do acesso. Veja o que considerar e como ter o valor fechado antes de comprar.',
  faq=[('A instalação padrão inclui o quê?','Mão de obra, suporte da condensadora, tubulação de cobre e cabos até a metragem padrão, dreno e teste de funcionamento. O que passar disso é combinado antes, no orçamento.'),
       ('Quanto tempo leva para instalar?','Um split hi-wall costuma ser instalado no mesmo dia. Piso-teto, cassete, duto e multi split podem levar mais, dependendo da obra.')]),
 dict(slug='inverter-ou-convencional', tipo=None, corpo='inverter', titulo='Ar-condicionado inverter ou convencional: quanto economiza na conta de luz? | Arthico',
  desc='Simule quanto o ar-condicionado inverter economiza na conta de luz em relação ao convencional e veja quando vale a pena trocar.',
  h1='Inverter ou convencional: quanto economiza na conta de luz', curto='Inverter ou convencional',
  intro='Coloque a capacidade do aparelho, quantas horas por dia você usa e a tarifa da sua conta. O simulador mostra quanto cada tipo gasta por mês e quanto o inverter economiza por ano.',
  faq=[('O inverter gela mais rápido?','Ele chega na temperatura com o compressor em alta e depois reduz a velocidade. Na prática, gela tão rápido quanto o convencional e mantém a temperatura mais estável.'),
       ('Posso deixar o inverter ligado o dia todo?','Pode. Ele foi feito para trabalhar de forma contínua em baixa rotação, que é quando mais economiza.')]),
 dict(slug='qual-ar-condicionado-escolher', tipo=None, corpo='tipos', titulo='Qual ar-condicionado escolher: split, piso-teto, cassete, duto ou multi split? | Arthico',
  desc='Compare os tipos de ar-condicionado (hi-wall, piso-teto, cassete, duto, multi split e splitão) e descubra qual é o ideal para sua casa ou empresa.',
  h1='Qual ar-condicionado escolher para cada espaço', curto='Qual tipo escolher',
  intro='Hi-wall, piso-teto, cassete, duto, multi split ou splitão: cada tipo serve melhor para um espaço. Veja a comparação e escolha com segurança.',
  faq=[('Qual o ar-condicionado mais econômico?','Em geral, o split inverter com selo A do Procel. O tipo importa menos do que o tamanho certo e a tecnologia inverter.')]),
 dict(slug='limpeza-manutencao-ar-condicionado', tipo=None, corpo='limpeza', titulo='Limpeza e manutenção de ar-condicionado: de quanto em quanto tempo? | Arthico',
  desc='Saiba de quanto em quanto tempo limpar o filtro, higienizar e revisar o ar-condicionado, os sinais de que precisa de manutenção e o que é PMOC. Atendimento em São Paulo.',
  h1='Limpeza e manutenção de ar-condicionado: o guia completo', curto='Limpeza e manutenção',
  intro='Ar-condicionado limpo gela melhor, gasta menos energia e faz bem à saúde. Veja a frequência de cada cuidado e quando chamar um técnico.',
  faq=[('Posso limpar o ar-condicionado sozinho?','A limpeza dos filtros, sim. A higienização interna e a revisão de gás e parte elétrica devem ser feitas por técnico, para não danificar o aparelho.'),
       ('A Arthico faz manutenção em São Paulo?','Sim, em casas e empresas, incluindo PMOC. Peça o orçamento pelo WhatsApp.')]),
 dict(slug='empresas', tipo=None, corpo='empresas', titulo='Climatização para empresas: instalação, manutenção e PMOC | Arthico',
  desc='Ar-condicionado para empresas em São Paulo: projeto e instalação de VRF, splitão e cassete, contrato de manutenção com PMOC e facilities para lojas, escritórios, condomínios e órgãos públicos. Peça uma proposta.',
  h1='Climatização para empresas', curto='Climatização para empresas', intro='',
  faq=[('Como recebo a proposta?','Você preenche o pedido nesta página e ele abre pronto no WhatsApp. A nossa equipe responde, combina a visita técnica quando for preciso e envia a proposta por escrito.'),
       ('Minha empresa precisa de PMOC?','A Lei 13.589/2018 exige o PMOC (Plano de Manutenção, Operação e Controle) nos edifícios de uso público e coletivo com ambientes climatizados artificialmente. Isso inclui lojas, escritórios, clínicas, escolas e áreas comuns de condomínios. Na dúvida, conte o seu caso que a gente orienta.'),
       ('Vocês cuidam de aparelhos que não foram instalados pela Arthico?','Sim. Na visita, levantamos os aparelhos que já existem e o estado de cada um, e a proposta de manutenção parte daí.'),
       ('Atendem empresas com várias unidades?','Sim. Montamos uma rota de visitas para todas as unidades, com o mesmo padrão de serviço e o histórico separado por endereço.'),
       ('Quem emite a nota fiscal?','A Arthico é uma marca da Globe Construction Company LTDA, CNPJ 54.389.811/0001-55, que emite a nota fiscal.')]),
 dict(slug='facilities-manutencao-predial-sao-paulo', tipo=None, corpo='facilities', titulo='Facilities e manutenção predial para redes de lojas e condomínios em SP | Arthico',
  desc='Manutenção predial e de ar-condicionado com contrato mensal para redes de lojas, franquias, comércios e condomínios em São Paulo: PMOC, elétrica, hidráulica, pintura e pequenos reparos. Orçamento pelo WhatsApp.',
  h1='Facilities para redes de lojas, comércios e condomínios em São Paulo', curto='Facilities e manutenção predial',
  intro='Um só fornecedor para cuidar do ar-condicionado e da manutenção do seu imóvel: climatização e PMOC, elétrica, hidráulica, pintura e pequenos reparos. Atendemos lojas e redes com várias unidades, escritórios, clínicas e condomínios em São Paulo e na Grande São Paulo, com visitas programadas, chamados pelo WhatsApp e relatório de cada atendimento.',
  faq=[('Vocês atendem várias lojas da mesma rede?','Sim. Montamos uma rota de visitas preventivas para todas as unidades, com o mesmo padrão de serviço, e cada loja abre chamados pelo WhatsApp. Você recebe o histórico por endereço.'),
       ('O que fica de fora do contrato?','Peças, materiais e obras maiores são orçados à parte e só são feitos depois da sua aprovação. O contrato define o que é preventivo, o que é chamado e o prazo de atendimento.'),
       ('Meu condomínio precisa de PMOC?','Se as áreas comuns têm ar-condicionado de uso coletivo, como salão de festas, academia ou portaria, sim: a Lei 13.589/2018 exige o PMOC. Fazemos o plano e as manutenções.'),
       ('Vocês fazem a infraestrutura para os moradores instalarem ar-condicionado?','Sim. Avaliamos a carga elétrica do prédio, propomos o padrão de instalação (local das condensadoras, dreno e ponto elétrico) e instalamos os aparelhos dos moradores que quiserem.'),
       ('Como é calculado o preço?','Depende do número de unidades, da quantidade de aparelhos, da frequência das visitas e dos serviços escolhidos. Fazemos uma visita técnica de levantamento e enviamos a proposta com valor mensal fechado.'),
       ('Quem emite a nota fiscal?','A Arthico é uma marca da Globe Construction Company LTDA, que emite a nota fiscal de serviço.')]),
 dict(slug='ar-condicionado-usado-sao-paulo', tipo='', titulo='Ar-condicionado usado em São Paulo com preço abaixo do mercado',
  desc='Ar-condicionado usado em São Paulo: splits, piso-teto, condensadoras e self contained com preço abaixo do mercado. Retirada no Jardim Consórcio, zona sul. WhatsApp (11) 5614-4306.',
  h1='Ar-condicionado usado em São Paulo', curto='Ar-condicionado usado',
  intro='A Arthico vende ar-condicionado usado com preço abaixo do mercado em São Paulo. São equipamentos de marcas como Carrier, Trane, Midea, Elgin, Hitachi e Fujitsu, com fotos reais, código e ficha técnica de cada um. A retirada é na nossa loja no Jardim Consórcio, zona sul, e podemos cuidar da instalação.',
  faq=[('O ar-condicionado usado tem garantia?','Não. Todos os aparelhos foram testados e estão funcionando, mas usados são vendidos no estado em que se encontram, sem garantia e sem troca. Antes de comprar, veja o aparelho na loja e pergunte pelo WhatsApp tudo o que precisar.'),
       ('Os aparelhos usados são testados?','Sim. Todos foram ligados e testados, e estão funcionando. O estado de cada um aparece no anúncio.'),
       ('Onde retiro o equipamento?','Na Rua Plácido Nunes Vieira, 102, Jardim Consórcio, São Paulo (zona sul), de segunda a sexta, das 8h30 às 17h. A retirada é combinada pelo WhatsApp.'),
       ('Vocês instalam?','Sim. Fazemos a instalação e a manutenção em São Paulo. Peça o orçamento da instalação junto com o equipamento.'),
       ('Como compro?','Clique em "Quero este" no equipamento. O WhatsApp abre com o código do aparelho e respondemos rápido.')]),
 dict(slug='condensadora-usada', tipo='Unidade condensadora', titulo='Condensadora usada em São Paulo | Arthico',
  desc='Unidade condensadora usada com preço abaixo do mercado em São Paulo. Carrier, Trane, Midea e outras, com fotos e ficha técnica. WhatsApp (11) 5614-4306.',
  h1='Condensadora usada em São Paulo', curto='Condensadoras usadas',
  intro='Precisa trocar a unidade externa do seu ar-condicionado ou montar um sistema com custo menor? Veja as condensadoras usadas à pronta entrega na Arthico, com capacidade, gás refrigerante, alimentação elétrica e estado de cada uma.',
  faq=[('Como sei se a condensadora serve no meu sistema?','Compare a capacidade (BTU/h), o gás refrigerante (R-22, R-410A, R-407C) e a alimentação elétrica com a sua evaporadora. Se tiver dúvida, mande a etiqueta do seu aparelho pelo WhatsApp que a gente confere.'),
       ('Vocês fazem a instalação da condensadora?','Sim, instalamos e fazemos a carga de gás em São Paulo. Peça o orçamento pelo WhatsApp.')]),
 dict(slug='split-hi-wall-usado', tipo='Split hi-wall', titulo='Ar-condicionado split hi-wall usado em São Paulo | Arthico',
  desc='Split hi-wall usado com preço abaixo do mercado em São Paulo, de 9.000 a 30.000 BTU/h. Fotos reais e ficha técnica. Compre pelo WhatsApp (11) 5614-4306.',
  h1='Split hi-wall usado em São Paulo', curto='Splits hi-wall usados',
  intro='O split hi-wall é o ar-condicionado de parede mais comum em casas, apartamentos e escritórios. Na Arthico você encontra splits usados com preço abaixo do mercado, com capacidade, voltagem e estado informados em cada anúncio.',
  faq=[('Qual capacidade de split eu preciso?','Uma referência rápida é cerca de 600 a 800 BTU/h por metro quadrado, mais se o ambiente tiver muito sol, muitas pessoas ou equipamentos. Mande a medida do ambiente pelo WhatsApp que indicamos o ideal.'),
       ('Vocês instalam o split?','Sim, fazemos a instalação em São Paulo. Peça o orçamento junto com o aparelho.')]),
 dict(slug='piso-teto-usado', tipo='Split piso-teto', titulo='Ar-condicionado piso-teto usado em São Paulo | Arthico',
  desc='Ar-condicionado piso-teto usado com preço abaixo do mercado em São Paulo, para lojas, escritórios e salões. Fotos e ficha técnica. WhatsApp (11) 5614-4306.',
  h1='Piso-teto usado em São Paulo', curto='Piso-teto usados',
  intro='O piso-teto é indicado para ambientes maiores, como lojas, escritórios, restaurantes e salões. Veja os modelos usados à pronta entrega na Arthico, com preço abaixo do mercado e todas as informações de cada equipamento.',
  faq=[('Piso-teto ou split hi-wall?','O piso-teto tem mais capacidade e espalha melhor o ar em ambientes amplos. Para quartos e salas pequenas, o hi-wall costuma bastar. Fale com a gente pelo WhatsApp para escolher.')]),
 dict(slug='self-contained-usado', tipo='Self contained', titulo='Self contained usado em São Paulo | Arthico',
  desc='Ar-condicionado self contained (splitão) usado com preço abaixo do mercado em São Paulo. Carrier, Trane e outras. Fotos e ficha técnica. WhatsApp (11) 5614-4306.',
  h1='Self contained usado em São Paulo', curto='Self contained usados',
  intro='Self contained e splitão atendem grandes áreas comerciais e industriais. A Arthico tem equipamentos usados com preço abaixo do mercado e oferece orientação técnica para dimensionamento e instalação.',
  faq=[('Vocês fazem projeto e instalação de self contained?','Sim. Fazemos avaliação técnica, instalação e plano de manutenção (PMOC) para empresas em São Paulo.')]),
 dict(slug='ar-condicionado-novo-sao-paulo', tipo=None, corpo='novo', titulo='Ar-condicionado novo em São Paulo com instalação | Arthico',
  desc='Orçamento de ar-condicionado novo em São Paulo: split inverter, piso-teto, cassete e VRF das principais marcas, com instalação. Peça pelo WhatsApp (11) 5614-4306.',
  h1='Ar-condicionado novo em São Paulo, com instalação', curto='Ar-condicionado novo',
  intro='Trabalhamos com aparelhos novos das principais marcas, como Carrier, Midea, Springer, Trane, LG, Samsung, Daikin e outras, sob encomenda e com garantia de fábrica. Diga o ambiente ou a capacidade e enviamos o orçamento do aparelho já com a instalação.',
  faq=[('Quanto tempo demora a entrega?','Depende do modelo e da marca. Informamos o prazo junto com o orçamento.'),
       ('Vocês atendem empresas?','Sim. Fazemos projetos para escritórios, lojas, indústrias e condomínios, incluindo VRF, splitão, cassete e PMOC.')]),
 dict(slug='instalacao-ar-condicionado-zona-sul-sp', tipo=None, titulo='Instalação e manutenção de ar-condicionado na zona sul de SP | Arthico',
  desc='Instalação, manutenção e limpeza de ar-condicionado na zona sul de São Paulo: Jardim Consórcio, Santo Amaro, Interlagos, Campo Grande, Jabaquara e região. WhatsApp (11) 5614-4306.',
  h1='Instalação e manutenção de ar-condicionado na zona sul de São Paulo', curto='Instalação na zona sul',
  intro='A Arthico fica no Jardim Consórcio e atende a zona sul de São Paulo e região: Santo Amaro, Interlagos, Campo Grande, Cidade Ademar, Jabaquara, Pedreira, Cidade Dutra, Socorro e bairros vizinhos. Fazemos instalação, manutenção, limpeza e PMOC para casas e empresas.',
  faq=[('Vocês atendem fora da zona sul?','Sim, atendemos toda a capital e a Grande São Paulo. Consulte pelo WhatsApp.'),
       ('Instalam aparelho comprado em outro lugar?','Sim. Mande o modelo e a foto do local que enviamos o orçamento.')]),
 dict(slug='nossos-trabalhos', tipo=None, corpo='trabalhos', titulo='Nossos trabalhos: fotos de instalação de ar-condicionado | Arthico',
  desc='Fotos reais de serviços da Arthico em ar-condicionado: splits, piso teto, condensadoras, tubulação e rede de dutos. Peça seu orçamento pelo WhatsApp (11) 5614-4306.',
  h1='Nossos trabalhos', curto='Nossos trabalhos',
  intro='Fotos reais dos serviços da nossa equipe, do split de parede à rede de dutos.',
  faq=[('Quero um serviço parecido. Como peço o orçamento?','Mande uma foto do local pelo WhatsApp e diga o que você precisa. Se você já tem o aparelho, também pode montar o orçamento de instalação aqui no site.'),
       ('Vocês atendem casas e empresas?','Sim. Atendemos casas, lojas, escritórios, condomínios e órgãos públicos.')]),
 dict(slug='politica-de-troca-e-devolucao', tipo=None, corpo='devolucao', titulo='Política de troca, devolução e garantia | Arthico Climatização',
  desc='Como funcionam a desistência em 7 dias, trocas, devoluções, reembolso e garantia dos kits de ar-condicionado com instalação e dos seminovos da Arthico, conforme o Código de Defesa do Consumidor.',
  h1='Política de troca, devolução e garantia', curto='Troca e devolução',
  intro='Regras claras para você comprar com tranquilidade: desistência em até 7 dias nas compras feitas pelo WhatsApp ou pelo site, reembolso integral, garantia do aparelho e da instalação. Tudo de acordo com o Código de Defesa do Consumidor (Lei 8.078/1990).',
  faq=[('Comprei pelo WhatsApp. Tenho direito aos 7 dias?','Sim. Compras feitas por WhatsApp, telefone ou site são compras fora da loja, e você pode desistir em até 7 dias corridos depois de receber o aparelho, sem precisar explicar o motivo.'),
       ('O ar-condicionado já foi instalado. Ainda posso desistir?','Sim, dentro dos 7 dias. Nós retiramos o aparelho sem custo e devolvemos o valor pago. Por isso recomendamos conferir o modelo e a capacidade (BTUs) com a nossa equipe antes da instalação.'),
       ('Quem paga o frete e a retirada na devolução?','Na desistência em 7 dias e em caso de defeito, a Arthico paga a coleta ou a retirada. Em trocas por preferência fora desse prazo, o custo de transporte é combinado antes.'),
       ('Em quanto tempo recebo o dinheiro de volta?','Pix ou transferência em até 10 dias úteis depois que recebemos o aparelho. No cartão, pedimos o estorno à operadora no mesmo prazo, e ele aparece na fatura conforme as regras do cartão.'),
       ('Seminovo tem garantia ou troca?','Não. Seminovos e usados são vendidos no estado em que se encontram, sem garantia e sem troca. Todos são ligados e testados antes da venda, mas recomendamos ver o aparelho na nossa loja antes de comprar. A devolução só acontece nos casos que a lei obriga, explicados no item 5.'),
       ('Posso trocar por um aparelho de outra capacidade?','Sim, dentro dos 7 dias da entrega e antes da instalação, pagando ou recebendo a diferença de preço. Depois disso, a troca depende de avaliação e é combinada caso a caso.')]),
]
CSS = """:root{--ink:#0a1f3d;--navy:#0a2342;--brand:#0b3d82;--ice:#5ab4f0;--muted:#5d6b7c;--line:#e2e8ef;--bg:#f4f7fb;--ok:#1fa855}
*{box-sizing:border-box}body{margin:0;font:16px/1.6 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:var(--ink);background:#fff}
a{color:var(--brand)}img{display:block;max-width:100%}.wrap{max-width:1120px;margin:0 auto;padding:0 20px}
header{border-bottom:1px solid var(--line);background:#fff}header .wrap{display:flex;align-items:center;justify-content:space-between;height:68px;gap:12px}header img{height:40px;width:auto}
.btn{display:inline-flex;align-items:center;gap:8px;border-radius:999px;padding:12px 20px;font-weight:600;text-decoration:none;white-space:nowrap}.wa{background:#25d366;color:#fff}.line{border:1px solid var(--line);color:var(--ink);background:#fff}
.hero{background:linear-gradient(160deg,#071a33,#0a2342 45%,#0d3a72);color:#fff;padding:56px 0}.hero h1{font-size:clamp(28px,4.5vw,46px);line-height:1.1;margin:0 0 16px;letter-spacing:-.02em}.hero p{color:#c4d6ee;max-width:720px;font-size:18px;margin:0 0 24px}
nav.bc{display:block;font-size:14px;color:#9fb6d3;margin:0 0 14px}nav.bc a{color:#cfe2f7}
section{padding:48px 0}h2{font-size:28px;margin:0 0 18px;letter-spacing:-.01em}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:18px}.card{border:1px solid var(--line);border-radius:16px;overflow:hidden;display:flex;flex-direction:column}
.card img{aspect-ratio:4/3;object-fit:cover;background:var(--bg)}.card div{padding:14px 16px;display:flex;flex-direction:column;gap:6px;flex:1}.card small{color:var(--muted)}.card h3{font-size:16px;margin:0}.card b{font-size:20px}.card .btn{margin-top:auto;justify-content:center}
.faq details{border:1px solid var(--line);border-radius:12px;padding:14px 18px;margin-bottom:10px}.faq summary{font-weight:600;cursor:pointer}
.links{display:flex;flex-wrap:wrap;gap:10px}.links a{border:1px solid var(--line);border-radius:999px;padding:8px 14px;text-decoration:none;color:var(--ink)}
footer{background:var(--bg);border-top:1px solid var(--line);padding:28px 0;font-size:14px;color:var(--muted)}footer .wrap{display:flex;flex-wrap:wrap;gap:12px 28px;justify-content:space-between}footer a{color:inherit}
/* escolha casa/empresa, no topo de todas as páginas */
.topbar{background:var(--navy);color:#b9cce6;font-size:13px}.topbar .wrap{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;height:52px}.topbar .wrap>span{align-self:center}.topbar .wrap>span a{text-decoration:none;color:#fff;font-weight:600}
.publico{display:flex;gap:6px}.publico a{display:flex;align-items:center;justify-content:center;gap:9px;height:44px;padding:0 22px;border-radius:12px 12px 0 0;background:#1d4a86;color:#fff;font-size:15.5px;font-weight:600;text-decoration:none;white-space:nowrap}.publico a:hover{background:#2a5fa6}.publico a.on{background:#fff;color:var(--ink)}.publico svg{width:19px;height:19px;flex:none}.publico a:focus-visible{outline:3px solid var(--ice);outline-offset:-3px}
@media (max-width:720px){.topbar .wrap{padding:0 10px}.topbar .wrap>span{display:none}.publico{flex:1}.publico a{flex:1;padding:0 6px;font-size:15px;gap:7px}}
.orcl{align-self:center;margin-left:auto;color:#fff;font-size:14.5px;font-weight:600;text-underline-offset:3px;white-space:nowrap}.topbar .wrap>.orcl+span{padding-left:14px;border-left:1px solid #ffffff40}.orcl:focus-visible{outline:3px solid var(--ice);outline-offset:2px}
@media (max-width:980px){.topbar .wrap>.orcl+span{display:none}}@media (max-width:720px){.topbar .wrap{flex-wrap:wrap;height:auto;gap:0}.orcl{order:-1;flex:1 0 100%;text-align:center;padding:9px 0;line-height:22px}}
"""

CALC = """<section><div class="wrap calc">
<div id="comodos"></div>
<p><button class="btn line" type="button" id="add">+ Adicionar outro cômodo</button></p>
<div id="res"></div>
<p class="nota">Estimativa para ambientes com pé-direito de até 3 m: 600 BTU/h por m² (800 com sol da tarde), mais 600 por pessoa além da primeira e 600 por aparelho que esquenta (TV, computador, geladeira). Cozinhas ganham 20%. Para lojas, escritórios grandes ou pé-direito alto, peça uma avaliação técnica gratuita.</p>
</div></section>
<script>
const W = '551156144306', TAM = [9000, 12000, 18000, 24000, 30000, 36000, 48000, 55000, 60000]
const NOMES = { 'hi-wall': 'Split Hi-Wall', 'piso-teto': 'Split Piso Teto', cassete: 'Split Cassete', 'multi-split': 'Multi Split', splitao: 'Splitão', duto: 'Split Duto' }
const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const fmt = (v) => v.toLocaleString('pt-BR')
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
let kits = []
fetch('/api/kits').then((r) => r.ok ? r.json() : { kits: [] }).then((d) => { kits = d.kits || []; calcular() }).catch(() => {})
let n = 0
function comodo(nome) {
  const i = ++n, el = document.createElement('fieldset'); el.className = 'com'; el.dataset.i = i
  el.innerHTML = `<legend><input class="nome" value="${esc(nome || 'Cômodo ' + i)}" aria-label="Nome do cômodo"></legend>
  <label>Tipo<select class="tipo"><option value="quarto">Quarto</option><option value="sala">Sala</option><option value="escritorio">Escritório</option><option value="cozinha">Cozinha</option><option value="loja">Loja / comércio</option></select></label>
  <label>Largura (m)<input class="lar" type="number" min="1" step="0.1" inputmode="decimal" value="3"></label>
  <label>Comprimento (m)<input class="com_" type="number" min="1" step="0.1" inputmode="decimal" value="4"></label>
  <label>Pessoas<input class="pes" type="number" min="1" step="1" value="2"></label>
  <label>Aparelhos que esquentam<input class="ele" type="number" min="0" step="1" value="1"></label>
  <label>Sol<select class="sol"><option value="manha">Sem sol / sol da manhã</option><option value="tarde">Sol da tarde</option></select></label>
  ${i > 1 ? '<button type="button" class="rm" aria-label="Remover cômodo">Remover</button>' : ''}`
  document.getElementById('comodos').appendChild(el); calcular()
}
function btuDe(f) {
  const v = (c) => Math.max(0, parseFloat(f.querySelector(c).value.replace(',', '.')) || 0)
  const area = v('.lar') * v('.com_'), tipo = f.querySelector('.tipo').value
  let b = area * (f.querySelector('.sol').value === 'tarde' ? 800 : 600) + Math.max(0, v('.pes') - 1) * 600 + v('.ele') * 600
  if (tipo === 'cozinha') b *= 1.2
  return { nome: f.querySelector('.nome').value, area, tipo, btu: Math.round(b), tam: TAM.find((t) => t >= b) || null }
}
function sugestao(c) {
  if (!c.tam) return { tipo: 'splitao', txt: 'Acima de 60.000 BTU/h: o ideal é splitão ou mais de um aparelho. Fazemos a avaliação técnica sem custo.' }
  if (c.tam <= 30000) return { tipo: 'hi-wall', txt: `Um Split Hi-Wall de ${fmt(c.tam)} BTU/h atende bem este cômodo.` }
  return { tipo: c.tipo === 'loja' ? 'cassete' : 'piso-teto', txt: `Para ${fmt(c.tam)} BTU/h, o mais indicado é ${c.tipo === 'loja' ? 'cassete ou piso-teto' : 'piso-teto ou cassete'}.` }
}
function kitsPara(tipo, btu) {
  const l = kits.filter((k) => k.tipo === tipo && (!btu || k.btu >= btu)).sort((a, b) => a.btu - b.btu || a.preco_kit - b.preco_kit)
  return l.filter((k) => k.btu === (l[0] && l[0].btu)).slice(0, 2)
}
function calcular() {
  const cs = [...document.querySelectorAll('.com')].map(btuDe)
  const html = cs.map((c) => {
    const s = sugestao(c), ks = kitsPara(s.tipo, c.tam)
    const msg = `Olá! Usei a calculadora do site. ${c.nome}: ${c.area.toFixed(1).replace('.', ',')} m², deu ${fmt(c.btu)} BTU/h. Quero um orçamento.`
    return `<div class="r"><h3>${esc(c.nome)}</h3><p class="big">${c.area ? fmt(c.btu) + ' BTU/h' : '–'}<small>${c.area.toFixed(1).replace('.', ',')} m² · aparelho recomendado: <b>${c.tam ? fmt(c.tam) + ' BTU/h' : 'acima de 60.000 BTU/h'}</b></small></p><p>${s.txt}</p>
    ${ks.map((k) => `<div class="kit">${k.foto ? `<img src="${esc(k.foto)}" alt="" loading="lazy">` : ''}<div><b>Kit instalado ${esc(NOMES[k.tipo] || k.tipo)} ${esc(k.marca)} ${fmt(k.btu)} BTU/h</b><small>${esc(k.linha || '')}${k.inverter ? ' · Inverter' : ''} · aparelho novo + instalação padrão</small><span>${k.a_partir_de ? 'a partir de ' : ''}${brl(k.preco_kit)}</span></div></div>`).join('')}
    <p class="acoes"><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${W}?text=${encodeURIComponent(msg)}">Pedir orçamento no WhatsApp</a><a class="btn line" href="/#kits/${s.tipo}">Ver todos os kits ${esc(NOMES[s.tipo])}</a></p></div>`
  }).join('')
  const multi = cs.length >= 2 && cs.length <= 4 && cs.every((c) => c.tam && c.tam <= 18000)
    ? `<div class="r dica"><b>Dica:</b> com ${cs.length} cômodos pequenos, um <b>Multi Split</b> usa uma só condensadora para todos. <a href="/#kits/multi-split">Ver kits Multi Split</a></div>` : ''
  document.getElementById('res').innerHTML = html + multi
}
document.getElementById('comodos').addEventListener('input', calcular)
document.getElementById('comodos').addEventListener('click', (e) => { if (e.target.classList.contains('rm')) { e.target.closest('.com').remove(); calcular() } })
document.getElementById('add').onclick = () => comodo()
comodo('Quarto')
</script>"""
CSS_CALC = """.calc .com{border:1px solid var(--line);border-radius:16px;padding:16px 18px;margin:0 0 14px;display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:12px;position:relative}
.calc legend{padding:0 6px}.calc legend input{font:600 17px inherit;border:0;border-bottom:1px dashed var(--line);padding:2px 0;width:200px;color:var(--ink)}
.calc label{display:flex;flex-direction:column;gap:4px;font-size:14px;color:var(--muted)}.calc select,.calc input[type=number]{font:inherit;font-size:15px;padding:9px 10px;border:1px solid var(--line);border-radius:10px;color:var(--ink);background:#fff}
.calc .rm{position:absolute;top:-12px;right:14px;border:1px solid var(--line);background:#fff;border-radius:999px;padding:4px 12px;cursor:pointer;color:var(--muted)}
.calc .r{background:var(--bg);border-radius:16px;padding:18px 20px;margin:14px 0}.calc .r h3{margin:0 0 4px}.calc .big{font-size:30px;font-weight:700;margin:0 0 8px;color:var(--brand)}.calc .big small{display:block;font-size:14px;font-weight:400;color:var(--muted)}
.calc .kit{display:flex;gap:14px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px;margin:8px 0}.calc .kit img{width:84px;height:64px;object-fit:contain}.calc .kit small{display:block;color:var(--muted)}.calc .kit span{font-weight:700;font-size:18px}
.calc .acoes{display:flex;gap:10px;flex-wrap:wrap;margin:12px 0 0}.calc .nota{font-size:13.5px;color:var(--muted)}.calc .dica{background:#e8f4ff}
"""

CORPO = {}
CORPO['devolucao'] = """<section><div class="wrap texto">
<p class="lead">Esta política vale para as compras feitas com a Arthico Climatização, marca da Globe Construction Company LTDA (CNPJ 54.389.811/0001-55): kits de ar-condicionado novo com instalação, equipamentos seminovos e serviços. Ela não tira nenhum direito que a lei garante a você.</p>
<p><b>Resumo:</b> nos kits novos, desistência em até 7 dias da entrega com reembolso integral, frete e retirada por nossa conta em caso de desistência ou defeito, garantia de fábrica no aparelho e 90 dias de garantia na instalação. <b>Seminovos e usados são vendidos no estado, sem garantia e sem troca</b> (item 5).</p>

<h2>1. Desistência da compra em até 7 dias</h2>
<p>Se você comprou pelo WhatsApp, por telefone ou pelo site, pode desistir em até <b>7 dias corridos</b> contados da entrega do aparelho (ou da assinatura do pedido, no caso de serviços), sem precisar dar motivo (art. 49 do Código de Defesa do Consumidor).</p>
<ul>
<li><b>Antes da instalação:</b> o aparelho deve estar sem uso, de preferência na embalagem original, com manual e acessórios. Agendamos a coleta sem custo.</li>
<li><b>Depois da instalação:</b> fazemos a desinstalação e a retirada sem custo, e devolvemos o valor integral, incluindo a instalação.</li>
<li><b>Compra na loja:</b> quando você vê e compra o equipamento pessoalmente na nossa loja, o direito de 7 dias não se aplica, mas as garantias abaixo continuam valendo.</li>
</ul>

<h2>2. Aparelho com defeito</h2>
<p>Se o aparelho novo apresentar defeito, fale com a gente pelo WhatsApp com fotos ou vídeo e o número do pedido.</p>
<ul>
<li><b>Até 7 dias da entrega:</b> trocamos o aparelho por outro igual ou devolvemos o valor, como você preferir.</li>
<li><b>Depois de 7 dias:</b> o aparelho é avaliado pela assistência técnica autorizada do fabricante, que tem até <b>30 dias</b> para consertar. Se o problema não for resolvido nesse prazo, você escolhe entre a troca por outro aparelho, a devolução do valor pago ou um abatimento no preço (art. 18 do CDC). A Arthico acompanha o atendimento junto ao fabricante para você.</li>
</ul>

<h2>3. Entrega e avaria no transporte</h2>
<p>Confira a embalagem na entrega. Se ela estiver amassada, molhada ou violada, você pode recusar o recebimento ou anotar a avaria no comprovante de entrega e nos avisar no mesmo dia. Nesse caso enviamos outro aparelho sem custo.</p>

<h2>4. Garantia</h2>
<div class="tab"><table>
<tr><th>O que</th><th>Garantia</th><th>Quem atende</th></tr>
<tr><td>Aparelho novo (kits)</td><td>Garantia de fábrica, conforme o certificado do fabricante (a garantia legal de 90 dias está incluída nela)</td><td>Assistência autorizada do fabricante, com apoio da Arthico</td></tr>
<tr><td>Serviço de instalação</td><td>90 dias a partir da conclusão (art. 26 do CDC): vazamento de gás, de água ou falha na infraestrutura que instalamos</td><td>Arthico, sem custo</td></tr>
<tr><td>Manutenção, limpeza e conserto</td><td>90 dias sobre o serviço feito e as peças trocadas</td><td>Arthico, sem custo</td></tr>
<tr><td>Seminovos e usados</td><td>Sem garantia: vendidos no estado em que se encontram (item 5)</td><td>Não se aplica</td></tr>
</table></div>
<p>A garantia de fábrica pode ser perdida se o aparelho for instalado, aberto ou consertado por pessoa não autorizada pelo fabricante. A instalação feita pela Arthico segue o manual do fabricante e preserva a garantia.</p>
<p><b>A garantia não cobre:</b> mau uso, queda, quebra ou dano causado depois da entrega; oscilação ou falha da rede elétrica do imóvel; falta de limpeza dos filtros; mudança de lugar ou reinstalação feita por terceiros; e serviços extras que você contratou com outra empresa.</p>

<h2 id="seminovos">5. Seminovos e usados: sem garantia e sem troca</h2>
<p>Os equipamentos seminovos e usados vêm de desmontagens e trocas de sistemas. Por isso têm preço bem abaixo do novo e seguem regras diferentes:</p>
<ul>
<li><b>Vendidos no estado em que se encontram.</b> Todos são <b>ligados e testados antes da venda</b>. O estado de cada aparelho aparece no anúncio e é escrito no recibo, que o comprador assina.</li>
<li><b>Sem garantia.</b> O teste mostra que o aparelho estava funcionando quando foi ligado na Arthico. Não damos garantia de funcionamento, desempenho ou vida útil depois da venda de seminovos e usados.</li>
<li><b>Sem troca.</b> Não trocamos seminovos por outro aparelho, nem por arrependimento depois de retirado na loja.</li>
<li><b>Veja antes de comprar.</b> Recomendamos visitar a loja, no Jardim Consórcio, e examinar o equipamento antes de pagar. Na compra feita pessoalmente na loja não há prazo de desistência.</li>
<li><b>Compras de empresas</b> (CNPJ) para revenda, peças ou uso na atividade: venda definitiva, sem devolução.</li>
</ul>
<p><b>Únicas exceções, porque a lei obriga:</b></p>
<ul>
<li><b>Compra à distância por pessoa física</b> (WhatsApp ou site, sem ver o aparelho na loja): o comprador pode desistir em até 7 dias do recebimento (art. 49 do CDC), devolvendo o aparelho nas mesmas condições, sem uso, desmontagem ou instalação.</li>
<li><b>Aparelho diferente do anunciado</b> (outro modelo, outra capacidade ou peça que constava no anúncio e não veio): devolução com reembolso.</li>
</ul>

<h2>6. Trocas por preferência (kits novos)</h2>
<p>Quer outro modelo ou outra capacidade? Dentro dos 7 dias da entrega e antes da instalação, trocamos pagando ou devolvendo a diferença de preço. Depois desse prazo, ou com o aparelho já instalado, a troca é avaliada caso a caso e combinada antes, por escrito.</p>

<h2>7. Reembolso</h2>
<ul>
<li><b>Pix, transferência ou boleto:</b> devolvemos na conta do titular da compra em até 10 dias úteis depois de recebermos o aparelho.</li>
<li><b>Cartão de crédito:</b> pedimos o estorno à operadora no mesmo prazo. O crédito aparece na fatura atual ou na seguinte, conforme o banco.</li>
<li>Na desistência em 7 dias, o reembolso é do valor total pago, incluindo frete e instalação.</li>
</ul>

<h2>8. Como pedir troca, devolução ou garantia</h2>
<ol>
<li>Chame no WhatsApp <a href="https://wa.me/551156144306?text=Ol%C3%A1!%20Quero%20pedir%20troca%2C%20devolu%C3%A7%C3%A3o%20ou%20garantia.">(11) 5614-4306</a> ou escreva para <a href="mailto:contato@arthico.com.br">contato@arthico.com.br</a> com o número do pedido ou a nota fiscal, o motivo e fotos ou vídeo, se for defeito.</li>
<li>Respondemos em até 1 dia útil com o protocolo e o próximo passo.</li>
<li>Agendamos a coleta, a retirada ou a visita técnica no seu endereço.</li>
<li>Depois de recebermos o aparelho, fazemos a troca ou o reembolso nos prazos acima.</li>
</ol>
<p>Atendimento de segunda a sexta, das 8h30 às 17h. Endereço para devolução e retirada na loja: Rua Plácido Nunes Vieira, 102, Jardim Consórcio, São Paulo/SP, CEP 04436-040.</p>

<h2>9. Compras de empresas</h2>
<p>Para empresas que compram equipamentos para revenda ou para uso em sua atividade, valem as condições da proposta comercial assinada. Na falta delas, vale esta política.</p>

<p class="nota">Política atualizada em 18 de dezembro de 2026. Se houver diferença entre esta página e a lei, vale o que for mais favorável a você.</p>
</div></section>
<script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization","@id":"https://arthico.com.br/#empresa","name":"Arthico Climatização","url":"https://arthico.com.br/","hasMerchantReturnPolicy":{"@type":"MerchantReturnPolicy","applicableCountry":"BR","returnPolicyCountry":"BR","returnPolicyCategory":"https://schema.org/MerchantReturnFiniteReturnWindow","merchantReturnDays":7,"returnMethod":"https://schema.org/ReturnByMail","returnFees":"https://schema.org/FreeReturn","refundType":"https://schema.org/FullRefund","merchantReturnLink":"https://arthico.com.br/politica-de-troca-e-devolucao/"}}</script>
"""
CORPO['instalar'] = """<section><div class="wrap texto">
<h2>O que entra no preço da instalação</h2>
<p>O valor de instalar um ar-condicionado muda bastante de um lugar para outro. Antes de comparar orçamentos, veja o que está incluso em cada um:</p>
<ul><li><b>Capacidade do aparelho</b>: quanto maior o BTU, mais pesada a condensadora e mais grossa a tubulação.</li>
<li><b>Tipo de ar-condicionado</b>: hi-wall é o mais simples; piso-teto, cassete, duto e multi split exigem mais trabalho e material.</li>
<li><b>Distância entre as unidades</b>: a instalação padrão costuma prever alguns metros de tubulação. Metros extras são cobrados à parte.</li>
<li><b>Ponto elétrico e dreno</b>: se não houver tomada ou disjuntor próprio, ou se o dreno precisar de bomba, o custo sobe.</li>
<li><b>Acesso</b>: condensadora em fachada alta, telhado ou sem acesso fácil pode exigir andaime ou equipamento de altura.</li>
<li><b>Acabamento</b>: canaleta, embutir tubulação na parede e suporte da condensadora.</li></ul>
<h2>Kit instalado: aparelho e instalação num preço só</h2>
<p>Na Arthico, o <b>kit instalado</b> já inclui o aparelho novo, o frete e a instalação padrão em São Paulo. Assim você sabe o total antes de fechar e não tem surpresa. <a href="/#kits">Veja os kits e os preços</a> ou <a href="/calculadora-btu/">calcule a capacidade certa para o seu cômodo</a>.</p>
<h2>Já tem o aparelho?</h2>
<p>Também instalamos aparelhos comprados em outro lugar. <a href="/orcamento-instalacao/">Monte o orçamento da instalação</a> com a distância entre as unidades, o ponto elétrico e o dreno, e mande fotos do local. A equipe confere e responde com o valor confirmado.</p>
</div></section>"""
CORPO['inverter'] = """<section><div class="wrap texto">
<h2>Simule a sua conta de luz</h2>
<div class="sim">
<label>Capacidade do aparelho<select id="s-btu"><option>9000</option><option selected>12000</option><option>18000</option><option>24000</option><option>30000</option></select></label>
<label>Horas de uso por dia<input id="s-h" type="number" min="1" max="24" value="8"></label>
<label>Dias de uso por mês<input id="s-d" type="number" min="1" max="31" value="22"></label>
<label>Tarifa (R$ por kWh, veja na sua conta)<input id="s-t" type="number" min="0.1" step="0.01" value="0.95"></label>
</div>
<div class="simres" id="s-res"></div>
<p class="nota">Estimativa: aparelho convencional com eficiência de cerca de 10 BTU por watt-hora, compressor ligado 75% do tempo, e inverter consumindo 40% menos. O gasto real depende do modelo, da temperatura escolhida, do isolamento do ambiente e do clima.</p>
<h2>Por que o inverter gasta menos</h2>
<p>O ar-condicionado convencional liga o compressor na potência máxima, desliga quando chega na temperatura e liga de novo quando esquenta. O inverter ajusta a velocidade do compressor e fica funcionando devagar, mantendo a temperatura estável. Sem os picos de partida, o consumo cai e o ambiente fica mais confortável e silencioso.</p>
<h2>Quando o inverter vale a pena</h2>
<p>Para quem usa o ar várias horas por dia, como em quarto todas as noites, home office ou comércio, a economia paga a diferença de preço com o tempo. Para uso raro, alguns dias por ano, o convencional pode ser suficiente. Todos os nossos <a href="/#kits/hi-wall">kits Hi-Wall</a> são inverter.</p>
</div></section>
<script>
const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
function sim() {
  const g = (id) => parseFloat(document.getElementById(id).value) || 0
  const kwhConv = g('s-btu') / 10 / 1000 * g('s-h') * g('s-d') * 0.75, kwhInv = kwhConv * 0.6, t = g('s-t')
  document.getElementById('s-res').innerHTML = `<div><small>Convencional</small><b>${brl(kwhConv * t)}</b><span>${Math.round(kwhConv)} kWh por mês</span></div><div class="inv"><small>Inverter</small><b>${brl(kwhInv * t)}</b><span>${Math.round(kwhInv)} kWh por mês</span></div><div><small>Economia por ano</small><b>${brl((kwhConv - kwhInv) * t * 12)}</b><span>com esse uso</span></div>`
}
document.querySelectorAll('.sim input, .sim select').forEach((e) => e.addEventListener('input', sim)); sim()
</script>"""
CORPO['tipos'] = """<section><div class="wrap texto">
<p class="lead">Use a tabela para ver qual tipo combina com o seu espaço. Na dúvida, <a href="/calculadora-btu/">calcule os BTUs</a> e fale com a gente pelo WhatsApp.</p>
<div class="tab"><table><thead><tr><th>Tipo</th><th>Indicado para</th><th>Capacidades comuns</th><th>Pontos de atenção</th></tr></thead><tbody>
<tr><td><a href="/#kits/hi-wall">Split Hi-Wall</a></td><td>Quartos, salas, escritórios pequenos</td><td>9.000 a 30.000 BTU/h</td><td>O mais barato e simples de instalar.</td></tr>
<tr><td><a href="/#kits/piso-teto">Split Piso Teto</a></td><td>Salas grandes, lojas, restaurantes</td><td>30.000 a 60.000 BTU/h</td><td>Joga o ar longe; fica aparente no teto ou na parede.</td></tr>
<tr><td><a href="/#kits/cassete">Split Cassete</a></td><td>Lojas, consultórios, escritórios com forro</td><td>18.000 a 60.000 BTU/h</td><td>Precisa de forro; distribui o ar para 4 lados e fica discreto.</td></tr>
<tr><td><a href="/#kits/duto">Split Duto</a></td><td>Casas e escritórios com forro que querem o aparelho escondido</td><td>18.000 a 60.000 BTU/h</td><td>Atende mais de um ambiente com grelhas; precisa de projeto.</td></tr>
<tr><td><a href="/#kits/multi-split">Multi Split</a></td><td>Apartamentos com pouco espaço para condensadoras</td><td>2 a 4 cômodos numa só condensadora</td><td>Uma condensadora só; investimento inicial maior.</td></tr>
<tr><td><a href="/#kits/splitao">Splitão</a></td><td>Grandes áreas comerciais e industriais</td><td>60.000 BTU/h ou mais</td><td>Exige avaliação técnica e plano de manutenção.</td></tr>
</tbody></table></div>
<h2>Split ou piso-teto?</h2><p>Até uns 30.000 BTU/h, o hi-wall resolve com custo menor. Acima disso, ou em ambientes compridos e com pé-direito alto, o piso-teto leva o ar mais longe e distribui melhor.</p>
<h2>Multi split vale a pena?</h2><p>Vale quando o prédio não permite várias condensadoras na fachada ou quando falta espaço na área técnica. Se cada cômodo pode ter a sua condensadora, vários hi-wall costumam sair mais em conta.</p>
</div></section>"""
CORPO['limpeza'] = """<section><div class="wrap texto">
<h2>De quanto em quanto tempo fazer</h2>
<div class="tab"><table><thead><tr><th>O que fazer</th><th>Frequência</th><th>Quem faz</th></tr></thead><tbody>
<tr><td>Lavar os filtros da evaporadora</td><td>A cada 15 a 30 dias de uso</td><td>Você mesmo: tire, lave com água e sabão neutro, deixe secar e recoloque.</td></tr>
<tr><td>Higienização completa (serpentina, bandeja, turbina)</td><td>A cada 6 meses em casa; com mais frequência em comércio</td><td>Técnico</td></tr>
<tr><td>Revisão da condensadora, gás e parte elétrica</td><td>1 vez por ano</td><td>Técnico</td></tr>
<tr><td>PMOC (Plano de Manutenção, Operação e Controle)</td><td>Obrigatório em ambientes de uso coletivo climatizados</td><td>Empresa com responsável técnico</td></tr>
</tbody></table></div>
<h2>Sinais de que precisa de manutenção</h2>
<ul><li>Cheiro de mofo ou de "guardado" ao ligar.</li><li>Pingando água dentro do ambiente.</li><li>Demora para gelar ou não gela mais como antes.</li><li>Barulho diferente, gelo na tubulação ou conta de luz subindo.</li></ul>
<h2>Por que vale a pena</h2>
<p>Filtro e serpentina sujos fazem o aparelho trabalhar mais, gastar mais energia e espalhar fungos e bactérias pelo ar. A manutenção em dia aumenta a vida útil do equipamento e evita consertos caros.</p>
<h2>PMOC para empresas</h2>
<p>Pela Lei 13.589/2018, edifícios de uso público e coletivo com ar-condicionado precisam manter um PMOC. A Arthico faz o plano e a manutenção para lojas, escritórios, clínicas e condomínios em São Paulo.</p>
</div></section>"""
CORPO['facilities'] = """<section><div class="wrap texto">
<h2>Para quem é</h2>
<div class="planos">
<div><h3>Redes de lojas e franquias</h3><p>Várias unidades, um só fornecedor. Rota de manutenção preventiva em todas as lojas, mesmo padrão de serviço, chamados pelo WhatsApp e histórico por endereço.</p><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/551156144306?text=Ol%C3%A1!%20Quero%20uma%20proposta%20de%20facilities%20para%20a%20minha%20rede%20de%20lojas.">Proposta para minha rede</a></div>
<div><h3>Lojas, escritórios e clínicas</h3><p>Ar-condicionado sempre funcionando e PMOC em dia, com elétrica, hidráulica e pequenos reparos no mesmo contrato. Menos tempo de loja parada.</p><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/551156144306?text=Ol%C3%A1!%20Quero%20uma%20proposta%20de%20manuten%C3%A7%C3%A3o%20para%20o%20meu%20com%C3%A9rcio.">Proposta para meu comércio</a></div>
<div><h3>Condomínios</h3><p>Manutenção das áreas comuns, PMOC do salão, academia e portaria, bombas, iluminação, pintura e reparos. Também padronizamos e instalamos o ar-condicionado dos apartamentos.</p><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/551156144306?text=Ol%C3%A1!%20Quero%20uma%20proposta%20de%20manuten%C3%A7%C3%A3o%20para%20o%20meu%20condom%C3%ADnio.">Proposta para meu condomínio</a></div>
</div>
<h2>O que cuidamos</h2>
<ul><li><b>Climatização</b>: limpeza e higienização, revisão de gás e parte elétrica, conserto, troca e instalação de aparelhos, PMOC (Lei 13.589/2018).</li>
<li><b>Elétrica</b>: quadros, disjuntores, tomadas, iluminação e troca de lâmpadas, novos pontos para equipamentos.</li>
<li><b>Hidráulica</b>: vazamentos, torneiras e registros, descargas, bombas e caixas d'água, drenos.</li>
<li><b>Civil e acabamento</b>: pintura, retoques, forro, pisos e pequenas reformas de loja.</li></ul>
<h2>Planos</h2>
<div class="tab"><table><thead><tr><th></th><th>Climatização</th><th>Facilities completo</th><th>Sob demanda</th></tr></thead><tbody>
<tr><td>Manutenção preventiva do ar-condicionado</td><td>✓</td><td>✓</td><td>Por visita</td></tr>
<tr><td>PMOC</td><td>✓</td><td>✓</td><td>Opcional</td></tr>
<tr><td>Elétrica, hidráulica e pequenos reparos</td><td>Orçado à parte</td><td>✓ (preventivo e chamados)</td><td>Por chamado</td></tr>
<tr><td>Chamados pelo WhatsApp com prazo em contrato</td><td>Só climatização</td><td>✓</td><td>Sem prazo garantido</td></tr>
<tr><td>Relatório e histórico por unidade</td><td>✓</td><td>✓</td><td>Por atendimento</td></tr>
<tr><td>Cobrança</td><td>Mensal fixa</td><td>Mensal fixa</td><td>Por serviço</td></tr>
</tbody></table></div>
<p class="nota">Peças, materiais e obras maiores são orçados à parte e só são feitos com a sua aprovação.</p>
<h2>Como funciona</h2>
<ol><li><b>Levantamento</b>: visitamos o imóvel ou as unidades e listamos os aparelhos e as instalações.</li>
<li><b>Proposta</b>: escopo, frequência das visitas, prazo de atendimento e valor mensal fechado.</li>
<li><b>Operação</b>: visitas programadas, chamados pelo WhatsApp e relatório de cada atendimento.</li>
<li><b>Acompanhamento</b>: revisamos o plano com você e indicamos o que vale trocar ou melhorar.</li></ol>
</div></section>"""
# Fotos em fotos/trabalhos/. A legenda diz só o que a foto mostra: sem cliente, endereço ou rosto sem autorização.
CSS_TRABALHOS = """.trab{display:grid;grid-template-columns:repeat(4,1fr);gap:24px 16px}.trab figure{margin:0;min-width:0}.trab .lg{grid-column:span 2}.trab img{display:block;width:100%;height:320px;object-fit:cover;border-radius:14px;background:var(--bg)}.trab figcaption{font-size:15px;line-height:1.4;margin-top:10px;color:var(--ink)}
@media (max-width:760px){.trab{grid-template-columns:1fr 1fr;gap:20px 12px}.trab img{height:210px}.trab figcaption{font-size:14px}}
"""
CORPO['trabalhos'] = """<section><div class="wrap"><h2>Aparelhos instalados</h2>
<div class="trab">
<figure class="lg"><img src="/fotos/trabalhos/split-hisense-instalado.jpg" width="1200" height="682" loading="lazy" alt="Split Hisense Inverter instalado e ligado"><figcaption>Split Hisense Inverter instalado e ligado</figcaption></figure>
<figure class="lg"><img src="/fotos/trabalhos/piso-teto-elgin-instalado.jpg" width="1200" height="1088" loading="lazy" alt="Piso teto Elgin fixado no alto da parede"><figcaption>Piso teto Elgin fixado no alto da parede</figcaption></figure>
</div></div></section>
<section style="padding-top:0"><div class="wrap"><h2>Condensadoras e tubulação</h2>
<div class="trab">
<figure class="lg"><img src="/fotos/trabalhos/condensadoras-carrier-conjunto.jpg" width="899" height="576" loading="lazy" alt="Conjunto de condensadoras Carrier na área externa"><figcaption>Conjunto de condensadoras Carrier na área externa</figcaption></figure>
<figure><img src="/fotos/trabalhos/condensadoras-carrier-tubulacao.jpg" width="899" height="1024" loading="lazy" alt="Condensadoras com tubulação isolada e quadros elétricos"><figcaption>Condensadoras com tubulação isolada e quadros elétricos</figcaption></figure>
<figure><img src="/fotos/trabalhos/condensadora-agratto-inverter.jpg" width="658" height="1100" loading="lazy" alt="Condensadora Agratto Inverter com tubulação protegida"><figcaption>Condensadora Agratto Inverter com tubulação protegida</figcaption></figure>
</div></div></section>
<section style="padding-top:0"><div class="wrap"><h2>Dutos e serviço em andamento</h2>
<div class="trab">
<figure class="lg"><img src="/fotos/trabalhos/ajuste-rede-dutos.jpg" width="855" height="624" loading="lazy" alt="Ajuste da máquina ligada à rede de dutos"><figcaption>Ajuste da máquina ligada à rede de dutos</figcaption></figure>
<figure><img src="/fotos/trabalhos/duto-isolado-maquina.jpg" width="606" height="1100" loading="lazy" alt="Duto com isolamento térmico sobre a máquina de ar"><figcaption>Duto com isolamento térmico sobre a máquina de ar</figcaption></figure>
<figure><img src="/fotos/trabalhos/base-concreto-condensadora.jpg" width="576" height="832" loading="lazy" alt="Acabamento da base de concreto da condensadora"><figcaption>Acabamento da base de concreto da condensadora</figcaption></figure>
</div></div></section>
<section style="background:var(--navy);color:#fff"><div class="wrap"><h2>Quer um serviço assim?</h2><p style="color:#c4d6ee;max-width:620px;margin:0 0 22px">Conte o que você precisa e mande uma foto do local. A nossa equipe responde com o orçamento.</p>
<div style="display:flex;flex-wrap:wrap;gap:12px"><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/551156144306?text=Ol%C3%A1!%20Vi%20os%20trabalhos%20no%20site%20da%20Arthico%20e%20quero%20um%20or%C3%A7amento.">Pedir orçamento</a><a class="btn line" href="/orcamento-instalacao/">Já tenho o aparelho</a></div></div></section>"""
HERO_EMPRESAS = """<div class="hero he"><div class="wrap">
<div><nav class="bc"><a href="/">Início</a> › Empresas</nav><h1>Climatização para <b>empresas</b></h1>
<p>Projeto, instalação e manutenção de ar-condicionado para lojas, escritórios, condomínios e órgãos públicos. Uma equipe só, da visita técnica ao relatório de cada atendimento.</p>
<div class="acoes"><a class="btn claro" href="#proposta">Pedir proposta</a><a class="btn vaz" target="_blank" rel="noopener" href="https://wa.me/551156144306?text=Ol%C3%A1!%20Quero%20falar%20sobre%20climatiza%C3%A7%C3%A3o%20para%20a%20minha%20empresa.">Falar no WhatsApp</a></div></div>
<div class="eq"><figure class="g"><img src="/fotos/empresas/splitao-carrier.jpg" width="420" height="400" alt="Splitão Carrier: evaporadora, condensadoras e controle"><figcaption>Splitão</figcaption></figure>
<figure><img src="/fotos/kits/KIT-CS-003.jpg" width="800" height="800" alt="Ar-condicionado split cassete"><figcaption>Cassete</figcaption></figure>
<figure><img src="/fotos/kits/KIT-DT-001.jpg" width="800" height="800" alt="Ar-condicionado split duto"><figcaption>Duto</figcaption></figure>
<figure><img src="/fotos/kits/KIT-PT-002.jpg" width="800" height="800" alt="Ar-condicionado split piso teto"><figcaption>Piso teto</figcaption></figure></div>
</div></div>
<div class="cli"><div class="wrap"><h2>Quem já conta com a nossa equipe</h2><ul>
<li><img src="/fotos/clientes/banco-do-brasil.png" width="269" height="269" alt="Banco do Brasil"></li>
<li><img src="/fotos/clientes/caixa.png" width="244" height="56" alt="Caixa Econômica Federal"></li>
<li><img src="/fotos/clientes/prefeitura-taubate.png" width="225" height="205" alt="Prefeitura de Taubaté"></li>
<li><img src="/fotos/clientes/denteck.png" width="239" height="236" alt="Denteck Climatização"></li>
<li><img src="/fotos/clientes/vbn-paineis.png" width="212" height="111" alt="VBN Painéis Eletrônicos"></li></ul></div></div>"""
CORPO['empresas'] = """<section id="servicos"><div class="wrap"><h2>O que fazemos para a sua empresa</h2>
<div class="sv">
<article><h3>Projeto e instalação</h3><p>Dimensionamos e instalamos o sistema certo para o espaço, em obra nova, reforma ou troca de equipamento.</p>
<ul><li>VRF e sistemas centrais</li><li>Splitão e duto</li><li>Cassete, piso teto e hi-wall</li><li>Renovação e qualidade do ar</li></ul><a href="#proposta" data-precisa="Projeto e instalação">Pedir proposta de instalação</a></article>
<article><h3>Contrato de manutenção e PMOC</h3><p>Visitas programadas para o ar não parar no meio do expediente e o PMOC ficar em dia, como pede a Lei 13.589/2018.</p>
<ul><li>Limpeza e higienização</li><li>Revisão de gás e parte elétrica</li><li>Conserto e troca de peças</li><li>Relatório de cada atendimento</li></ul><a href="#proposta" data-precisa="Contrato de manutenção e PMOC">Pedir proposta de manutenção</a></article>
<article><h3>Facilities</h3><p>O ar-condicionado e a manutenção do imóvel no mesmo contrato, com um só fornecedor para chamar.</p>
<ul><li>Elétrica e iluminação</li><li>Hidráulica e bombas</li><li>Pintura, forro e pisos</li><li>Pequenos reparos</li></ul><a href="/facilities-manutencao-predial-sao-paulo/">Ver planos de facilities</a></article>
</div></div></section>
<section style="padding-top:0"><div class="wrap"><h2>Trabalhos da nossa equipe</h2>
<div class="trab">
<figure class="lg"><img src="/fotos/trabalhos/condensadoras-carrier-conjunto.jpg" width="899" height="576" loading="lazy" alt="Conjunto de condensadoras Carrier na área externa"><figcaption>Conjunto de condensadoras Carrier na área externa</figcaption></figure>
<figure><img src="/fotos/trabalhos/condensadoras-carrier-tubulacao.jpg" width="899" height="1024" loading="lazy" alt="Condensadoras com tubulação isolada e quadros elétricos"><figcaption>Condensadoras com tubulação isolada e quadros elétricos</figcaption></figure>
<figure><img src="/fotos/trabalhos/duto-isolado-maquina.jpg" width="606" height="1100" loading="lazy" alt="Duto com isolamento térmico sobre a máquina de ar"><figcaption>Duto com isolamento térmico sobre a máquina de ar</figcaption></figure>
</div>
<p style="margin:26px 0 0"><a href="/nossos-trabalhos/" style="font-weight:600">Ver todos os trabalhos</a></p></div></section>
<section class="cz"><div class="wrap"><h2>Para cada tipo de empresa</h2>
<div class="tp">
<a href="#proposta" data-local="Loja ou rede de lojas"><h3>Lojas e redes</h3><p>Rota de manutenção em todas as unidades, com o mesmo padrão e o histórico de cada endereço.</p></a>
<a href="#proposta" data-local="Escritório ou clínica"><h3>Escritórios e clínicas</h3><p>Conforto para a equipe e para quem visita, com o serviço marcado para não atrapalhar o expediente.</p></a>
<a href="#proposta" data-local="Condomínio"><h3>Condomínios</h3><p>PMOC de salão, academia e portaria, e instalação padronizada nos apartamentos.</p></a>
<a href="#proposta" data-local="Órgão público ou banco"><h3>Órgãos públicos e bancos</h3><p>Instalação e manutenção em prédios de atendimento ao público, com relatório de cada visita.</p></a>
</div></div></section>
<section><div class="wrap"><h2>Como funciona</h2>
<ol class="cf"><li><h3>Visita técnica</h3><p>Conhecemos o local, os aparelhos que já existem e o que a empresa precisa.</p></li>
<li><h3>Proposta</h3><p>Você recebe o escopo, o prazo e o valor por escrito.</p></li>
<li><h3>Execução</h3><p>Fazemos o serviço nos dias e horários combinados com você.</p></li>
<li><h3>Relatório</h3><p>Cada atendimento fica registrado, com o que foi feito e o que vale melhorar.</p></li></ol></div></section>
<section class="pp" id="proposta"><div class="wrap">
<div><h2>Peça a sua proposta</h2><p>Conte o básico sobre a empresa. O pedido abre pronto no seu WhatsApp, e é só tocar em enviar.</p>
<p>Prefere falar direto? Chame no <a target="_blank" rel="noopener" href="https://wa.me/551156144306?text=Ol%C3%A1!%20Quero%20falar%20sobre%20climatiza%C3%A7%C3%A3o%20para%20a%20minha%20empresa.">WhatsApp (11) 5614-4306</a>, de segunda a sexta, das 8h30 às 17h.</p></div>
<form id="fp" novalidate>
<div class="d2"><label>Empresa<input id="p-emp" autocomplete="organization" maxlength="100"></label><label>Seu nome<input id="p-nome" autocomplete="name" maxlength="80"></label></div>
<div class="d2"><label>Tipo de local<select id="p-local"><option value="">Escolha</option><option>Loja ou rede de lojas</option><option>Escritório ou clínica</option><option>Condomínio</option><option>Órgão público ou banco</option><option>Indústria ou galpão</option><option>Outro</option></select></label>
<label>Quantos aparelhos<select id="p-qtd"><option value="">Escolha</option><option>Ainda não tem</option><option>1 a 5</option><option>6 a 20</option><option>21 a 50</option><option>Mais de 50</option><option>Não sei</option></select></label></div>
<fieldset id="p-prec"><legend>O que a empresa precisa</legend><div>
<label><input type="checkbox" value="Projeto e instalação"><span>Projeto e instalação</span></label><label><input type="checkbox" value="Contrato de manutenção e PMOC"><span>Manutenção e PMOC</span></label><label><input type="checkbox" value="Conserto"><span>Conserto</span></label><label><input type="checkbox" value="Facilities"><span>Facilities</span></label></div></fieldset>
<label>Bairro e cidade<input id="p-cid" maxlength="100"></label>
<label>Mais detalhes (opcional)<textarea id="p-obs" rows="3" maxlength="600" placeholder="Área, número de unidades, prazo…"></textarea></label>
<p class="er" id="p-erro" role="alert"></p>
<button class="btn wa">Enviar pelo WhatsApp</button>
<p class="fim" id="p-fim" role="status" hidden>O WhatsApp abriu com o seu pedido. Falta só tocar em enviar. <a id="p-wa" target="_blank" rel="noopener" href="https://wa.me/551156144306">Não abriu? Toque aqui.</a></p>
</form></div></section>
<script>
(() => {
  const $ = (id) => document.getElementById(id), form = $('fp'), erro = $('p-erro')
  // Os botões da página já deixam o pedido meio preenchido
  document.addEventListener('click', (e) => {
    const a = e.target.closest('[data-precisa],[data-local]'); if (!a) return
    if (a.dataset.local) $('p-local').value = a.dataset.local
    if (a.dataset.precisa) form.querySelectorAll('[type=checkbox]').forEach((c) => { if (c.value === a.dataset.precisa) c.checked = true })
  })
  const falta = (campo, texto) => { erro.textContent = texto; campo.setAttribute('aria-invalid', 'true'); campo.focus() }
  form.addEventListener('input', (e) => { e.target.removeAttribute('aria-invalid'); erro.textContent = '' })
  form.addEventListener('submit', (e) => {
    e.preventDefault()
    const v = (id) => $(id).value.trim(), precisa = [...form.querySelectorAll('[type=checkbox]:checked')].map((c) => c.value)
    if (!v('p-emp')) return falta($('p-emp'), 'Escreva o nome da empresa.')
    if (!v('p-nome')) return falta($('p-nome'), 'Escreva o seu nome.')
    if (!precisa.length) return falta(form.querySelector('[type=checkbox]'), 'Marque pelo menos um item do que a empresa precisa.')
    const linhas = [['Empresa', v('p-emp')], ['Contato', v('p-nome')], ['Tipo de local', v('p-local')], ['Aparelhos', v('p-qtd')], ['Precisa de', precisa.join(', ')], ['Local', v('p-cid')], ['Detalhes', v('p-obs')]]
    const msg = 'Olá! Quero uma proposta para a minha empresa.\\n\\n' + linhas.filter(([, t]) => t).map(([n, t]) => `*${n}:* ${t}`).join('\\n')
    $('p-wa').href = 'https://wa.me/551156144306?text=' + encodeURIComponent(msg)
    $('p-fim').hidden = false
    $('p-wa').click() // clique de verdade no link: entra na contagem de rastreio.js e recebe o CEP de busca.js
  })
})()
</script>"""
CSS_EMPRESAS = """html{scroll-behavior:smooth}h2{font-size:clamp(26px,3.2vw,36px);line-height:1.15;letter-spacing:-.025em;text-wrap:balance}h3{font-size:19px;line-height:1.3;margin:0 0 6px}section{padding:72px 0}:focus-visible{outline:3px solid var(--ice);outline-offset:2px}
.he{padding:52px 0 60px}.he .wrap{display:grid;grid-template-columns:1.1fr 1fr;gap:56px;align-items:center}.he h1{font-weight:300;font-size:clamp(36px,5vw,60px);line-height:1.05;letter-spacing:-.035em;margin-bottom:20px;text-wrap:balance}.he h1 b{font-weight:700}
.he .acoes{display:flex;flex-wrap:wrap;gap:12px}.he .btn{padding:15px 26px}.claro{background:#fff;color:var(--ink)}.claro:hover{background:#dcebfa}.vaz{border:1px solid #ffffff66;color:#fff}.vaz:hover{background:#ffffff1a}
.eq{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.eq figure{margin:0;background:#fff;color:var(--ink);border-radius:14px;padding:10px;text-align:center;font-size:14px;font-weight:600}.eq .g{grid-column:1/-1;padding:16px}.eq img{width:100%;height:auto;aspect-ratio:4/3;object-fit:contain}.eq .g img{aspect-ratio:auto;height:240px}
.cli{border-bottom:1px solid var(--line);padding:30px 0 34px}.cli h2{font-size:17px;letter-spacing:0;text-align:center;margin:0 0 20px}.cli ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;justify-content:space-around;align-items:center;gap:22px 36px}.cli img{width:auto;height:auto;max-height:84px;max-width:170px}
.sv{display:grid;grid-template-columns:repeat(3,1fr);gap:40px;margin-top:10px}.sv article{border-top:3px solid var(--brand);padding-top:20px;display:flex;flex-direction:column}.sv p{margin:0;color:var(--muted)}.sv ul{list-style:none;margin:16px 0 20px;padding:0;flex:1}.sv li{padding:9px 0;border-bottom:1px solid var(--line)}.sv a{font-weight:600}
.cz{background:var(--bg)}.tp{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}.tp a{background:#fff;border-radius:16px;padding:24px 26px;text-decoration:none;color:var(--ink);border:1px solid var(--line)}.tp a:hover{border-color:var(--brand)}.tp a:hover h3{color:var(--brand)}.tp p{margin:0;color:var(--muted)}
.cf{list-style:none;counter-reset:n;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:28px}.cf li{counter-increment:n}.cf li:before{content:counter(n);display:block;font-size:44px;font-weight:300;line-height:1;color:var(--brand);margin-bottom:14px}.cf p{margin:0;color:var(--muted)}
.pp{background:var(--navy);color:#fff}.pp .wrap{display:grid;grid-template-columns:1fr 1.35fr;gap:56px;align-items:start}.pp p{color:#c4d6ee;font-size:17px}.pp p a{color:#fff}.pp form{background:#fff;color:var(--ink);border-radius:20px;padding:28px;display:grid;gap:18px}.pp form>*{min-width:0}
.pp label{font-weight:600;font-size:15px}.pp .d2{display:grid;grid-template-columns:1fr 1fr;gap:16px}.pp input:not([type=checkbox]),.pp select,.pp textarea{display:block;width:100%;margin-top:6px;font:inherit;font-weight:400;font-size:16px;color:var(--ink);background:#fff;border:1px solid #8796a8;border-radius:10px;padding:11px 12px;min-height:48px}.pp [aria-invalid]{border-color:#b42318!important}
.pp fieldset{border:0;margin:0;padding:0}.pp legend{font-weight:600;font-size:15px;padding:0;margin-bottom:8px}.pp fieldset div{display:flex;flex-wrap:wrap;gap:8px}.pp fieldset label{position:relative;font-weight:500}.pp fieldset input{position:absolute;inset:0;width:100%;height:100%;margin:0;opacity:0;cursor:pointer}.pp fieldset span{display:block;border:1px solid #8796a8;border-radius:999px;padding:10px 17px}.pp fieldset input:checked+span{background:var(--brand);border-color:var(--brand);color:#fff}.pp fieldset input:focus-visible+span{outline:3px solid var(--ice);outline-offset:2px}
.pp .er{margin:0;color:#b42318;font-size:15px;font-weight:600}.pp .er:empty{display:none}.pp button{border:0;font:inherit;font-weight:600;justify-content:center;padding:15px;cursor:pointer}.pp .fim{margin:0;color:var(--ink);font-size:15px}.pp .fim a{color:var(--brand)}
@media (max-width:900px){.he .wrap,.pp .wrap{grid-template-columns:minmax(0,1fr);gap:32px}.sv{grid-template-columns:1fr;gap:36px}.cf{grid-template-columns:1fr 1fr}}
@media (max-width:600px){section{padding:52px 0}.he{padding:32px 0 40px}.he .btn{flex:1 1 100%;justify-content:center}.eq .g img{height:180px}.cli ul{gap:20px 28px}.cli img{max-height:60px;max-width:120px}.tp{grid-template-columns:1fr}.cf{gap:26px 20px}.pp .d2{grid-template-columns:1fr}.pp form{padding:22px 18px}}
"""
CORPO['novo'] = """<section id="camp-kits" class="camp-kits"><div class="wrap"><h2>Kits com instalação: aparelho novo e instalado</h2><p data-camp-condicoes hidden></p><div class="grid" id="lista-kits"></div>
<p style="margin-top:18px;font-size:14px;color:var(--muted)">Instalação padrão: até 3 m de tubulação, suporte, dreno, mão de obra, vácuo e teste. Metro extra, altura e parte elétrica são orçados antes de qualquer serviço.</p>
<p style="margin-top:18px"><a class="btn line" href="/#kits">Ver todos os kits e tipos</a></p></div></section>
<script>
// Split hi-wall com instalação, do menor para o maior preço (mesma fonte da home: /api/kits)
(async () => {
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
  const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
  const C = window.CAMPANHA?.ativa ? window.CAMPANHA : null
  const d = await fetch('/api/kits').then((r) => { if (!r.ok) throw 0; return r.json() }).catch(() => ({ kits: [] }))
  const l = d.kits.filter((k) => k.tipo === 'hi-wall').sort((a, b) => a.preco_kit - b.preco_kit)
  if (!l.length) { document.getElementById('camp-kits').hidden = true; return }
  document.getElementById('lista-kits').innerHTML = l.map((k) => {
    const nome = `${k.tipo_nome} ${k.marca} ${k.linha} ${Number(k.btu).toLocaleString('pt-BR')} BTUs`
    const c = { sku: k.sku, nome, preco: k.preco_kit, apd: !!k.a_partir_de }
    const msg = C ? C.msg(c) : `Olá! Quero o kit instalado ${k.sku} – ${nome} (${brl(k.preco_kit)}). Meu bairro/CEP: `
    return `<article class="card">${k.foto ? `<img loading="lazy" src="${esc(k.foto)}" alt="${esc(nome)}">` : ''}<div><small>${C ? C.selo : 'Kit instalado'} · ${esc(k.sku)}</small><h3>${esc(nome)}</h3><b>${brl(k.preco_kit)}${C ? '<small> no Pix</small>' : ''}</b><small>aparelho + instalação padrão</small>${C ? `<span class="camp-cartao" style="margin-bottom:10px">${C.cartao(c)}</span>` : ''}<a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/551156144306?text=${encodeURIComponent(msg)}">${C ? C.botao : 'Quero este kit · WhatsApp'}</a><button type="button" class="btn" data-pagar="${esc(k.sku)}" data-nome="${esc(nome)}" style="display:none">Pagar online</button></div></article>`
  }).join('')
})()
</script>"""
CSS_TEXTO = """.texto{max-width:860px}.texto h2{margin-top:34px}.texto ul{padding-left:20px}.texto li{margin:6px 0}.lead{font-size:18px}
.tab{overflow-x:auto}.tab table{border-collapse:collapse;width:100%;font-size:15px}.tab th,.tab td{border-bottom:1px solid var(--line);padding:10px 12px;text-align:left;vertical-align:top}.tab th{background:var(--bg)}
.sim{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:12px;margin:10px 0 18px}.sim label{display:flex;flex-direction:column;gap:4px;font-size:14px;color:var(--muted)}.sim input,.sim select{font:inherit;font-size:15px;padding:9px 10px;border:1px solid var(--line);border-radius:10px;color:var(--ink)}
.simres{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.simres div{background:var(--bg);border-radius:14px;padding:16px}.simres .inv{background:#e7f7ee}.simres small{display:block;color:var(--muted)}.simres b{display:block;font-size:26px}.simres span{font-size:13.5px;color:var(--muted)}
.nota{font-size:13.5px;color:var(--muted)}@media(max-width:700px){.simres{grid-template-columns:1fr}}
.planos{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px;margin:10px 0 8px}.planos>div{border:1px solid var(--line);border-radius:16px;padding:18px 20px;display:flex;flex-direction:column}.planos h3{margin:0 0 6px}.planos p{flex:1;color:var(--muted)}.planos .btn{align-self:flex-start;white-space:normal;text-align:center}.texto ol{padding-left:20px}.texto ol li{margin:6px 0}
"""

# Escolha casa/empresa no topo. A mesma barra está em index.html, orcamento-instalacao/index.html e scripts/kits-paginas.mjs.
def topo(empresa):
    casa, emp = ('', ' class="on" aria-current="true"') if empresa else (' class="on" aria-current="true"', '')
    return f'''<div class="topbar"><div class="wrap"><nav class="publico" aria-label="Para quem é"><a href="/"{casa}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 11 9-8 9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1Z"/></svg>Para sua casa</a><a href="/empresas/"{emp}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 21V4a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v17M15 9h4a1 1 0 0 1 1 1v11M2 21h20M8 7h3M8 11h3M8 15h3"/></svg>Para sua empresa</a></nav><a class="orcl" href="/orcamento-instalacao/">Orçamento de instalação</a><span>Seg a sex, 8h30 às 17h · São Paulo, SP</span></div></div>'''

WA = '551156144306'
# A campanha e o pagamento são dos kits para casa: não entram na página de empresas
SCRIPTS_KITS = '<script src="/campanha.js"></script><script src="/pagamento.js" defer></script>'
def pagina(p):
    url = f'{BASE}/{p["slug"]}/'
    outros = ''.join(f'<a href="/{o["slug"]}/">{html.escape(o["curto"])}</a>' for o in P if o is not p and (p.get('corpo') != 'empresas' or o.get('corpo') in ('trabalhos', 'facilities', 'tipos', 'limpeza', 'instalar')))
    faq = ''.join(f'<details><summary>{html.escape(q)}</summary><p>{html.escape(a)}</p></details>' for q, a in p['faq'])
    bc = json.dumps({"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[
        {"@type":"ListItem","position":1,"name":"Início","item":BASE+"/"},{"@type":"ListItem","position":2,"name":p['curto'],"item":url}]}, ensure_ascii=False)
    msg = f'Olá! Vim pela página "{p["curto"]}" do site da Arthico.'
    estoque = (CALC if p.get('extra') == 'CALC' else CORPO.get(p.get('corpo'), '')) if p['tipo'] is None else f'''<section><div class="wrap"><h2>{html.escape(p["curto"])} à pronta entrega</h2><p id="status">Carregando o estoque…</p><div class="grid" id="lista"></div>
<p class="nota" style="margin-top:18px">Seminovos e usados são vendidos no estado em que se encontram, sem garantia e sem troca. <span id="teste">O estado de cada aparelho aparece no anúncio.</span> <a href="/politica-de-troca-e-devolucao/#seminovos">Política de troca e devolução</a>.</p>
<p style="margin-top:22px"><a class="btn line" href="/seminovos/">Ver todos os seminovos com filtros</a></p></div></section>
<script>
const TIPO = {json.dumps(p["tipo"], ensure_ascii=False)}, W = '{WA}'
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}}[c]))
const brl = (v) => v.toLocaleString('pt-BR', {{ style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }})
;(async () => {{
  let d
  try {{ d = await fetch('/api/estoque').then((r) => {{ if (!r.ok) throw 0; return r.json() }}) }}
  catch {{ const [s, pr] = await Promise.all([fetch('/estoque.json').then((r) => r.json()), fetch('/precos.json').then((r) => r.json()).catch(() => ({{}}))]); d = {{ itens: s.itens.map((e) => ({{ ...e, preco: e.preco || pr[e.codigo]?.preco || null }})) }} }}
  const l = (d.itens || []).filter((e) => e.condicao !== 'novo' && (!TIPO || e.tipo_nome === TIPO))
  document.getElementById('status').textContent = l.length ? `${{l.length}} equipamento(s) disponível(is) agora.` : 'No momento não há unidades deste tipo. Chame no WhatsApp que avisamos quando chegar.'
  const ok = (e) => ['funcionando', 'revisado'].includes(e.estado)
  if (l.length && l.every(ok)) {{
    document.getElementById('status').innerHTML += ' <b>Todos testados e funcionando.</b>'
    document.getElementById('teste').textContent = 'Todos foram ligados e testados, e estão funcionando.'
  }}
  document.getElementById('lista').innerHTML = l.map((e) => `<article class="card">${{e.fotos?.[0] ? `<img loading="lazy" src="${{esc(e.fotos[0])}}" alt="${{esc(e.titulo)}}">` : ''}}<div><small>${{esc(e.codigo)}} · ${{esc(e.marca || '')}}</small><h3>${{esc(e.titulo)}}</h3><b>${{e.preco ? brl(e.preco) : 'Consulte'}}</b>${{ok(e) ? '<small style="color:#14713a;font-weight:600">✓ Testado e funcionando</small>' : ''}}<small>Vendido no estado · sem garantia · sem troca</small><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/${{W}}?text=${{encodeURIComponent(`Olá! Tenho interesse no equipamento ${{e.codigo}} – ${{e.titulo}}. Ainda está disponível?`)}}">Quero este · WhatsApp</a></div></article>`).join('')
}})()
</script>'''
    hero = HERO_EMPRESAS if p.get('corpo') == 'empresas' else f'''<div class="hero"><div class="wrap"><nav class="bc"><a href="/">Início</a> › {html.escape(p["curto"])}</nav><h1>{html.escape(p["h1"])}</h1><p>{html.escape(p["intro"])}</p>
<a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/{WA}?text={html.escape(msg).replace(' ', '%20')}">Falar no WhatsApp</a></div></div>'''
    return f'''<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(p["titulo"])}</title>
<meta name="description" content="{html.escape(p["desc"])}">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website"><meta property="og:locale" content="pt_BR"><meta property="og:site_name" content="Arthico Climatização">
<meta property="og:url" content="{url}"><meta property="og:title" content="{html.escape(p["titulo"])}"><meta property="og:description" content="{html.escape(p["desc"])}">
<meta property="og:image" content="{BASE}/og-image.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32.png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
<script type="application/ld+json">{bc}</script>
<script src="/rastreio.js" defer></script>{SCRIPTS_KITS if p.get("corpo") != "empresas" else ""}<script src="/busca.js" defer></script>
<style>{CSS}{CSS_CALC if p.get('extra') == 'CALC' else ''}{CSS_TEXTO if p.get('corpo') else ''}{CSS_EMPRESAS if p.get('corpo') == 'empresas' else ''}{CSS_TRABALHOS if p.get('corpo') in ('empresas', 'trabalhos') else ''}</style>
</head>
<body>
<!-- Página gerada por scripts/paginas.py: edite o script, não este arquivo. -->
{topo(p.get("corpo") in ("empresas", "facilities"))}
<header><div class="wrap"><a href="/"><img src="/logo.png" alt="Arthico Climatização" width="486" height="132"></a><a class="btn wa" target="_blank" rel="noopener" href="https://wa.me/{WA}?text={html.escape(msg).replace(' ', '%20')}">WhatsApp (11) 5614-4306</a></div></header>
{hero}
{estoque}
<section style="background:var(--bg)"><div class="wrap faq"><h2>Perguntas frequentes</h2>{faq}</div></section>
<section><div class="wrap"><h2>Veja também</h2><div class="links"><a href="/">Página inicial</a><a href="/seminovos/">Seminovos à pronta entrega</a>{outros}</div></div></section>
<footer><div class="wrap"><span>© Arthico Climatização</span><a href="{MAPS}" target="_blank" rel="noopener">Rua Plácido Nunes Vieira, 102 · Jardim Consórcio · São Paulo, SP · CEP 04436-040</a><span>Seg a sex, 8h30 às 17h · WhatsApp (11) 5614-4306</span><small style="flex-basis:100%;font-size:12.5px"><a href="/politica-de-troca-e-devolucao/">Troca, devolução e garantia</a> · Arthico Climatização é uma marca de Globe Construction Company LTDA · CNPJ 54.389.811/0001-55 · Av. Paulista, 1471, conj. 511, sala 02, Bela Vista, São Paulo/SP, CEP 01311-927</small></div></footer>
</body>
</html>
'''
for p in P:
    os.makedirs(os.path.join(root, p['slug']), exist_ok=True)
    open(os.path.join(root, p['slug'], 'index.html'), 'w').write(pagina(p))
urls = [('', '1.0', 'daily'), ('seminovos/', '0.9', 'daily'), ('orcamento-instalacao/', '0.9', 'monthly')] + [(p['slug'] + '/', '0.8', 'daily' if p['tipo'] is not None else 'monthly') for p in P]
urls = [(u, '0.9' if u in ('calculadora-btu/', 'empresas/') else pr, f) for u, pr, f in urls]
sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(
    f'  <url>\n    <loc>{BASE}/{u}</loc>\n    <lastmod>2026-12-23</lastmod>\n    <changefreq>{f}</changefreq>\n    <priority>{pr}</priority>\n  </url>\n' for u, pr, f in urls) + '</urlset>\n'
open(os.path.join(root, 'sitemap.xml'), 'w').write(sm)
links = ' · '.join(f'<a href="/{p["slug"]}/">{html.escape(p["curto"])}</a>' for p in P)
print(links)

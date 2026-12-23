// Prestação de contas. A leitura pública recebe só categorias e totais aprovados.
(() => {
  'use strict';
  if (!window.React || !window.ReactDOM || !window.customElements || customElements.get('emae-contas'))
    return;
  const { createElement: h, Fragment: F, useState, useEffect, useRef } = React;
  const groups = [
    [
      'in',
      'O que entrou',
      'Money received',
      [
        ['petals', 'Recargas de Pétalas', 'Petal purchases'],
        ['support', 'Assinaturas e apoios', 'Memberships and support'],
        ['sponsors', 'Patrocínios e parcerias', 'Sponsorships and partnerships'],
        ['grants', 'Editais e incentivos', 'Grants'],
        ['gifts', 'Doações recebidas', 'Donations received'],
        ['sales', 'Outras vendas', 'Other sales'],
        ['funding', 'Aportes e financiamento', 'Capital contributions and financing'],
        ['other_in', 'Outros recebimentos', 'Other receipts'],
      ],
    ],
    [
      'operation',
      'Manutenção da plataforma',
      'Running costs',
      [
        ['hosting', 'Servidores e banco de dados', 'Hosting and database'],
        ['storage', 'Armazenamento e tráfego', 'Storage and bandwidth'],
        ['domain', 'Domínios e comunicação', 'Domains and communication'],
        ['tools', 'Ferramentas e licenças', 'Software and licenses'],
        ['maintenance', 'Suporte e manutenção', 'Support and maintenance'],
      ],
    ],
    [
      'payments',
      'Pagamentos e encargos',
      'Payments and charges',
      [
        ['team', 'Equipe', 'Team'],
        ['suppliers', 'Serviços de terceiros', 'Contracted services'],
        ['fees', 'Taxas de pagamento', 'Payment fees'],
        ['tax', 'Tributos', 'Taxes'],
        ['refunds', 'Reembolsos e estornos', 'Refunds and reversals'],
        ['other_out', 'Outros pagamentos', 'Other payments'],
      ],
    ],
    [
      'investment',
      'Investimentos',
      'Investments',
      [
        ['development', 'Desenvolvimento e melhorias', 'Development and improvements'],
        ['equipment', 'Equipamentos', 'Equipment'],
        ['outreach', 'Divulgação e educação', 'Outreach and education'],
      ],
    ],
    [
      'photo',
      'Fotógrafos',
      'Photographers',
      [
        ['photos', 'Trabalhos fotográficos', 'Photography services'],
        ['licenses', 'Direitos de uso de imagens', 'Photo licensing'],
      ],
    ],
    [
      'project',
      'Projetos e doações',
      'Projects and donations',
      [
        ['projects', 'Repasses a projetos', 'Project funding'],
        ['conservation', 'Doações para conservação', 'Conservation donations'],
        ['donations', 'Outras doações', 'Other donations'],
      ],
    ],
  ];
  const lines = groups.flatMap((g) => g[3]),
    keys = lines.map((x) => x[0]);
  const sum = (ns) => ns.reduce((a, b) => a + b, 0);
  function compute(totals) {
    const parts = groups.map((g) => sum(g[3].map(([k]) => totals[k] || 0)));
    const income = parts[0],
      spent = sum(parts.slice(1)),
      change = income - spent;
    return { parts, income, spent, change };
  }
  const money = (n, en = false) =>
    n == null
      ? '—'
      : (n / 100).toLocaleString(en ? 'en-US' : 'pt-BR', { style: 'currency', currency: 'BRL' });
  const monthName = (k, en) =>
    new Date(k + '-01T12:00:00Z').toLocaleDateString(en ? 'en-US' : 'pt-BR', {
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC',
    });
  function check(r) {
    if (r?.currency !== 'BRL' || r.version !== 1 || !Array.isArray(r.months)) throw Error();
    const unique = new Set();
    for (const m of r.months) {
      if (
        !/^20\d\d-(0[1-9]|1[012])$/.test(m.month) ||
        unique.has(m.month) ||
        !Number.isFinite(Date.parse(m.updated)) ||
        typeof m.closed !== 'boolean' ||
        !m.totals ||
        Array.isArray(m.totals) ||
        typeof m.totals !== 'object' ||
        ![m.billed, m.net].every((n) => n === null || Number.isSafeInteger(n)) ||
        m.billed < 0 ||
        Object.entries(m.totals).some(([k, n]) => !keys.includes(k) || !Number.isSafeInteger(n) || n < 0)
      )
        throw Error();
      unique.add(m.month);
    }
    return r.months;
  }
  function collect(months) {
    const total = (ns) => {
      const n = sum(ns);
      if (!Number.isSafeInteger(n)) throw Error();
      return n;
    };
    const optional = (k) => (months.some((x) => x[k] == null) ? null : total(months.map((x) => x[k])));
    const totals = Object.fromEntries(keys.map((k) => [k, total(months.map((m) => m.totals[k] || 0))]));
    total(Object.values(totals));
    return { totals, ...compute(totals), billed: optional('billed'), net: optional('net') };
  }
  function download(list, en) {
    const t = (a, b) => (en ? b : a);
    const fmt = (n) => (n == null ? '' : (n / 100).toFixed(2).replace('.', en ? '.' : ','));
    const data = [
      [
        t('Mês', 'Month'),
        t('Situação', 'Status'),
        t('Atualizado', 'Updated'),
        t('Entradas', 'Receipts'),
        t('Saídas', 'Outflow'),
        t('Variação de caixa', 'Net cash flow'),
        t('Faturamento', 'Gross billing'),
        t('Lucro ou prejuízo', 'Profit or loss'),
        ...lines.map((x) => x[en ? 2 : 1]),
      ],
    ];
    for (const m of list) {
      const v = compute(m.totals);
      data.push([
        m.month,
        m.closed ? t('Fechado', 'Closed') : t('Parcial', 'Partial'),
        new Date(m.updated).toISOString(),
        ...[v.income, v.spent, v.change, m.billed, m.net, ...keys.map((k) => m.totals[k] || 0)].map(fmt),
      ]);
    }
    const blob = new Blob(['\uFEFF' + data.map((row) => row.join(';')).join('\r\n')], {
      type: 'text/csv;charset=utf-8',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'Emae-BRL-' + (list.length === 1 ? list[0].month : 'mensal') + '.csv';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  }
  function Leaf() {
    return h(
      'svg',
      {
        width: 39,
        height: 39,
        viewBox: '0 0 40 40',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.6,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': true,
      },
      h('path', {
        d: 'M5 33Q10 30 17 20Q22 13 30 10M14 23Q5 9 35 4Q36 28 17 25M19 18L19 12M23 15L29 15M13 34H34',
      }),
    );
  }
  function Method({ en }) {
    const t = (a, b) => (en ? b : a);
    return h(
      'details',
      { className: 'method' },
      h('summary', null, t('Como lemos essas contas', 'How to read these figures')),
      ...[
        t(
          'O dinheiro entra no mês do recebimento e sai no mês do pagamento, em reais e pelo horário de Brasília. Cada saída aparece uma vez. Taxas e estornos ficam separados.',
          'Amounts are in Brazilian reais. Each receipt and payment is recorded once, in the month it cleared in Brasília time. Fees and refunds have separate lines.',
        ),
        t(
          'A diferença entre entradas e saídas mostra a variação do caixa. O faturamento e o lucro ou prejuízo vêm da apuração contábil do período. Um traço indica que o valor ainda não foi informado.',
          'Receipts minus payments show the change in cash. Gross billing and profit or loss come from the accounting records. A dash means that the figure is unavailable.',
        ),
        t(
          'Contamos apenas repasses feitos. Apresentar um projeto ou dar crédito a uma fotografia não significa que houve pagamento. Moedas e Pétalas ganhas no jogo ficam fora destas contas.',
          'Only completed transfers count. Featuring a project or crediting a photographer does not imply payment. In-game rewards are excluded.',
        ),
        t(
          'A equipe confere os valores antes da publicação. Um mês parcial pode mudar. O acumulado considera só os meses publicados e só soma resultados disponíveis em todos eles. Os dados são agrupados para preservar a privacidade.',
          'The team reviews each report. Partial months may change. The total covers published months and only adds results available for every included month. Data is grouped to protect privacy.',
        ),
      ].map((s, i) => h('p', { key: i }, s)),
    );
  }
  function Empty({ en, activate }) {
    const t = (a, b) => (en ? b : a);
    return h(
      'div',
      { className: activate ? 'invitation' : 'unreleased' },
      activate
        ? h(
            'button',
            { className: 'export', onClick: activate },
            t('Ver prestação de contas', 'View financial reports'),
          )
        : h(
            'div',
            { className: 'notice' },
            h(Leaf),
            h(
              'div',
              null,
              h('h3', null, t('Antes do primeiro balanço', 'Before the first report')),
              h(
                'p',
                null,
                t(
                  'Ainda não há um mês publicado. Assim que a equipe conferir as primeiras contas, você poderá consultar os valores e baixar o relatório.',
                  'No monthly report has been published yet. Once the first figures have been checked, you can explore them and download the report.',
                ),
              ),
            ),
          ),
      h(
        'div',
        { className: 'guide' },
        ...[
          [
            t('Origens', 'Sources'),
            t(
              'Vendas, apoios, doações recebidas e outras entradas.',
              'Sales, support, incoming donations and other receipts.',
            ),
          ],
          [
            t('Custos e resultado', 'Costs and results'),
            t(
              'Manutenção do jogo, pagamentos, investimentos, faturamento e lucro ou prejuízo.',
              'Running costs, payments, investments, gross billing and profit or loss.',
            ),
          ],
          [
            t('Fotografia e conservação', 'Photography and conservation'),
            t(
              'Pagamentos a fotógrafos, repasses a projetos e doações realizadas.',
              'Payments to photographers, project funding and donations made.',
            ),
          ],
        ].map(([name, desc]) => h('div', { key: name }, h('strong', null, name), h('p', null, desc))),
      ),
    );
  }
  function Statement({ list, en }) {
    const [period, choose] = useState(list[0].month),
      t = (a, b) => (en ? b : a),
      fmt = (n) => money(n, en),
      idx = en ? 2 : 1;
    const shown = period === 'all' ? list : list.filter((x) => x.month === period);
    const v = collect(shown),
      stamp = new Date(Math.max(...shown.map((m) => Date.parse(m.updated))));
    const stat = (title, value) => h('div', { key: title }, h('span', null, title), h('b', null, fmt(value)));
    function group(g, i) {
      const [id, , , items] = g;
      return h(
        'details',
        { key: id, className: 'group', open: i === 0 },
        h(
          'summary',
          null,
          h('span', null, i > 0 && h('i', { className: 'dot c' + i }), g[idx]),
          h('b', null, fmt(v.parts[i])),
        ),
        h(
          'dl',
          null,
          ...items.map((l) =>
            h('div', { key: l[0] }, h('dt', null, l[idx]), h('dd', null, fmt(v.totals[l[0]]))),
          ),
        ),
      );
    }
    return h(
      F,
      null,
      h(
        'div',
        { className: 'controls' },
        h(
          'select',
          {
            value: period,
            onChange: (e) => choose(e.target.value),
            'aria-label': t('Período publicado', 'Published period'),
          },
          ...list.map((m) => h('option', { key: m.month, value: m.month }, monthName(m.month, en))),
          list.length > 1 && h('option', { value: 'all' }, t('Acumulado', 'All months')),
        ),
        h(
          'button',
          { className: 'export', onClick: () => download(shown, en) },
          t('Baixar CSV', 'Download CSV'),
        ),
      ),
      h(
        'p',
        { className: 'date' },
        shown.some((m) => !m.closed) ? t('Dados parciais', 'Partial data') : t('Contas fechadas', 'Closed'),
        ' · ',
        period === 'all' ? shown.length + t(' meses · ', ' months · ') : '',
        t('Atualização em ', 'Updated '),
        stamp.toLocaleDateString(en ? 'en-US' : 'pt-BR', { timeZone: 'America/Sao_Paulo' }),
      ),
      h(
        'div',
        { className: 'cash' },
        stat(t('Entradas', 'Received'), v.income),
        stat(t('Saídas', 'Paid'), v.spent),
        stat(t('Variação de caixa', 'Net cash flow'), v.change),
      ),
      h(
        'div',
        { className: 'result' },
        stat(t('Faturamento', 'Gross billing'), v.billed),
        stat(
          v.net == null
            ? t('Lucro ou prejuízo', 'Profit or loss')
            : v.net < 0
              ? t('Prejuízo', 'Loss')
              : t('Lucro líquido', 'Net profit'),
          v.net,
        ),
      ),
      (v.billed == null || v.net == null) &&
        h(
          'p',
          { className: 'date' },
          t(
            '— Apuração contábil ainda não informada para todo o período.',
            '— Accounting figures are not yet available for the entire period.',
          ),
        ),
      h(
        'div',
        { className: 'ledger', key: period },
        h('div', null, h('h3', null, t('De onde veio', 'Where it came from')), group(groups[0], 0)),
        h(
          'div',
          null,
          h('h3', null, t('Para onde foi', 'Where it went')),
          v.spent > 0 &&
            h(
              'div',
              { className: 'bar', 'aria-hidden': true },
              ...v.parts
                .slice(1)
                .map((n, i) =>
                  h('i', { key: i, className: 'c' + (i + 1), style: { width: (n / v.spent) * 100 + '%' } }),
                ),
            ),
          ...groups.slice(1).map((g, i) => group(g, i + 1)),
        ),
      ),
    );
  }
  function Report({ en, modal, close, requested, activate }) {
    const [months, set] = useState(null),
      [round, retry] = useState(0);
    const t = (a, b) => (en ? b : a);
    useEffect(() => {
      if (!requested) return;
      let active = true;
      const ctrl = new AbortController();
      const timeout = setTimeout(() => {
        ctrl.abort();
        if (active) set(false);
      }, 12000);
      (async () => {
        try {
          let q = db.rpc('app_public_accounts');
          if (q.abortSignal) q = q.abortSignal(ctrl.signal);
          const { data, error } = await q;
          if (error) throw Error();
          const list = check(data);
          collect(list);
          if (active && !ctrl.signal.aborted) set(list);
        } catch {
          if (active) set(false);
        } finally {
          clearTimeout(timeout);
        }
      })();
      return () => {
        active = false;
        clearTimeout(timeout);
        ctrl.abort();
      };
    }, [round, requested]);
    return h(
      'article',
      null,
      modal && h('button', { className: 'close', onClick: close, 'aria-label': t('Fechar', 'Close') }, '×'),
      h('div', { className: 'eyebrow' }, t('Transparência', 'Transparency')),
      h('h2', null, t("As contas do Ema'ẽ", "Ema'ẽ finances")),
      h(
        'p',
        { className: 'lead' },
        t(
          'Quanto custa manter o jogo no ar? Quanto chega a quem fotografa e a quem protege a nossa fauna? Acompanhe mês a mês.',
          'What does it cost to keep the game running? How much goes to photographers and wildlife conservation? Follow the figures month by month.',
        ),
      ),
      !requested
        ? h(Empty, { en, activate })
        : months === null
          ? h('p', { role: 'status' }, t('Consultando os relatórios…', 'Loading reports…'))
          : months === false
            ? h(
                'div',
                { role: 'alert' },
                t('Não foi possível consultar as contas. ', 'Reports are unavailable. '),
                h(
                  'button',
                  {
                    className: 'export',
                    onClick: () => {
                      set(null);
                      retry(round + 1);
                    },
                  },
                  t('Tentar novamente', 'Try again'),
                ),
              )
            : months.length
              ? h(Statement, { list: months, en })
              : h(Empty, { en }),
      h(Method, { en }),
      modal && h('button', { className: 'back', onClick: close }, t('Voltar ao jogo', 'Back to game')),
    );
  }
  class Accounts extends HTMLElement {
    connectedCallback() {
      const shadow = this.shadowRoot || this.attachShadow({ mode: 'open' }),
        en = this.lang === 'en',
        modal = this.hasAttribute('modal');
      const css = document.createElement('link'),
        box = document.createElement(modal ? 'dialog' : 'div');
      css.rel = 'stylesheet';
      css.href = 'emae/contas.css?v=1';
      shadow.replaceChildren(css, box);
      const mount = (requested) => {
        if (!this.isConnected) return;
        this.root ||= ReactDOM.createRoot(box);
        this.root.render(
          h(Report, { en, modal, requested, activate: () => this.reveal(), close: () => box.close() }),
        );
      };
      this.reveal = () => mount(true);
      if (modal) {
        box.setAttribute('aria-label', en ? 'Transparency' : 'Transparência');
        box.addEventListener('close', () => this.remove(), { once: true });
        box.addEventListener('click', (e) => {
          if (e.target === box) box.close();
        });
        box.addEventListener('keydown', (e) => e.stopPropagation());
        box.showModal();
      }
      mount(modal);
    }
    disconnectedCallback() {
      this.reveal = null;
      const root = this.root;
      this.root = null;
      if (root) queueMicrotask(() => root.unmount());
    }
  }
  customElements.define('emae-contas', Accounts);
  window.EmaeAccounts = Object.freeze({
    groups,
    money,
    compute,
    open(en) {
      if (document.querySelector('emae-contas[modal]')) return;
      const el = document.createElement('emae-contas');
      el.toggleAttribute('data-dark', document.documentElement.dataset.theme === 'dark');
      el.lang = en ? 'en' : 'pt-BR';
      el.setAttribute('modal', '');
      document.body.append(el);
    },
  });
})();

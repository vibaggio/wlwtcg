// Carregado na seção de administração. A autorização é conferida em cada operação no banco.
const { createElement: h, useState, useRef, useEffect, Fragment: F } = React;
const { groups, compute, money } = window.EmaeAccounts;
const catalog = Object.fromEntries(groups.flatMap((g) => g[3].map(([k, v]) => [k, v])));
const header = 'data;categoria;valor_brl;referencia';
const today = () => {
  const f = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const d = Object.fromEntries(f.formatToParts().map((x) => [x.type, x.value]));
  return [d.year, d.month, d.day].join('-');
};
const field = (label, control) => h('label', null, h('span', null, label), control);
const btn = (text, fn, options = {}) => h('button', { type: 'button', onClick: fn, ...options }, text);
function cents(text, negative = false) {
  const s = text.trim();
  if (!s) return null;
  if (!/^-?\d{1,12}([.,]\d{1,2})?$/.test(s) || (!negative && s.startsWith('-'))) throw Error('amount');
  const [a, b = ''] = s.replace('-', '').split(/[.,]/);
  return (s.startsWith('-') ? -1 : 1) * (Number(a) * 100 + Number(b.padEnd(2, '0')));
}
function parseRow(day, category, value, ref, m) {
  const n = cents(value);
  if (
    !n ||
    n > 999999999999 ||
    !day.startsWith(m + '-') ||
    !/^\d{4}-\d\d-\d\d$/.test(day) ||
    !Number.isFinite(Date.parse(day)) ||
    new Date(day).toISOString().slice(0, 10) !== day ||
    day > today() ||
    !Object.hasOwn(catalog, category) ||
    !/^[a-zA-Z0-9_-]{4,80}$/.test(ref)
  )
    throw Error('bad_entry');
  return { day, category, cents: n, ref };
}
function parseBatch(raw, m) {
  const [first, ...rows] = raw.trim().split(/\r?\n/);
  if (first !== header || !rows.length || rows.length > 500) throw Error('bad_batch');
  const ids = new Set();
  return rows.map((row, i) => {
    const arr = row.split(';').map((s) => s.trim());
    if (arr.length !== 4 || ids.has(arr[3])) throw Error('bad_batch');
    ids.add(arr[3]);
    try {
      return parseRow(...arr, m);
    } catch {
      throw Error('Linha ' + (i + 2) + ' inválida. Confira data, categoria, valor e referência.');
    }
  });
}
function Summary({ totals }) {
  const v = compute(totals);
  return h(
    'div',
    { className: 'ac-breakdown' },
    ...groups.map((g, i) =>
      h('div', { key: g[0] }, h('span', null, g[1]), h('strong', null, money(v.parts[i]))),
    ),
    h('div', null, h('span', null, 'Total de saídas'), h('strong', null, money(v.spent))),
    h('div', null, h('span', null, 'Variação de caixa'), h('strong', null, money(v.change))),
  );
}
function template() {
  const blob = new Blob(['\uFEFF' + header + '\r\n'], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'Emae-modelo.csv';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}
function Batch({ m, send }) {
  const [input, set] = useState(''),
    [msg, say] = useState(''),
    [preview, show] = useState(null);
  const load = async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try {
      if (f.size > 100000) throw Error();
      set(await f.text());
      say('');
      show(null);
    } catch {
      say('Use um CSV de até 100 KB.');
    }
  };
  function validate() {
    try {
      const rows = parseBatch(input, m),
        totals = {};
      for (const r of rows) totals[r.category] = (totals[r.category] || 0) + r.cents;
      show({ rows, totals });
      say('');
    } catch (e) {
      say(
        e.message.startsWith('Linha ')
          ? e.message
          : 'Confira o cabeçalho, os quatro campos, as referências únicas e o limite de 500 linhas.',
      );
    }
  }
  return h(
    'details',
    { className: 'ac-box' },
    h('summary', null, 'Importar CSV do mês'),
    h(
      'p',
      null,
      'Use o modelo abaixo em UTF-8, com data AAAA-MM-DD e valor positivo em reais sem separador de milhar. A categoria define a direção. Use uma referência estável por movimentação. Não envie identificadores pessoais.',
    ),
    h('code', null, header),
    h('div', null, btn('Baixar modelo CSV', template)),
    h(
      'details',
      null,
      h('summary', null, 'Códigos das categorias'),
      ...Object.entries(catalog).map(([k, v]) => h('div', { key: k }, h('code', null, k), ' · ', v)),
    ),
    h('input', { type: 'file', accept: '.csv,text/csv', 'aria-label': 'Abrir CSV', onChange: load }),
    h('textarea', {
      value: input,
      onChange: (e) => {
        set(e.target.value);
        show(null);
        say('');
      },
      placeholder: header,
      rows: 4,
      maxLength: 100000,
      'aria-label': 'Dados do CSV',
    }),
    btn('Conferir arquivo', validate),
    msg && h('p', { role: 'alert' }, msg),
    preview &&
      h(
        F,
        null,
        h(
          'p',
          null,
          preview.rows.length +
            ' registros no arquivo. Referências já importadas e idênticas serão ignoradas.',
        ),
        h(Summary, { totals: preview.totals }),
        btn('Importar no rascunho', () => send('add', { rows: preview.rows })),
      ),
  );
}
function Editor({ d, send }) {
  const m = d.month;
  const [message, say] = useState(''),
    [confirm, set] = useState(false),
    [zero, mark] = useState(false);
  const [inputs, update] = useState({
    billed: d.version !== d.released || d.billed == null ? '' : (d.billed / 100).toFixed(2).replace('.', ','),
    net: d.version !== d.released || d.net == null ? '' : (d.net / 100).toFixed(2).replace('.', ','),
  });
  const [prepared, review] = useState(null);
  const [limit, more] = useState(20);
  const token = useRef(crypto.randomUUID());
  function add(e) {
    e.preventDefault();
    const { day, category, value, ref } = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const row = parseRow(day, category, value, ref.trim() || token.current, m);
      say('');
      send('add', { rows: [row] });
    } catch {
      say(
        'Informe data do mês, valor positivo sem milhar e referência de 4 a 80 letras, números, hífens ou sublinhados.',
      );
    }
  }
  function prepare() {
    try {
      review({ billed: cents(inputs.billed), net: cents(inputs.net, true) });
      set(false);
      mark(false);
      say('');
    } catch {
      say('Use valores em reais sem separador de milhar e até duas casas decimais.');
    }
  }
  function cell(key, title) {
    return field(
      title,
      h('input', {
        type: 'text',
        name: key,
        value: inputs[key],
        placeholder: 'Não informado',
        onChange: (e) => {
          review(null);
          update({ ...inputs, [key]: e.target.value });
        },
      }),
    );
  }
  const closed = m < d.today.slice(0, 7);
  return h(
    F,
    null,
    h(
      'div',
      { className: 'ac-box' },
      h(
        'h3',
        null,
        d.version === d.released
          ? d.closed
            ? 'Fechamento publicado'
            : 'Parcial publicada'
          : 'Rascunho do mês',
      ),
      d.released && !d.closed && closed
        ? h('p', null, 'Este mês já terminou. Confira a parcial antes de publicar o fechamento.')
        : null,
      h(
        'p',
        null,
        d.published
          ? 'Última publicação em ' +
              new Date(d.published).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }) +
              ' · Brasília.'
          : 'Este mês ainda não foi publicado.',
      ),
      h(Summary, { totals: d.totals }),
    ),
    h(
      'form',
      { className: 'ac-box', onSubmit: add },
      h('h3', null, 'Registrar uma movimentação'),
      h(
        'p',
        null,
        'Registre só o que foi recebido ou pago. Escolha uma única categoria. Se uma integração já enviou o registro, não o inclua de novo.',
      ),
      h(
        'div',
        { className: 'ac-fields' },
        field(
          'Data',
          h('input', {
            name: 'day',
            type: 'date',
            required: true,
            min: m + '-01',
            max: closed
              ? new Date(Date.UTC(+m.slice(0, 4), +m.slice(5), 0)).toISOString().slice(0, 10)
              : d.today,
            defaultValue: closed ? m + '-01' : d.today,
          }),
        ),
        field(
          'Categoria',
          h(
            'select',
            { name: 'category', required: true, defaultValue: '' },
            h('option', { value: '', disabled: true }, 'Escolher…'),
            ...groups.map((g) =>
              h(
                'optgroup',
                { key: g[0], label: g[1] },
                ...g[3].map(([k, v]) => h('option', { key: k, value: k }, v)),
              ),
            ),
          ),
        ),
        field(
          'Valor em reais',
          h('input', { name: 'value', inputMode: 'decimal', placeholder: '0,00', required: true }),
        ),
        field(
          'Referência privada',
          h('input', { name: 'ref', placeholder: 'Gerar código', maxLength: 80, autoComplete: 'off' }),
        ),
      ),
      h('p', null, 'Use somente um código de controle, sem nome, e-mail ou documento.'),
      h('button', { type: 'submit' }, 'Salvar no rascunho'),
      message && h('p', { role: 'alert' }, message),
    ),
    h(Batch, { m, send }),
    h(
      'details',
      { className: 'ac-box' },
      h('summary', null, 'Lançamentos privados · ' + d.rows.length),
      ...d.rows.slice(0, limit).map((r) =>
        h(
          'div',
          { className: 'ac-row', key: r.id },
          h(
            'div',
            null,
            h('strong', null, catalog[r.category] + ' · ' + money(r.cents)),
            h(
              'p',
              null,
              r.day.split('-').reverse().join('/') +
                ' · ' +
                (r.source === 'feed' ? 'Integração' : 'Painel') +
                ' · ' +
                r.ref,
            ),
          ),
          btn('Anular', () => {
            if (
              window.confirm(
                'Anular este registro no rascunho? A publicação atual fica preservada até nova conferência.',
              )
            )
              send('void', { id: r.id });
          }),
        ),
      ),
      limit < d.rows.length && btn('Ver mais', () => more(limit + 20)),
    ),
    h(
      'div',
      { className: 'ac-box' },
      h('h3', null, closed ? 'Fechamento do mês' : 'Publicação parcial'),
      h(
        'p',
        null,
        'Preencha conforme a apuração contábil. Deixe em branco se o valor ainda não foi apurado. Para prejuízo, use sinal negativo.',
      ),
      h(
        'div',
        { className: 'ac-fields' },
        cell('billed', 'Faturamento em reais'),
        cell('net', 'Lucro ou prejuízo em reais'),
      ),
      !prepared && btn('Revisar publicação', prepare),
      message && h('p', { role: 'alert' }, message),
      prepared &&
        h(
          F,
          null,
          h('h3', null, 'Resumo público · ' + m),
          h(Summary, { totals: d.totals }),
          ...Object.entries(d.totals).map(([k, v]) =>
            h(
              'div',
              { key: k, className: 'ac-row' },
              h('span', null, catalog[k]),
              h('strong', null, money(v)),
            ),
          ),
          h(
            'p',
            null,
            'Faturamento · ' + money(prepared.billed) + '   /   Resultado · ' + money(prepared.net),
          ),
          h(
            'p',
            null,
            'Os totais por categoria ficam disponíveis na página inicial, no jogo e no CSV. Os códigos de controle ficam privados.',
          ),
          !d.rows.length &&
            h(
              'label',
              { className: 'ac-check' },
              h('input', { type: 'checkbox', checked: zero, onChange: (e) => mark(e.target.checked) }),
              'Confirmo que não houve movimentação no período.',
            ),
          h(
            'label',
            { className: 'ac-check' },
            h('input', { type: 'checkbox', checked: confirm, onChange: (e) => set(e.target.checked) }),
            'Conferi todas as fontes e autorizo a publicação destas contas.',
          ),
          btn(
            closed ? 'Publicar fechamento' : 'Publicar parcial',
            () => send('publish', { ...prepared, totals: d.totals, confirmed: confirm, zero }),
            { disabled: !confirm || (!d.rows.length && !zero) },
          ),
        ),
    ),
  );
}
export default function Desk({ client, deny }) {
  const [m, month] = useState(today().slice(0, 7)),
    [d, set] = useState(null),
    [busy, wait] = useState(false),
    [status, say] = useState(''),
    [serial, bump] = useState(0);
  const active = useRef(false),
    lock = useRef(false);
  async function send(action = 'read', payload = {}) {
    if (lock.current || !m || (action !== 'read' && m !== d?.month)) return;
    lock.current = true;
    wait(true);
    say('');
    try {
      const { data, error } = await client.rpc('app_accounts_manage', {
        p_month: m,
        p_action: action,
        p_data: { ...payload, version: d?.version || 0 },
      });
      if (!active.current) return;
      if (error?.code === '42501' || error?.code === 'PGRST301') {
        set(null);
        deny();
        return;
      }
      if (error || data?.month !== m || !Array.isArray(data?.rows)) throw error || Error();
      set(data);
      bump((n) => n + 1);
      say(
        action === 'add'
          ? data.added + ' novo(s) lançamento(s). As referências idênticas foram ignoradas.'
          : action === 'publish'
            ? 'Contas publicadas.'
            : action === 'void'
              ? 'Lançamento anulado no rascunho.'
              : '',
      );
    } catch (e) {
      if (active.current)
        say(
          e.message === 'stale'
            ? 'O mês foi alterado. Atualize e confira os valores novamente.'
            : e.message === 'reference_conflict'
              ? 'Esta referência já foi usada com outros dados ou foi anulada.'
              : 'Não foi possível confirmar a operação. Atualize o mês e confira os lançamentos antes de repetir.',
        );
    } finally {
      lock.current = false;
      if (active.current) wait(false);
    }
  }
  useEffect(() => {
    active.current = true;
    set(null);
    send();
    return () => {
      active.current = false;
    };
  }, [m]);
  return h(
    'div',
    { className: 'accounts-desk' },
    h('link', { rel: 'stylesheet', href: 'emae/contas-admin.css?v=1' }),
    h(
      'fieldset',
      { disabled: busy },
      h(
        'div',
        { className: 'ac-row' },
        field(
          'Mês de referência',
          h('input', {
            type: 'month',
            value: m,
            min: '2000-01',
            max: today().slice(0, 7),
            onChange: (e) => {
              if (e.target.value) month(e.target.value);
            },
          }),
        ),
        btn('Atualizar mês', () => send()),
      ),
      d?.drafts?.length > 0 &&
        h(
          'div',
          { className: 'ac-todo' },
          'Para revisar ',
          ...d.drafts.map((k) => btn(k, () => month(k), { key: k, disabled: m === k })),
        ),
      h('p', { role: 'status' }, busy ? 'Conferindo os lançamentos…' : status),
      d?.month === m && h(Editor, { d, send, key: m + '-' + serial }),
    ),
  );
}

/* Interface de entrada. Sessão, pedidos e confirmação continuam em Auth e AuthCallback. */
(() => {
  'use strict';
  if (!window.React) return;
  const h = React.createElement;
  const paths = {
    back: 'M20 12H4m7-7-7 7 7 7',
    next: 'M4 12h16m-7-7 7 7-7 7',
    mail: 'M4 4.5h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-11a2 2 0 0 1 2-2ZM2.5 6l9.5 7 9.5-7',
    lock: 'M6 10h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2ZM7 10V7a5 5 0 0 1 10 0v3m-5 5v2',
    user: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-1a7 6 0 0 1 7-6h2a7 6 0 0 1 7 6v1',
    moon: 'M20.7 14.6A9 9 0 0 1 9.5 3.3a8.8 8.8 0 1 0 11.2 11.3Z',
    sun: 'M16.6 12a4.6 4.6 0 1 1-9.2 0 4.6 4.6 0 0 1 9.2 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5',
    eye: 'M1.5 12S5 4.8 12 4.8 22.5 12 22.5 12 19 19.2 12 19.2 1.5 12 1.5 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
    hide: 'M3 3l18 18M9 5.3a10 10 0 0 1 3-.5c7 0 10.5 7.2 10.5 7.2s-1 2-3 3.9M6 6.5C3.1 8.7 1.5 12 1.5 12S5 19.2 12 19.2c2.4 0 4.4-.8 6-1.8M10 10a3 3 0 0 0 4 4',
    camera: 'M2 8q0-2 2-2h3l2-3h6l2 3h3q2 0 2 2v10q0 2-2 2H4q-2 0-2-2ZM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
    close: 'M5 5l14 14M5 19 19 5',
    book: 'M12 6C8 3 5 3 2 4v15c3-1 6-1 10 2 4-3 7-3 10-2V4c-3-1-6-1-10 2Zm0 0v15'
  };
  function icon(name) {
    return h('svg',{'aria-hidden':true,viewBox:'0 0 24 24',width:22,height:22,
      stroke:'currentColor',strokeWidth:1.75,strokeLinecap:'round',strokeLinejoin:'round',fill:'none'},
      h('path',{d:paths[name]}));
  }
  function link(text,action,props={}) {
    return h('a',{href:'#',...props,onClick:event=>{event.preventDefault();action()}},text);
  }
  function Header({lang,setLang,onBack}) {
    const en = lang === 'en';
    const [dark,setDark] = React.useState(()=>document.documentElement.dataset.theme === 'dark');
    function toggle() {
      const theme = dark?'light':'dark';
      document.documentElement.dataset.theme = theme;
      setDark(!dark);
      try { localStorage.setItem('wildlens.theme',theme) } catch {}
    }
    const name = h('span',{className:'ea-word'},h('img',{src:'emae/semente.svg',alt:''}),"Ema'ẽ");
    const hint = dark?(en?'Use light mode':'Ativar modo claro'):(en?'Use dark mode':'Ativar modo escuro');
    return h('header',null,
      onBack ? link(name,onBack,{'aria-label':en?"Ema'ẽ, home":"Ema'ẽ, início",className:'ea-home'}) : name,
      h('div',{className:'ea-tools'},
        h('div',{className:'ea-langs',role:'group','aria-label':en?'Language':'Idioma'},
          ['pt','en'].map(code=>h('button',{key:code,type:'button',lang:code==='pt'?'pt-BR':'en',
            'aria-label':code==='pt'?'Português':'English','aria-pressed':lang===code,onClick:()=>setLang(code)},code.toUpperCase()))),
        h('button',{type:'button',className:'ea-circle','aria-label':hint,title:hint,onClick:toggle},icon(dark?'sun':'moon')),
        onBack && link(h(React.Fragment,null,icon('back'),h('span',null,en?'Back':'Voltar')),onBack,
          {className:'ea-back','aria-label':en?'Back':'Voltar'})));
  }
  function Portrait({photo,lang}) {
    const [failed,setFailed] = React.useState(false);
    const name = lang==='en'?photo.english:photo.common_name;
    const credit = '© '+photo.photographer;
    const source = photo.photographer==='Felipe Peters'
      ? h('a',{href:'https://www.instagram.com/peters.felipe/',rel:'noopener noreferrer',target:'_blank'},credit)
      : credit;
    return h('figure',{className:'ea-photo'+(failed?' ea-no-photo':'')},
      !failed && h('img',{className:'ea-wildlife',src:photo.preview,alt:'',onError:()=>setFailed(true)}),
      h('img',{className:'ea-branch',src:'emae/ramo.svg',alt:''}),
      !failed && h('figcaption',null,h('span',null,name),
        h('small',null,icon('camera'),source)));
  }
  function Layout({lang,setLang,mode,onBack,photos,children}) {
    const photo = photos[mode==='signup'?2:1];
    return h('div',{id:'emae-acesso',className:'auth',lang:lang==='en'?'en':'pt-BR','data-screen':mode},
      h('div',{className:'ea-page'},
        h(Header,{lang,setLang,onBack}),
        h('main',null,
          h(Portrait,{key:photo.preview,photo,lang}),
          h('section',{className:'ea-panel'},children))));
  }
  function Field({id,label,value,change,kind,autoComplete,placeholder,aside,en}) {
    const [visible,setVisible] = React.useState(false);
    const secret = kind==='password';
    const action = visible?(en?'Hide':'Ocultar'):(en?'Show':'Mostrar');
    const target = id==='repeat'?(en?'password confirmation':'confirmação de senha'):(en?'password':'senha');
    const field = 'ea-'+id;
    return h('div',{className:'ea-field'},
      h('div',{className:'ea-label'},h('label',{htmlFor:field},label),aside),
      h('div',{className:'ea-control'},
        icon(secret?'lock':kind==='email'?'mail':'user'),
        h('input',{id:field,name:id,type:secret&&visible?'text':kind,value,onChange:e=>change(e.target.value),
          autoComplete,autoCapitalize:'none',spellCheck:false,required:true,placeholder}),
        secret && h('button',{type:'button',className:'ea-eye','aria-label':action+' '+target,
          'aria-controls':field,'aria-pressed':visible,onClick:()=>setVisible(!visible)},icon(visible?'hide':'eye'))));
  }
  function Terms({lang,LegalContent}) {
    const ref = React.useRef(null);
    const en = lang==='en';
    const title = en?'Terms of Use and Privacy Policy':'Termos de Uso e Política de Privacidade';
    return h(React.Fragment,null,
      h('button',{type:'button',className:'ea-terms','aria-haspopup':'dialog',onClick:()=>{
        const dialog=ref.current;
        dialog.showModal();
        dialog.querySelector('.ea-document').scrollTop=0;
      }},icon('book'),title),
      h('dialog',{ref,'aria-labelledby':'ea-terms-title'},
        h('div',{className:'ea-dialog-head'},
          h('h2',{id:'ea-terms-title'},title),
          h('button',{type:'button',className:'ea-circle','aria-label':en?'Close':'Fechar',onClick:()=>ref.current.close()},icon('close'))),
        h('div',{className:'ea-document',role:'region','aria-labelledby':'ea-terms-title',tabIndex:0},h(LegalContent,{lang}))));
  }
  function Access(props) {
    const {lang,mode,changeMode,busy,error,message,submit,LegalContent} = props;
    const en = lang==='en', signup = mode==='signup', forgot = mode==='forgot';
    const t = (pt,eng)=>en?eng:pt;
    const done = !!message && (signup||forgot);
    const heading = React.useRef(null);
    React.useLayoutEffect(()=>{
      window.scrollTo(0,0);
      heading.current.focus({preventScroll:true});
    },[mode,done]);
    const review=signup&&document.documentElement.dataset.alfa==='aberto';
    const title = review?t('Antes de participar','Before you join'):forgot?t('Redefinir senha','Reset password'):signup?t('Crie sua conta','Create your account'):t("Entrar no Ema'ẽ","Sign in to Ema'ẽ");
    const button = forgot?t('Enviar link de redefinição','Send reset link'):signup?t('Criar conta','Create account'):t('Entrar','Sign in');
    const switchTo = (next,label)=>link(label,()=>{if(!busy)changeMode(next)},{'aria-disabled':busy});
    const layout = {lang,mode,setLang:props.setLang,onBack:props.onBack,photos:props.photos};
    if (done) {
      const help = forgot
        ? t('Se houver uma conta com esse e-mail, você receberá um link para criar uma nova senha.',
            'If an account uses this email, you will receive a link to set a new password.')
        : t('Para entrar pela primeira vez, abra o link de confirmação no seu e-mail. Se a mensagem não chegar, confira a pasta de spam.',
            'Open the link in your confirmation email before signing in for the first time. If you can’t find it, check your spam folder.');
      return h(Layout,layout,
        h('h1',{ref:heading,tabIndex:-1,'aria-describedby':'ea-inbox-help'},t('Confira seu e-mail','Check your email')),
        h('p',{id:'ea-inbox-help',className:'ea-intro',role:'status'},help),
        link(h(React.Fragment,null,t('Voltar ao login','Back to sign in'),icon('next')),()=>changeMode('login'),{className:'ea-submit'}),
        h('p',{className:'ea-switch'},link(t('Usar outro e-mail','Use another email'),()=>{
          props.setEmail('');
          changeMode(mode);
        })));
    }
    return h(Layout,layout,
      h('h1',{ref:heading,tabIndex:-1},title),
      h('p',{className:'ea-intro'},
        forgot?t('Informe o e-mail da sua conta para receber um link e criar uma nova senha.','Enter your account email to receive a link to set a new password.'):
        signup?h(React.Fragment,null,t('Já tem conta? ','Already have an account? '),switchTo('login',t('Entrar','Sign in'))):
          h(React.Fragment,null,t('Ainda não tem conta? ','New here? '),switchTo('signup',t('Cadastre-se','Create an account')))),
      !forgot&&document.documentElement.dataset.alfa==='aberto'&&h('p',{className:'ea-intro'},
        signup?t('O Ema’ẽ está em Alfa Aberto. Participar do teste não gera pagamento nem retorno financeiro.','Ema’ẽ is in Open Alpha. Taking part in the test does not earn you money or financial returns.'):
        t('Já jogava no Alfa Fechado? Suas cartas, moedas e conquistas continuam com você. Entre com o mesmo e-mail para retomar de onde parou.','Played in the closed alpha? Your cards, coins and achievements are still yours. Sign in with the same email to pick up where you left off.')),
      !forgot&&document.documentElement.dataset.alfa==='aberto'&&h('p',{className:'ea-intro'},
        t('Nesta etapa, só pode jogar quem declara ter 18 anos ou mais. Se ainda não puder entrar, seu progresso fica guardado.',
          'For now, only players who declare they are 18 or older can play. If you cannot enter yet, your progress is safe.')),
      signup&&document.documentElement.dataset.alfa!=='aberto'&&h('p',{className:'ea-intro'},
        t('O Ema’ẽ está em fase de testes. Participar não gera pagamento nem retorno financeiro.','Ema’ẽ is in testing. Taking part does not earn you money or financial returns.')),
      review?h('p',{className:'ea-intro'},t('Leia a minuta abaixo. O cadastro público ainda não foi liberado.','Read the draft below. Public registration is not open yet.')):h('form',{key:mode,method:'post',onSubmit:event=>{event.preventDefault();if(!busy)submit()},'aria-busy':busy},
        signup && h(Field,{id:'player',kind:'text',autoComplete:'nickname',label:t('Nome no jogo','In-game name'),placeholder:t('Ex. naturalista_01','E.g. naturalist_01'),value:props.player,change:props.setPlayer,en}),
        h(Field,{id:'email',kind:'email',autoComplete:signup||forgot?'email':'username',label:t('E-mail','Email'),placeholder:t('seu@email.com','you@example.com'),value:props.email,change:props.setEmail,en}),
        !forgot && h(Field,{id:'password',kind:'password',autoComplete:signup?'new-password':'current-password',label:t('Senha','Password'),
          value:props.password,change:props.setPassword,en,
          aside:!signup && switchTo('forgot',t('Esqueceu a senha?','Forgot your password?'))}),
        signup && h(Field,{id:'repeat',kind:'password',autoComplete:'new-password',label:t('Confirme sua senha','Confirm password'),value:props.repeat,change:props.setRepeat,en}),
        error && h('div',{className:'err',role:'alert'},error),
        h('button',{type:'submit',className:'ea-submit',disabled:busy},busy?t('Aguarde…','Please wait…'):button,!busy&&icon('next'))),
      forgot?h('p',{className:'ea-switch'},switchTo('login',t('Voltar ao login','Back to sign in'))):
        h(Terms,{lang,LegalContent}));
  }
  Access.Return = ({lang,setLang,photos,children})=>h(Layout,{lang,setLang,photos,mode:'callback'},children);
  // Uma folha com erro pode existir no DOM sem nenhuma regra aplicada.
  Access.ready = ()=>{
    try { return !!document.getElementById('emae-acesso-css')?.sheet?.cssRules.length }
    catch { return false }
  };
  window.EmaeAcesso = Access;
})();

/* Loaded before the main game. The authenticated client is passed by QuizTab. */
function QuizDuel({ client, en, userId }) {
  const h = React.createElement;
  const t = (pt, english) => en ? english : pt;
  const key = "wildlens.quiz.duel." + userId;
  const readCode = () => { try { const value = userId && sessionStorage.getItem(key); return /^[A-F0-9]{12}$/.test(value || "") ? value : ""; } catch { return ""; } };
  const storeCode = value => { try { if (!userId) return; if (value) sessionStorage.setItem(key,value); else sessionStorage.removeItem(key); } catch {} };
  const [open, setOpen] = React.useState(() => !!readCode());
  const [code, setCode] = React.useState(readCode);
  const [input, setInput] = React.useState("");
  const [room, setRoom] = React.useState(null);
  const [error, setError] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [now, setNow] = React.useState(Date.now);
  const [visible, setVisible] = React.useState(() => !document.hidden);
  const panel = React.useRef(null);
  const lock = React.useRef(false);
  const polling = React.useRef(null);
  const generation = React.useRef(0);
  const review = React.useRef(null);

  // Only a validated read may unlock a command whose acknowledgement was lost.
  const latest = React.useRef(null);
  const [checking, setChecking] = React.useState(false);
  const belongs = () => emaeSessionMatches(userId);
  function valid(data, target) {
    if (!/^[A-F0-9]{12}$/.test(data?.code || "") || (target && data.code !== target)) return false;
    const prior = latest.current;
    if (data.phase === "waiting") return !prior || prior.phase === "waiting";
    if (!data.game || ![data.mine,data.theirs].every(v => Number.isInteger(v) && v>=0 && v<=5)) return false;
    if (Number.isInteger(prior?.game) && Number.isInteger(data.game) && data.game < prior.game) return false;
    if (prior && prior.game === data.game) {
      if (prior.phase === "done" && (data.phase !== "done" || prior.mine !== data.mine || prior.theirs !== data.theirs || (prior.voted && !data.voted))) return false;
      if (data.phase !== "done" && (data.round < prior.round || (data.round === prior.round &&
          ((prior.phase === "reveal" && data.phase !== "reveal") || (prior.choice != null && prior.choice !== data.choice))))) return false;
    }
    if (data.phase === "done") return true;
    return ["question","playing","reveal"].includes(data.phase) &&
      Number.isInteger(data.round) && data.round >= 0 && data.round < 5 &&
      Number.isFinite(data.seconds) && typeof data.question === "string" &&
      Array.isArray(data.options) && data.options.length > 0 &&
      data.options.every(o => o?.id != null && typeof o.text === "string") &&
      new Set(data.options.map(o => o.id)).size === data.options.length &&
      (data.choice == null || data.options.some(o => o.id === data.choice)) &&
      (data.phase !== "reveal" || data.options.some(o => o.id === data.correct));
  }

  function forgetRoom() {
    if (lock.current || !window.confirm(t("Esquecer esta sala nesta aba?", "Forget this room in this tab?"))) return;
    generation.current++;
    lock.current = false;
    polling.current = null;
    latest.current=null; setChecking(false); storeCode("");
    review.current=null;
    setBusy(false); setRoom(null); setCode(""); setError(""); setOpen(false);
  }
  async function request(action, target, extra = {}, refresh = false) {
    if (!userId || lock.current || (action === "state" && polling.current !== null && !refresh)) return;
    const version = ++generation.current;
    if (action === "state") polling.current = version;
    else lock.current = true;
    if (action !== "state") setBusy(true);
    let transportFailure = false;
    try {
      if (client.auth && (!await belongs() || version !== generation.current)) throw Error("LOGIN");
      const sent = Date.now();
      if (action === "answer" && sent >= latest.current?.until) throw Error("OPTION");
      const {data, error: failure, status} = await client.rpc("quiz_duel", {
        p_action: action, p_code: target, ...extra
      });
      if (version !== generation.current) return;
      if (client.auth && !await belongs()) throw Error("LOGIN");
      if (version !== generation.current) return;
      if (failure) {
        transportFailure = status === 0;
        throw failure;
      }
      if (!valid(data,target)) throw Error("Invalid room response");
      if (action === "answer" && data.game === extra.p_game && data.round === extra.p_round &&
          ["playing","question"].includes(data.phase) && data.choice == null) throw Error("Missing confirmation");
      setChecking(false);
      setError("");
      if (data.phase === "done" && panel.current?.contains(document.activeElement) &&
          document.activeElement.hasAttribute("data-duel-option")) {
        panel.current.focus({preventScroll:true});
      }
      review.current=window.EmaeQuizStudy?.observe(review.current,data,userId,target);
      // Never grant the transport delay again when a snapshot finally arrives.
      const snapshot = {...data, until: sent + 1000 * (data.seconds || 0)};
      latest.current = snapshot;
      setRoom(snapshot);
      setNow(Date.now());
      setCode(data.code);
      storeCode(data.code);
    } catch (e) {
      if (version !== generation.current) return;
      const message = e?.message;
      if (message === "LOGIN") {
        latest.current=null; review.current=null; setRoom(null);
      }
      if (target && action !== "join") setChecking(true);
      if (action === "join" && (transportFailure || e instanceof TypeError)) {
        // The join may have succeeded. Read the requested code without another join.
        setChecking(true); setCode(target);
      }
      const messages = {
        LOGIN: t("Entre novamente para continuar o duelo.", "Sign in again to continue the duel."),
        QUESTIONS: t("Não há perguntas suficientes para iniciar o duelo.", "There aren’t enough questions to start the duel."),
        OPTION: t("Essa opção não pertence à pergunta atual. Confira a rodada antes de responder.", "That option doesn’t belong to the current question. Check the round before answering."),
        ROOM: t("Não foi possível acessar a sala. Confira o código do convite.", "Couldn’t access the room. Check the invite code."),
        EXPIRED: t("O convite expirou. Crie uma sala ou peça um novo convite.", "This invite has expired. Create a room or ask for a new invite."),
        LIMIT: t("Você atingiu o limite de criação de salas. Tente mais tarde.", "You’ve reached the room creation limit. Try again later.")
      };
      if (Object.prototype.hasOwnProperty.call(messages, message)) {
        setError(messages[message]);
      } else if ((transportFailure || e instanceof TypeError) &&
                 /^(?:TypeError: )?(?:Failed to fetch|Load failed|NetworkError when attempting to fetch resource\.?)$/i.test(message)) {
        setError(t("Não foi possível conectar ao jogo. Verifique sua conexão e tente novamente.", "Couldn’t connect to the game. Check your connection and try again."));
      } else {
        setError(t("Não foi possível concluir esta ação. Tente novamente.", "Couldn’t complete this action. Try again."));
      }
      if (action === "create" && (transportFailure || e instanceof TypeError))
        setError(t("Criação sem confirmação. Sem o código, não é possível recuperar essa sala. Criar outra pode gerar um segundo convite.",
          "Creation unconfirmed. The room cannot be recovered without its code. Creating another may generate a second invite."));
      if (target && ["answer","rematch"].includes(action) && message !== "LOGIN" && message !== "EXPIRED")
        setError(t("Confirmação pendente. Vamos consultar a sala antes de liberar outra ação.", "Confirmation pending. Checking the room before enabling another action."));
      if (message === "EXPIRED" && target === code) {
        latest.current=null; setChecking(false);
        review.current=null;storeCode(""); setCode(""); setRoom(null);
      }
    } finally {
      if (polling.current === version) polling.current = null;
      if (version === generation.current) { lock.current = false; setBusy(false); }
    }
  }
  React.useEffect(() => {
    if (!open || !code) return;
    const onVisibility = () => {
      setVisible(!document.hidden);
      if (!document.hidden) { setChecking(true); setNow(Date.now()); request("state", code, {}, true); }
    };
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [open, code]);

  const finished = room?.phase === "done";
  const pollMs = finished ? (room.voted ? 5000 : 15000) : 2500;
  React.useEffect(() => {
    if (!open || !code || !visible) return;
    const poll = setInterval(() => {
      if (!document.hidden) request("state", code);
    }, pollMs);
    return () => clearInterval(poll);
  }, [open, code, visible, pollMs]);

  React.useEffect(() => {
    if (!open || !code || !visible || finished) return;
    const tick = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(tick);
  }, [open, code, visible, finished]);
  React.useEffect(() => () => { generation.current++; lock.current = false; }, []);
  const button = (label, click, disabled = false, key) =>
    h("button", {key, type:"button", onClick:click, disabled, className:"btn"}, label);
  const title = t("Duelo de quiz", "Quiz duel");
  if (!userId) return null;
  if (!open) return button(title, () => setOpen(true));
  let announcement = "";
  let rematchButton;
  const items = [h("h3", null, title)];
  if (!code) {
    items.push(h("p", null, t("Convide alguém para cinco perguntas. Cada acerto vale um ponto no duelo.", "Invite someone for five questions. Each correct answer earns one duel point.")),
      button(t("Criar sala","Create room"), () => request("create",""), busy),
      h("label", null, t("Código da sala","Room code"), h("input", {value:input, maxLength:12, autoCapitalize:"characters", onChange:e=>setInput(e.target.value.trim().toUpperCase())})),
      button(t("Entrar","Join"), () => request("join", input), busy || !/^[A-F0-9]{12}$/.test(input)));
  } else if (!room) {
    if (!error) items.push(h("p",null,t("Consultando a sala…","Checking room…")));
  } else if (room.phase === "waiting") {
    items.push(h("p", null, t("Código de convite","Invite your opponent with this code")), h("strong", null, code),
      room?.phase==="waiting"&&window.EmaeInicio&&h(EmaeInicio.Invite,{en,code}),
      h("p", null, t("Aguardando alguém entrar. O convite vale por 15 minutos.", "Waiting for the other player. Invite valid for 15 minutes.")));
  } else {
    items.push(h("strong", null, t("Você","You")+" "+room.mine+" × "+room.theirs+" "+t("Rival","Opponent")));
    if (room.phase === "done") {
      announcement = room.mine===room.theirs ? t("Empate!","Draw!") : room.mine>room.theirs ? t("Você venceu!","You won!") : t("A outra pessoa venceu.","Your opponent won.");
      rematchButton = button(room.voted ? t("Aguardando revanche…","Waiting for rematch…") : t("Pedir revanche","Request rematch"),
          () => request("rematch",code,{p_game:room.game}), busy || checking || room.voted);
    } else {
      const seconds = Math.max(0, Math.ceil((room.until-now)/1000));
      const reveal = room.phase==="reveal";
      items.push(h("p", null, t("Rodada","Round")+" "+(room.round+1)+"/5 · "+seconds+" s"),
        h("h4", null, room.question));
      for (const [index, option] of room.options.entries()) {
        const prefix = reveal && option.id===room.correct ? "✓ " : option.id===room.choice ? "● " : "";
        const disabled = busy || checking || reveal || room.choice != null || seconds===0;
        items.push(h("button", {key:"option-"+index, type:"button", className:"btn",
          "data-duel-option":"", "aria-disabled":disabled,
          style:disabled ? {opacity:0.5,cursor:"default",filter:"none",transform:"none",boxShadow:"none"} : undefined,
          onClick:() => { if (!disabled && Date.now() < room.until) request("answer", code, {p_game:room.game,p_round:room.round,p_option:option.id}); }
        }, prefix+option.text));
      }
      if (reveal) announcement = t("Resposta correta: ","Correct answer: ")+room.options.find(o=>o.id===room.correct)?.text;
      else if (room.choice != null) announcement = t("Resposta registrada. Aguarde o resultado.", "Answer recorded. Waiting for the result.");
    }
  }
  const status = h("p", {key:"duel-status", role:"status", "aria-live":"polite", "aria-atomic":true,
    style:announcement ? undefined : {position:"absolute",margin:0}}, announcement);
  items.push(status);
  if(room?.game&&room.phase!=='waiting'&&window.FieldRewards)items.push(h(FieldRewards.Signal,{key:room.game,game:room.game,client,en,beat:room}));
  if (rematchButton) items.push(rematchButton);
  if (finished && !error && window.EmaeQuizStudy?.ready(review.current,room,userId))
    items.push(h(window.EmaeQuizStudy.Review,{key:room.game+"-review",en,rounds:review.current.rounds}));
  if (checking && code && error) items.push(button(t("Atualizar sala","Refresh room"),
    () => request("state",code,{},true),busy,"refresh"));
  if (error) items.push(h("p",{role:"alert"},error));
  items.push(button(t("Recolher duelo","Collapse duel"), () => setOpen(false), false, "collapse"));
  if (code) items.push(button(t("Esquecer sala","Forget room"), forgetRoom, busy, "forget"));
  return h("section",{ref:panel, tabIndex:-1, className:"panel", "aria-label":title, style:{display:"grid",gap:"0.65rem",marginBlock:"1rem"}},...items);
}

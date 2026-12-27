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

  function forgetRoom() {
    if (lock.current || !window.confirm(t("Esquecer esta sala nesta aba?", "Forget this room in this tab?"))) return;
    generation.current++;
    lock.current = false;
    polling.current = null;
    storeCode("");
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
      const {data, error: failure, status} = await client.rpc("quiz_duel", {
        p_action: action, p_code: target, ...extra
      });
      if (version !== generation.current) return;
      if (failure) {
        transportFailure = status === 0;
        throw failure;
      }
      if (!data || !/^[A-F0-9]{12}$/.test(data.code || "")) throw Error("Invalid room response");
      setError("");
      if (data.phase === "done" && panel.current?.contains(document.activeElement) &&
          document.activeElement.hasAttribute("data-duel-option")) {
        panel.current.focus({preventScroll:true});
      }
      setRoom({...data, until: Date.now() + 1000 * (data.seconds || 0)});
      setNow(Date.now());
      setCode(data.code);
      storeCode(data.code);
    } catch (e) {
      if (version !== generation.current) return;
      const message = e?.message;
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
      if (message === "EXPIRED" && target === code) {
        storeCode(""); setCode(""); setRoom(null);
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
      if (!document.hidden) { setNow(Date.now()); request("state", code, {}, true); }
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
  } else if (!room || room.phase === "waiting") {
    items.push(h("p", null, t("Código de convite","Invite your opponent with this code")), h("strong", null, code),
      room?.phase==="waiting"&&window.EmaeInicio&&h(EmaeInicio.Invite,{en,code}),
      h("p", null, t("Aguardando alguém entrar. O convite vale por 15 minutos.", "Waiting for the other player. Invite valid for 15 minutes.")));
  } else {
    items.push(h("strong", null, t("Você","You")+" "+room.mine+" × "+room.theirs+" "+t("Rival","Opponent")));
    if (room.phase === "done") {
      announcement = room.mine===room.theirs ? t("Empate!","Draw!") : room.mine>room.theirs ? t("Você venceu!","You won!") : t("A outra pessoa venceu.","Your opponent won.");
      rematchButton = button(room.voted ? t("Aguardando revanche…","Waiting for rematch…") : t("Pedir revanche","Request rematch"),
          () => request("rematch",code,{p_game:room.game}), busy || room.voted);
    } else {
      const seconds = Math.max(0, Math.ceil((room.until-now)/1000));
      const reveal = room.phase==="reveal";
      items.push(h("p", null, t("Rodada","Round")+" "+(room.round+1)+"/5 · "+seconds+" s"),
        h("h4", null, room.question));
      for (const [index, option] of room.options.entries()) {
        const prefix = reveal && option.id===room.correct ? "✓ " : option.id===room.choice ? "● " : "";
        const disabled = busy || reveal || !!room.choice || seconds===0;
        items.push(h("button", {key:"option-"+index, type:"button", className:"btn",
          "data-duel-option":"", "aria-disabled":disabled,
          style:disabled ? {opacity:0.5,cursor:"default",filter:"none",transform:"none",boxShadow:"none"} : undefined,
          onClick:() => { if (!disabled) request("answer", code, {p_game:room.game,p_round:room.round,p_option:option.id}); }
        }, prefix+option.text));
      }
      if (reveal) announcement = t("Resposta correta: ","Correct answer: ")+room.options.find(o=>o.id===room.correct)?.text;
      else if (room.choice) announcement = t("Resposta registrada. Aguarde o resultado.", "Answer recorded. Waiting for the result.");
    }
  }
  const status = h("p", {key:"duel-status", role:"status", "aria-live":"polite", "aria-atomic":true,
    style:announcement ? undefined : {position:"absolute",margin:0}}, announcement);
  items.push(status);
  if(room?.game&&room.phase!=='waiting'&&window.FieldRewards)items.push(h(FieldRewards.Signal,{key:room.game,game:room.game,client,en,beat:room}));
  if (rematchButton) items.push(rematchButton);
  if (error) items.push(h("p",{role:"alert"},error));
  items.push(button(t("Recolher duelo","Collapse duel"), () => setOpen(false), false, "collapse"));
  if (code) items.push(button(t("Esquecer sala","Forget room"), forgetRoom, busy, "forget"));
  return h("section",{ref:panel, tabIndex:-1, className:"panel", "aria-label":title, style:{display:"grid",gap:"0.65rem",marginBlock:"1rem"}},...items);
}

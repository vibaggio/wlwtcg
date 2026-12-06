// Alpha onboarding and optional return-intent feedback.
(() => {
  const h = React.createElement;
  const Feedback = FeedbackTab;

  function ReturnQuestion({lang}) {
    const en = lang === "en";
    const [answer,write] = React.useState("");
    const [state,status] = React.useState("");
    async function submit(event) {
      event.preventDefault();
      if (state === "busy" || answer.trim().length < 3) return;
      status("busy");
      try {
        const {error} = await db.rpc("app_send_feedback",{p_category:"outro",p_area:"Outro",
          p_message:answer.trim(),p_context:{question:"return_intent_v1"}});
        if (error) throw error;
        status("sent");
      } catch {status("error");}
    }
    return h("form",{className:"panel",onSubmit:submit},state==="sent"?
      h("p",{role:"status"},en?"Answer received. Thank you!":"Resposta recebida. Obrigado!"):
      h(React.Fragment,null,h("label",null,en?"What would you like to do next time you play? (optional)":"O que você gostaria de fazer na próxima vez que entrar? (opcional)",
        h("textarea",{rows:2,value:answer,maxLength:1000,style:{width:"100%"},onChange:e=>write(e.target.value)})),
        h("button",{disabled:state==="busy"||answer.trim().length<3},en?"Send answer":"Enviar resposta"),
        state==="error" && h("p",{role:"alert"},en?"Could not send. Try again.":"Não foi possível enviar. Tente novamente.")));
  }
  FeedbackTab = function AlphaFeedback(props) {
    return h(React.Fragment,null,h(Feedback,props),h(ReturnQuestion,{lang:props.lang}));
  };
})();
# Loja de pacotes: vitrine persistente e abertura sobreposta

Refs #34. A vitrine permanece montada enquanto o recibo é exibido em um dialog nativo na top layer. Backdrop escurece por fade, a arte da prateleira se desloca para o centro quando visível e Web Animations está disponível. O envelope conserva a dobra de duas faces da PR #68. Nenhuma cena alternativa opaca atrás do pacote; sumário e notas usam a mesma sobreposição. Movimento reduzido desativa a transição. A entrega nunca depende de animação nem de recursos gráficos.

## Contrato de segurança
- Nenhuma mudança em open(), leave(), RPCs, preços, probabilidades ou origem/identidade dos exemplares. Modal só é aberto depois de validar recibo e exemplares.
- Esc/Retomar depois não reconhece o recibo nem inicia uma compra; o pedido pendente permanece recuperável. Voltar no resumo usa o contrato de confirmação preexistente.
- Enquanto modal aberto, vitrine inerte, foco restrito ao diálogo, restauração de foco e scroll na saída. Sem fechar por clique acidental no fundo.
- Pampa e Felidae são protótipos ilustrados vetoriais e estáticos. Não têm UUID de produto, preços, botões, RPC, datas de liberação nem promessas sobre distribuição. Produtos reais exigem projeto separado de catálogo, ofertas e regras autoritativas.

## Testes
Regressões existentes de checkout, concorrência e recuperação; integração do diálogo com PackReveal real (backend e CardFace simulados), bloqueio de interação na vitrine, Escape/pause/resume, foco, 320/390/1280 e redução de movimento. Revisar capturas e aceitar visual autenticado separadamente. Não usar contas reais nem dados hospedados.

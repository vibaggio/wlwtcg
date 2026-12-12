# WildLens QA — acesso pelo GitHub Actions

Este guia descreve o contrato de acesso. A presença deste arquivo não comprova que as contas estejam ativas ou que exista um workflow instalado.

## Antes de executar

1. Confira em Settings → Environments → wildlens-qa se apenas a branch main é permitida, sem tags. Confira os sete nomes abaixo. Se algum estiver ausente, interrompa a execução.
2. Revise o workflow e o código que será executado na main. A regra de branch não seleciona workflows por nome. Proteja mudanças em workflows e testes com revisão. Não carregue código de forks, PRs, URLs ou referências fornecidas como parâmetros.
3. Confira o destino aprovado para QA_BASE_URL. O site https://wildlens.com.br é produção. Um Environment do GitHub não isola o banco. Em produção, limite o teste a entrar, navegar, consultar e sair. Interrompa se o fluxo obrigar a coletar bônus, alterar perfil, aceitar termos ou avançar no jogo.

| Perfil | E-mail | Senha |
| --- | --- | --- |
| QA Iniciante | QA_BEGINNER_EMAIL | QA_BEGINNER_PASSWORD |
| QA Explorador | QA_PLAYER_EMAIL | QA_PLAYER_PASSWORD |
| QA Avançado | QA_ADVANCED_EMAIL | QA_ADVANCED_PASSWORD |

Os nomes identificam contas comuns. Não pressupõem progressão ou privilégios.

## Execução pelo responsável pela automação

- Use um workflow revisado com workflow_dispatch na main. No job, exija github.ref == 'refs/heads/main', environment wildlens-qa e permissions com contents read. Fixe actions por SHA. Instale dependências antes de disponibilizar os secrets.
- Em Actions, selecione o workflow revisado e Run workflow na main. Se não houver esse workflow, registre a pendência. Não execute uma branch de desenvolvimento com credenciais.
- Passe QA_BASE_URL e apenas o par do perfil ao passo de teste pelo contexto secrets. Confira a origem HTTPS antes de preencher o formulário. Use um contexto Playwright novo para cada perfil, sem reutilizar sessões. Na tela inicial, selecione Entrar no WildLens, preencha Email e Senha e selecione Entrar.
- Confirme uma área exclusiva do jogador e o perfil esperado. Uma resposta HTTP 200 não comprova login. Pare em caso de CAPTCHA, confirmação de e-mail ou bloqueio de acesso. Não repita tentativas automaticamente.
- Encerre a sessão e descarte o contexto. Desative traces, vídeos, capturas, dumps de rede e gravação de storageState. Registre somente perfil lógico, resultado, etapa, SHA e link da execução. Nunca imprima valores, URLs de confirmação ou dados pessoais.

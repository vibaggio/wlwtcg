# Inclusão de espécies — controle de qualidade

O validador é offline, não consulta o banco, não muda probabilidades em produção e não substitui a revisão científica. A referência de simulação é alpha 0,125 por grupo de peso.

## Fluxo de inclusão

1. Confirmar identidade taxonômica, nome aceito, sinônimos e identificador estável. Registrar referências verificáveis e data de consulta.
2. Documentar distribuição brasileira e habitats separadamente. Uma associação geral de habitat não demonstra ocorrência em um bioma. Registrar conflitos, restrições e sazonalidade; manter revisão provisória quando faltarem evidências.
3. Conferir identificação, autoria, licença/consentimento e aprovação da fotografia; a ferramenta apenas verifica o indicador de aprovação do snapshot, não os arquivos ou seus direitos.
4. Atualizar os vínculos canônicos de biomas no snapshot, o peso de conservação e o registro do catálogo ecológico. Não usar o campo legado primary_biome como substituto dos vínculos explícitos.
5. Executar `node scripts/validate-catalog-expansion.cjs` e `node --test tests/*.test.cjs`. Para um candidato separado: `node scripts/validate-catalog-expansion.cjs candidato-habitats.json candidato-encontros.json`.
6. Resolver erros e revisar avisos. Comparar com o snapshot anterior, conferir o banco de ensaio e preparar migração/versionamento do catálogo privado somente após revisão. Não ativar dados automaticamente.
7. Verificar novamente alcance, massa por peso, concentração de bônus e métricas de desempenho em ensaio; monitorar resultados reais após publicação.

## Critérios

- IDs únicos, taxonomia sem duplicação literal do nome aceito, habitats conhecidos, referências completas, correspondência dos nomes e pesos configurados.
- Toda espécie com fotografia aprovada deve ser acessível em pelo menos uma trilha e ter registro de revisão; provisórios permanecem elegíveis pela distribuição original, sem bônus.
- Piso relativo 87,5%; massa por grupo conservada; influência zero reproduz a distribuição original; tempo esperado modelado não pode crescer mais de 18%.
- Aviso de concentração quando uma espécie ultrapassa 2 vezes a probabilidade original em uma trilha. Limiar de triagem proposto, não limite de jogo nem bloqueio automático.
- Ausência de fotografia aprovada, revisões provisórias, restrições e outras pendências são avisos, não aprovação científica.

Os testes com 100, 500 e 1.000 espécies usam dados sintéticos, não novos táxons ou fotos reais. O snapshot versionado representa o catálogo histórico da simulação; não garante sincronização com o Supabase. Antes de publicar novas espécies, gerar e verificar snapshot atual, reconciliar histórico de migrações e repetir as verificações no banco. Não alterar a configuração ecológica automaticamente.

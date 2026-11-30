export const strings = {
  start: {
    title: 'Strooper',
    subtitle:
      'O efeito Stroop acontece quando precisamos dizer a cor em que uma palavra está escrita, mas o que está escrito nela acaba interferindo na nossa resposta.',
    begin: 'Começar',
  },
  setup: {
    title: 'Configurações',
    participantCode: 'Código do participante',
    participantCodeRequired: 'Informe o código do participante para continuar.',
    colorblindMode: 'Modo daltonismo (provisório)',
    startSession: 'Iniciar sessão',
  },
  instructions: {
    title: 'Instruções',
    rule: 'Toque na COR da tinta. Não leia a palavra.',
    continue: 'Continuar',
  },
  transition: {
    title: 'Próximo bloco',
    /** Visible block names — never the English `BlockId` (SPEC-05). */
    blockName: {
      practice: 'Treino',
      baseline: 'Linha de base',
      stroop: 'Stroop',
    },
    practice: 'Vamos treinar um pouco.',
    baseline: 'Agora vamos começar de verdade.',
    stroop: 'Última parte! Continue tocando na cor da tinta.',
    continue: 'Continuar',
  },
  result: {
    title: 'Fim',
    done: 'Você terminou! Obrigado por jogar.',
  },
  responseButtons: {
    groupLabel: 'Cores de resposta',
  },
  stimulusTest: {
    next: 'Próxima',
  },
  trialCycle: {
    hint: 'Tela provisória do ciclo (B-03) — toque na cor da tinta',
    done: 'Bloco de teste concluído',
    buttons: 'Cores de resposta',
  },
} as const

/** 提交标题使用 type: 描述，不带 scope；正文可选。 */
export default {
  extends: ['@commitlint/config-conventional'],
  parserPreset: {
    parserOpts: {
      headerPattern: /^([a-z]+): (\S(?:.*\S)?)$/u,
      headerCorrespondence: ['type', 'subject'],
    },
  },
  rules: {
    'scope-empty': [2, 'always'],
    'subject-case': [0],
  },
}

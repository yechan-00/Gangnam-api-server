module.exports = {
  'must-validate': {
    meta: {
      type: 'suggestion',
      docs: {
        description: 'add validation middleware',
        recommended: false,
        url: null, // URL to the documentation page for this rule
      },
      fixable: null, // Or `code` or `whitespace`
      schema: [], // Add a schema if the rule has options
    },

    create(context) {
      // console.log(context.getFilename());
      const functionNames = ['get', 'post', 'put', 'delete'];

      return {
        CallExpression: (node) => {
          if (!node.callee.object || node.callee.object.name !== 'router') {
            return;
          }

          if (
            !node.callee.property ||
            !functionNames.includes(node.callee.property.name)
          ) {
            return;
          }

          // console.log('-------------------');

          const validate = node.arguments.find(
            (arg) =>
              arg.type === 'CallExpression' && arg.callee.name === 'validate',
          );
          // console.log(
          //   node.callee.object?.name,
          //   node.callee.property?.name,
          //   validate ? 'ok' : 'no!!!!',
          // );
          if (!validate) {
            // console.log(node.loc);
            context.report(node, 'add validation middleware');
          }
        },
      };
    },
  },
};

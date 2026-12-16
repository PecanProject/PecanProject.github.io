function staticUrl(value) {
  let node = value?.type === "JSXExpressionContainer" ? value.expression : value;
  if (node?.type === "CallExpression" && node.callee.name === "useBaseUrl") {
    node = node.arguments[0];
  }
  if (node?.type === "Literal") return node.value;
  if (node?.type === "TemplateLiteral" && !node.expressions.length) {
    return node.quasis[0].value.cooked;
  }
}

function checkUrl(url) {
  if (url !== url.trim()) return "whitespace";
  if (/^(?:[a-z][\w+.-]*:|\/\/|#|\?)/i.test(url)) return;

  const [path] = url.split(/[?#]/);
  if (!path.startsWith("/")) return "relative";
  if (/\.html\/?$/i.test(path)) return "html";
  // Static files such as /img/logo.png are not page routes.
  if (!path.endsWith("/") && !/\.[^/]+$/.test(path)) return "slash";
}

module.exports = {
  meta: {
    type: "problem",
    schema: [],
    messages: {
      whitespace: "Remove leading or trailing whitespace from the URL.",
      relative: "Start internal links with /, for example /gsoc/.",
      html: "Use a clean page URL such as /gsoc/ instead of /gsoc.html.",
      slash: "End the page path with / before any query or fragment.",
    },
  },
  create(context) {
    return {
      JSXAttribute(node) {
        if (!["href", "to"].includes(node.name.name)) return;
        const url = staticUrl(node.value);
        if (typeof url !== "string") return;
        const messageId = checkUrl(url);
        if (messageId) context.report({ node, messageId });
      },
    };
  },
};

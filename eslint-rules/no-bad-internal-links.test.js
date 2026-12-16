const assert = require("node:assert/strict");
const { test } = require("node:test");
const { ESLint } = require("eslint");

const eslint = new ESLint();

async function lint(code) {
  const [result] = await eslint.lintText(code, { filePath: "src/pages/example.js" });
  return result.messages;
}

test("allows clean routes, assets, external URLs and dynamic links", async () => {
  const messages = await lint(`
    <>
      <Link to="/" />
      <Link to="/gsoc_ideas/?year=2026#projects" />
      <Redirect to={useBaseUrl("/blog/")} />
      <a href="#section" /><a href="?page=2" />
      <a href="/files/guide.pdf?download" />
      <a href="https://example.org/page.html" />
      <a href="//example.org/page" /><a href="mailto:team@example.org" />
      <Link to={destination} /><img src="logo.png" />
    </>
  `);
  assert.deepEqual(messages, []);
});

for (const [code, messageId] of [
  ['<a href=" https://example.org/" />', "whitespace"],
  ['<Link to={"/gsoc/ "} />', "whitespace"],
  ['<a href="gsoc_ideas" />', "relative"],
  ['<a href="gsoc.html" />', "relative"],
  ['<Link to="../news/" />', "relative"],
  ['<Link to="/gsoc.html?year=2026#ideas" />', "html"],
  ['<a href="/gsoc.html/" />', "html"],
  ['<Link to={`/documentation/latest`} />', "slash"],
  ['<a href="/gsoc#ideas" />', "slash"],
  ['<Redirect to={useBaseUrl("/blog")} />', "slash"],
]) {
  test(code, async () => {
    const messages = await lint(code);
    assert.equal(messages.length, 1);
    assert.equal(messages[0].ruleId, "local/no-bad-internal-links");
    assert.equal(messages[0].messageId, messageId);
  });
}

// CommonJS so the build script and the client bundle share one rule.
// Leading dots are rewritten because static hosts may skip dotfiles, and .txt
// keeps bundled HTML from ever running as a page on this origin.
function skillFilePath(slug, file) {
  return `f/${slug}/${file.replace(/(^|\/)\./g, '$1_.')}.txt`;
}

module.exports = { skillFilePath };
